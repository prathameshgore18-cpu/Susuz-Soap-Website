import crypto from "crypto";

/*
  Visitor stats storage: Upstash Redis (free) connected through Vercel → Storage / Marketplace.
  Vercel adds the settings automatically (KV_REST_API_URL + KV_REST_API_TOKEN, or
  UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN, sometimes with a custom prefix).
  On your own computer without those settings, stats are kept in memory (reset on restart).
*/

function findRedis() {
  const env = process.env;
  for (const [k, url] of Object.entries(env)) {
    if (!url || !/^https:\/\//.test(url.trim())) continue;
    let tokenKey = null;
    if (/KV_REST_API_URL$/.test(k)) tokenKey = k.replace(/KV_REST_API_URL$/, "KV_REST_API_TOKEN");
    else if (/REDIS_REST_URL$/.test(k)) tokenKey = k.replace(/REDIS_REST_URL$/, "REDIS_REST_TOKEN");
    if (tokenKey && env[tokenKey]?.trim()) return { url: url.trim().replace(/\/$/, ""), token: env[tokenKey].trim() };
  }
  return null;
}

export const statsMode = () => (findRedis() ? "redis" : process.env.VERCEL ? "off" : "memory");

/* ---------- tiny in-memory Redis (local computer + tests) ---------- */
function memoryExec(cmds) {
  const db = (globalThis.__sasuzStats ||= new Map());
  const hash = (k) => { if (!db.has(k)) db.set(k, new Map()); return db.get(k); };
  const set = (k) => { if (!db.has(k)) db.set(k, new Set()); return db.get(k); };
  return cmds.map(([cmd, key, ...a]) => {
    switch (cmd.toUpperCase()) {
      case "PFADD": { const s = set(key); const before = s.size; a.forEach((x) => s.add(x)); return s.size > before ? 1 : 0; }
      case "PFCOUNT": { const u = new Set(); [key, ...a].forEach((k) => db.get(k)?.forEach?.((x) => u.add(x))); return u.size; }
      case "HINCRBY": { const h = hash(key); const v = (Number(h.get(a[0])) || 0) + Number(a[1]); h.set(a[0], String(v)); return v; }
      case "HGETALL": { const h = db.get(key); return h ? [...h.entries()].flat() : []; }
      case "ZADD": { const h = hash(key); h.set(a[1], a[0]); return 1; }
      case "ZREMRANGEBYSCORE": { const h = hash(key); let n = 0; for (const [m, s] of h) if (Number(s) >= Number(a[0]) && Number(s) <= Number(a[1])) { h.delete(m); n++; } return n; }
      case "ZCOUNT": { const h = db.get(key); let n = 0; const lo = a[0] === "-inf" ? -Infinity : Number(a[0]); const hi = a[1] === "+inf" ? Infinity : Number(a[1]); h?.forEach((s) => { if (Number(s) >= lo && Number(s) <= hi) n++; }); return n; }
      case "SET": { db.set(key, String(a[0])); return "OK"; }
      case "GET": { const v = db.get(key); return typeof v === "string" ? v : null; }
      case "MGET": return [key, ...a].map((k) => { const v = db.get(k); return typeof v === "string" ? v : null; });
      case "DEL": { let n = 0; [key, ...a].forEach((k) => { if (db.delete(k)) n++; }); return n; }
      case "ZREM": { const h = db.get(key); let n = 0; a.forEach((m) => { if (h?.delete(m)) n++; }); return n; }
      case "ZREVRANGE": { const h = db.get(key); if (!h) return []; const all = [...h.entries()].sort((x, y) => Number(y[1]) - Number(x[1])).map((e) => e[0]); const stop = Number(a[1]); return all.slice(Number(a[0]), stop < 0 ? all.length + stop + 1 : stop + 1); }
      case "ZCARD": return db.get(key)?.size || 0;
      default: throw new Error(`memory redis: ${cmd} not supported`);
    }
  });
}

/* Run several Redis commands in one request; returns their results in order */
export async function redis(cmds) {
  if (!cmds.length) return [];
  const conf = findRedis();
  if (!conf) {
    if (process.env.VERCEL) throw new Error("Visitor stats storage is not connected.");
    return memoryExec(cmds);
  }
  const res = await fetch(`${conf.url}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${conf.token}`, "Content-Type": "application/json" },
    body: JSON.stringify(cmds.map((c) => c.map(String))),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Stats storage error ${res.status}`);
  const out = await res.json();
  return out.map((r) => (r.error ? null : r.result));
}

/* ---------- dates in India time ---------- */
const IST = 5.5 * 3600e3;
export const istDay = (ms = Date.now()) => new Date(ms + IST).toISOString().slice(0, 10);
export const lastDays = (n, endMs = Date.now()) => Array.from({ length: n }, (_, i) => istDay(endMs - (n - 1 - i) * 864e5));

/* ---------- classify a visit ---------- */
const BOT = /bot|crawl|spider|slurp|facebookexternalhit|whatsapp\/|preview|headless|lighthouse|pagespeed|python|curl|wget|axios|node-fetch|go-http|java\/|monitor|uptime|vercel|scan/i;
export const isBot = (ua) => !ua || BOT.test(ua);

export function sourceOf({ utm, ref, ua }) {
  const s = String(utm || "").toLowerCase();
  const r = String(ref || "").toLowerCase().replace(/^www\.|^m\.|^l\.|^lm\./, "");
  const u = String(ua || "");
  const pick = (x) =>
    /instagram|^ig$/.test(x) ? "Instagram"
    : /whatsapp|wa\.me|^wa$/.test(x) ? "WhatsApp"
    : /facebook|fb\.com|^fb$/.test(x) ? "Facebook"
    : /google/.test(x) ? "Google"
    : /youtube|youtu\.be/.test(x) ? "YouTube"
    : /bing/.test(x) ? "Bing"
    : /t\.co$|twitter|^x\.com/.test(x) ? "X (Twitter)"
    : /linkedin/.test(x) ? "LinkedIn"
    : null;
  if (s) return pick(s) || s.slice(0, 30);
  if (r) return pick(r) || r.slice(0, 40);
  if (/Instagram/.test(u)) return "Instagram";          // Instagram's in-app browser hides the referrer
  if (/FBAN|FBAV|FB_IAB/.test(u)) return "Facebook";
  return "Direct / WhatsApp / typed";
}

export function deviceOf(ua = "", width = 0) {
  if (/iPad|Tablet/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) return "Tablet";
  if (/Mobi|iPhone|Android/i.test(ua) || (width && width < 700)) return "Mobile";
  return "Computer";
}

export function placeOf(headers) {
  const dec = (v) => { try { return decodeURIComponent(v || ""); } catch { return v || ""; } };
  const city = dec(headers.get("x-vercel-ip-city"));
  const region = headers.get("x-vercel-ip-country-region") || "";
  const country = headers.get("x-vercel-ip-country") || "";
  if (!city && !country) return "Unknown";
  if (country === "IN") return [city || "Unknown city", region].filter(Boolean).join(", ");
  return [city, country].filter(Boolean).join(", ");
}

export const hashId = (...parts) => crypto.createHash("sha256").update(parts.join("|")).digest("hex").slice(0, 24);
