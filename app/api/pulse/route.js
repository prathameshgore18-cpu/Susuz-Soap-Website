import { NextResponse } from "next/server";
import { ALL_PRODUCTS } from "@/lib/data";
import { COOKIE, verifySession } from "@/lib/admin/auth";
import { deviceOf, hashId, isBot, istDay, placeOf, redis, sourceOf, statsMode } from "@/lib/stats-store";
import { clientIp, fromOurSite, ipKey, rateLimit } from "@/lib/security";

/* Receives anonymous visitor events from the website (see lib/analytics.js). Always answers 204. */
export const dynamic = "force-dynamic";

const IDS = new Set(ALL_PRODUCTS.map((p) => p.id));
const done = () => new NextResponse(null, { status: 204 });
const clip = (v, n) => String(v ?? "").slice(0, n);

export async function POST(req) {
  try {
    if (statsMode() === "off") return done();
    const ua = req.headers.get("user-agent") || "";
    if (isBot(ua)) return done();
    if (!fromOurSite(req)) return done(); // only count visits sent by our own pages
    if (!(await rateLimit("pulse", ipKey(clientIp(req)), 60, 600)).ok) return done(); // stop floods of fake visits
    if (verifySession(req.cookies.get(COOKIE)?.value)) return done(); // don't count the owners

    const text = await req.text();
    if (text.length > 2000) return done();
    const b = JSON.parse(text || "{}");
    const now = Date.now();
    const day = istDay(now);
    const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim();
    const uid = /^[a-z0-9]{8,40}$/i.test(b.v || "") ? b.v : hashId(ip, ua, day);
    const D = `a:d:${day}`;

    switch (b.t) {
      case "view": {
        const [isNew] = await redis([
          ["PFADD", `a:uv:${day}`, uid],
          ["PFADD", `a:uvm:${day.slice(0, 7)}`, uid],
          ["HINCRBY", D, "views", 1],
          ["ZADD", "a:live", now, uid],
          ["ZREMRANGEBYSCORE", "a:live", 0, now - 3600e3],
        ]);
        if (isNew === 1) {
          // first visit today from this person: remember where they came from
          await redis([
            ["HINCRBY", D, "visits", 1],
            ["HINCRBY", `a:src:${day}`, sourceOf({ utm: clip(b.s, 40), ref: clip(b.r, 80), ua }), 1],
            ["HINCRBY", `a:dev:${day}`, deviceOf(ua, Number(b.w) || 0), 1],
            ["HINCRBY", `a:city:${day}`, placeOf(req.headers), 1],
          ]);
        }
        break;
      }
      case "product":
        if (IDS.has(b.id)) await redis([["HINCRBY", `a:prod:${day}`, b.id, 1], ["HINCRBY", D, "product", 1], ["ZADD", "a:live", now, uid]]);
        break;
      case "cart":
        if (IDS.has(b.id)) {
          const q = Math.min(Math.max(parseInt(b.q, 10) || 1, 1), 20);
          await redis([["HINCRBY", `a:cart:${day}`, b.id, q], ["HINCRBY", D, "carts", 1], ["PFADD", `a:carters:${day}`, uid], ["ZADD", "a:live", now, uid]]);
        }
        break;
      case "order": {
        const val = Math.min(Math.max(Math.round(Number(b.val) || 0), 0), 200000);
        const via = ["cart", "buy-now", "hamper"].includes(b.via) ? b.via : "buy-now";
        await redis([
          ["HINCRBY", D, "orders", 1],
          ["HINCRBY", D, "order_value", val],
          ["HINCRBY", `a:via:${day}`, via, 1],
          ["PFADD", `a:buyers:${day}`, uid],
        ]);
        break;
      }
      case "chat":
        await redis([["HINCRBY", D, "chats", 1]]);
        break;
    }
  } catch {
    // never break the website because of stats
  }
  return done();
}
