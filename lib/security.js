import crypto from "crypto";
import { NextResponse } from "next/server";
import { redis, statsMode } from "@/lib/stats-store";

/* ---------- same-site check for admin actions (blocks requests sent from other websites) ---------- */
export function fromOurSite(req) {
  const origin = req.headers.get("origin");
  if (!origin) {
    // browsers always send Origin on POST/PUT/DELETE from a page; allow only if the fetch metadata says same-origin
    const site = req.headers.get("sec-fetch-site");
    return !site || site === "same-origin";
  }
  try {
    const host = req.headers.get("x-forwarded-host") || req.headers.get("host");
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

export const forbidden = () => NextResponse.json({ ok: false, error: "This request was blocked for safety. Please use the admin panel." }, { status: 403 });

/* ---------- rate limiting (uses the free Redis database; falls back to memory) ---------- */
export const clientIp = (req) =>
  (req.headers.get("x-real-ip") || req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";

const ipKey = (ip) => crypto.createHash("sha256").update(`sasuz-rl:${ip}`).digest("hex").slice(0, 16);

function memoryHit(key, windowSec) {
  const m = (globalThis.__sasuzRl ||= new Map());
  const now = Date.now();
  const cur = m.get(key);
  if (!cur || cur.until < now) { m.set(key, { n: 1, until: now + windowSec * 1000 }); return 1; }
  cur.n++;
  if (m.size > 5000) for (const [k, v] of m) if (v.until < now) m.delete(k);
  return cur.n;
}

/* Counts one hit for `name` + `id` in the current time window. Returns { ok, count, retryAfter }. */
export async function rateLimit(name, id, limit, windowSec) {
  const bucket = Math.floor(Date.now() / 1000 / windowSec);
  const key = `rl:${name}:${id}:${bucket}`;
  let count;
  try {
    if (statsMode() === "redis") {
      const [n] = await redis([["INCR", key], ["EXPIRE", key, windowSec + 5]]);
      count = Number(n) || 0;
    } else {
      count = memoryHit(key, windowSec);
    }
  } catch {
    count = memoryHit(key, windowSec); // storage hiccup: still limit within this server
  }
  const retryAfter = windowSec - (Math.floor(Date.now() / 1000) % windowSec);
  return { ok: count <= limit, count, retryAfter };
}

/* Read how many hits so far without counting a new one (memory/redis) */
export async function peekLimit(name, id, windowSec) {
  const bucket = Math.floor(Date.now() / 1000 / windowSec);
  const key = `rl:${name}:${id}:${bucket}`;
  try {
    if (statsMode() === "redis") { const [n] = await redis([["GET", key]]); return Number(n) || 0; }
  } catch {}
  return globalThis.__sasuzRl?.get(key)?.n || 0;
}

export { ipKey };

/* Read a JSON body but refuse anything larger than `max` bytes */
export async function readJson(req, max) {
  const len = Number(req.headers.get("content-length") || 0);
  if (len > max) throw Object.assign(new Error("Too much data."), { status: 413 });
  const text = await req.text();
  if (text.length > max) throw Object.assign(new Error("Too much data."), { status: 413 });
  return text ? JSON.parse(text) : {};
}
