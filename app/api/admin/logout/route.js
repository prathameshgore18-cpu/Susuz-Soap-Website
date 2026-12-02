import { NextResponse } from "next/server";
import { COOKIE, cookieOptions } from "@/lib/admin/auth";
import { forbidden, fromOurSite } from "@/lib/security";

export const dynamic = "force-dynamic";

export async function POST(req) {
  if (!fromOurSite(req)) return forbidden();
  const res = NextResponse.json({ ok: true });
  res.cookies.set(COOKIE, "", { ...cookieOptions, maxAge: 0 });
  return res;
}
