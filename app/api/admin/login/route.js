import { NextResponse } from "next/server";
import { checkLogin, createSession, COOKIE, cookieOptions } from "@/lib/admin/auth";
import { clientIp, forbidden, fromOurSite, ipKey, peekLimit, rateLimit, readJson } from "@/lib/security";

export const dynamic = "force-dynamic";

const IP_LIMIT = 8;       // wrong tries per device/network in 15 minutes
const IP_WINDOW = 15 * 60;
const ALL_LIMIT = 40;     // wrong tries in total per hour (stops guessing from many networks)
const ALL_WINDOW = 60 * 60;

const tooMany = (sec) =>
  NextResponse.json(
    { ok: false, error: `Too many wrong tries. For safety, login is paused — please try again in ${Math.ceil(sec / 60)} minutes.` },
    { status: 429, headers: { "Retry-After": String(sec) } },
  );

export async function POST(req) {
  if (!fromOurSite(req)) return forbidden();
  const ip = ipKey(clientIp(req));

  // already locked out?
  const [ipFails, allFails] = await Promise.all([peekLimit("login-ip", ip, IP_WINDOW), peekLimit("login-all", "all", ALL_WINDOW)]);
  if (ipFails >= IP_LIMIT) return tooMany(IP_WINDOW - (Math.floor(Date.now() / 1000) % IP_WINDOW));
  if (allFails >= ALL_LIMIT) return tooMany(ALL_WINDOW - (Math.floor(Date.now() / 1000) % ALL_WINDOW));

  let body = {};
  try { body = await readJson(req, 4000); } catch {}
  const result = checkLogin(body.email, body.password);
  if (!result.ok) {
    const [a] = await Promise.all([rateLimit("login-ip", ip, IP_LIMIT, IP_WINDOW), rateLimit("login-all", "all", ALL_LIMIT, ALL_WINDOW)]);
    await new Promise((r) => setTimeout(r, 800)); // slow down guessing
    const left = Math.max(0, IP_LIMIT - a.count);
    return NextResponse.json(
      { ok: false, error: left > 0 && left <= 3 ? `${result.error} (${left} tr${left === 1 ? "y" : "ies"} left before login pauses for 15 minutes)` : result.error },
      { status: 401 },
    );
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, createSession(result.email, result.key), cookieOptions);
  return res;
}
