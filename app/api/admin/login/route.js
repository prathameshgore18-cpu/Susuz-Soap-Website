import { NextResponse } from "next/server";
import { checkLogin, createSession, COOKIE, cookieOptions } from "@/lib/admin/auth";

export const dynamic = "force-dynamic";

export async function POST(req) {
  let body = {};
  try { body = await req.json(); } catch {}
  const result = checkLogin(body.email, body.password);
  if (!result.ok) {
    await new Promise((r) => setTimeout(r, 800)); // slow down guessing
    return NextResponse.json({ ok: false, error: result.error }, { status: 401 });
  }
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, createSession(result.email, result.key), cookieOptions);
  return res;
}
