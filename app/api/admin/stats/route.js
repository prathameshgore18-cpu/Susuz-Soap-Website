import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/admin/auth";
import { lastDays, redis, statsMode } from "@/lib/stats-store";

export const dynamic = "force-dynamic";

const toObj = (arr) => {
  const o = {};
  if (Array.isArray(arr)) for (let i = 0; i < arr.length; i += 2) o[arr[i]] = Number(arr[i + 1]) || 0;
  else if (arr && typeof arr === "object") for (const [k, v] of Object.entries(arr)) o[k] = Number(v) || 0;
  return o;
};
const add = (into, obj) => { for (const [k, v] of Object.entries(obj)) into[k] = (into[k] || 0) + v; return into; };
const top = (obj, n = 12) => Object.entries(obj).sort((a, b) => b[1] - a[1]).slice(0, n);
const MAPS = ["src", "dev", "city", "prod", "cart", "via"];

export async function GET(req) {
  if (!(await getAdmin())) return NextResponse.json({ ok: false, error: "Please log in again." }, { status: 401 });
  const mode = statsMode();
  if (mode === "off") return NextResponse.json({ ok: true, mode });

  const n = Math.min(Math.max(parseInt(new URL(req.url).searchParams.get("days"), 10) || 7, 1), 90);
  const days = lastDays(n);
  const prevDays = lastDays(n, Date.now() - n * 864e5);
  const now = Date.now();

  try {
    const cmds = [
      ["PFCOUNT", ...days.map((d) => `a:uv:${d}`)],
      ["PFCOUNT", ...prevDays.map((d) => `a:uv:${d}`)],
      ["PFCOUNT", ...days.map((d) => `a:buyers:${d}`)],
      ["PFCOUNT", ...days.map((d) => `a:carters:${d}`)],
      ["ZCOUNT", "a:live", now - 5 * 60e3, "+inf"],
      ...days.flatMap((d) => [["HGETALL", `a:d:${d}`], ["PFCOUNT", `a:uv:${d}`]]),
      ...prevDays.map((d) => ["HGETALL", `a:d:${d}`]),
      ...days.flatMap((d) => MAPS.map((m) => ["HGETALL", `a:${m}:${d}`])),
    ];
    const r = await redis(cmds);
    let i = 0;
    const visitors = Number(r[i++]) || 0;
    const prevVisitors = Number(r[i++]) || 0;
    const buyers = Number(r[i++]) || 0;
    const carters = Number(r[i++]) || 0;
    const live = Number(r[i++]) || 0;

    const daily = days.map((d) => {
      const h = toObj(r[i++]);
      const v = Number(r[i++]) || 0;
      return { day: d, visitors: v, views: h.views || 0, product: h.product || 0, carts: h.carts || 0, orders: h.orders || 0, value: h.order_value || 0, chats: h.chats || 0 };
    });
    const prevTotals = {};
    prevDays.forEach(() => add(prevTotals, toObj(r[i++])));
    const maps = Object.fromEntries(MAPS.map((m) => [m, {}]));
    days.forEach(() => MAPS.forEach((m) => add(maps[m], toObj(r[i++]))));

    const sum = (k) => daily.reduce((s, d) => s + d[k], 0);
    const totals = { visitors, views: sum("views"), product: sum("product"), carts: sum("carts"), orders: sum("orders"), value: sum("value"), chats: sum("chats"), buyers, carters };
    const prev = { visitors: prevVisitors, views: prevTotals.views || 0, orders: prevTotals.orders || 0, value: prevTotals.order_value || 0, carts: prevTotals.carts || 0, product: prevTotals.product || 0 };

    return NextResponse.json({
      ok: true, mode, days: n, live, totals, prev, daily,
      sources: top(maps.src), devices: top(maps.dev), cities: top(maps.city, 10),
      products: top(maps.prod, 10), carted: top(maps.cart, 10), via: top(maps.via),
    });
  } catch (e) {
    return NextResponse.json({ ok: false, mode, error: e.message || "Could not load visitor stats." }, { status: 500 });
  }
}
