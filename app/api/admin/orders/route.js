import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/admin/auth";
import { cleanOrder, orderScore } from "@/lib/admin/orders";
import { ALL_PRODUCTS } from "@/lib/data";
import { redis, statsMode } from "@/lib/stats-store";
import { forbidden, fromOurSite, readJson } from "@/lib/security";

export const dynamic = "force-dynamic";

const IDX = "o:idx";
const key = (id) => `o:${id}`;
const fail = (error, status = 400) => NextResponse.json({ ok: false, error }, { status });

async function guard() {
  if (!(await getAdmin())) return fail("Please log in again.", 401);
  if (statsMode() === "off") return NextResponse.json({ ok: true, mode: "off", orders: [] });
  return null;
}

/* all orders, newest first */
export async function GET() {
  const g = await guard();
  if (g) return g;
  try {
    const [ids] = await redis([["ZREVRANGE", IDX, 0, 9999]]);
    const list = Array.isArray(ids) ? ids : [];
    const orders = [];
    for (let i = 0; i < list.length; i += 400) {
      const chunk = list.slice(i, i + 400);
      const [vals] = await redis([["MGET", ...chunk.map(key)]]);
      (vals || []).forEach((v) => { try { if (v) orders.push(JSON.parse(v)); } catch {} });
    }
    return NextResponse.json({ ok: true, mode: statsMode(), orders });
  } catch (e) {
    return fail(e.message || "Could not load orders.", 500);
  }
}

/* add a new order or save changes to one */
export async function POST(req) {
  if (!fromOurSite(req)) return forbidden();
  const g = await guard();
  if (g) return g;
  if (statsMode() === "off") return fail("Orders need the free database. See the steps on the Orders page.");
  const admin = await getAdmin();
  try {
    const body = await readJson(req, 100_000);
    const order = cleanOrder(body.order, { productIds: new Set(ALL_PRODUCTS.map((p) => p.id)) });
    const [old] = await redis([["GET", key(order.id)]]);
    const prev = old ? JSON.parse(old) : null;
    const now = Date.now();
    const saved = {
      ...order,
      createdAt: prev?.createdAt || now,
      createdBy: prev?.createdBy || admin,
      updatedAt: now,
      updatedBy: admin,
    };
    await redis([["SET", key(saved.id), JSON.stringify(saved)], ["ZADD", IDX, orderScore(saved), saved.id]]);
    return NextResponse.json({ ok: true, order: saved });
  } catch (e) {
    return fail(e.message || "Could not save the order.");
  }
}

/* delete an order */
export async function DELETE(req) {
  if (!fromOurSite(req)) return forbidden();
  const g = await guard();
  if (g) return g;
  const id = new URL(req.url).searchParams.get("id") || "";
  if (!/^[A-Za-z0-9-]{4,40}$/.test(id)) return fail("Unknown order.");
  try {
    await redis([["DEL", key(id)], ["ZREM", IDX, id]]);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return fail(e.message || "Could not delete the order.", 500);
  }
}
