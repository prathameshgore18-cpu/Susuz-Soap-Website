import crypto from "crypto";

/*
  Admin login.
  - Allowed emails: below (or ADMIN_EMAILS env var, comma separated)
  - Password: checked against PASSWORD_HASH below — a one-way scrypt hash, so the
    real password is not written anywhere in this (public) code.
    To change the password without editing code, set ADMIN_PASSWORD in Vercel
    (Settings → Environment Variables); it then replaces the built-in one.
    To make a new hash, run:  node scripts/hash-password.mjs "new-password"
*/
const DEFAULT_ADMIN_EMAILS = ["sasuz1998@gmail.com", "pranjalkale018@gmail.com"];

export const COOKIE = "sasuz_admin";
const SESSION_DAYS = 7;
const PASSWORD_HASH = "scrypt$65536$8$1$9F9t7yIqUnWVSPBHPaxx6Q$vIE7Yk2CULn6-vmhGfS7Sz3zkkvrC9Uetl3Ac9BLOPw";

export const adminEmails = () =>
  (process.env.ADMIN_EMAILS ? process.env.ADMIN_EMAILS.split(",") : DEFAULT_ADMIN_EMAILS)
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

/* Key that signs login cookies. Must stay private, so it never comes from the code. */
const secret = () => {
  if (process.env.ADMIN_SECRET) return process.env.ADMIN_SECRET;
  const base = process.env.ADMIN_PASSWORD || process.env.GITHUB_TOKEN;
  if (base) return crypto.createHash("sha256").update(`sasuz-admin-session:${base}`).digest("hex");
  // No private env var (e.g. running on your own computer): random key for this run.
  // Logins simply reset when the server restarts.
  globalThis.__sasuzAdminKey ||= crypto.randomBytes(32).toString("hex");
  return globalThis.__sasuzAdminKey;
};

function passwordMatches(password) {
  // phones often add a space after a word, so ignore spaces at the start/end
  const pw = String(password ?? "").trim();
  if (process.env.ADMIN_PASSWORD) {
    return crypto.timingSafeEqual(digest(pw), digest(process.env.ADMIN_PASSWORD.trim()));
  }
  const [, N, r, p, salt, hash] = PASSWORD_HASH.split("$");
  const want = Buffer.from(hash, "base64url");
  const got = crypto.scryptSync(pw, Buffer.from(salt, "base64url"), want.length, {
    N: +N, r: +r, p: +p, maxmem: 256 * 1024 * 1024,
  });
  return crypto.timingSafeEqual(got, want);
}

const digest = (v) => crypto.createHash("sha256").update(String(v ?? "")).digest();

export function checkLogin(email, password) {
  const e = String(email || "").trim().toLowerCase();
  const emailOk = adminEmails().includes(e);
  const passOk = passwordMatches(password);
  if (emailOk && passOk) return { ok: true, email: e };
  if (!emailOk) return { ok: false, error: "This email is not an admin email. Please check the spelling." };
  return { ok: false, error: "Wrong password for this email. Check capital and small letters, then try again." };
}

export function createSession(email) {
  const payload = Buffer.from(JSON.stringify({ e: email, x: Date.now() + SESSION_DAYS * 864e5 })).toString("base64url");
  const sig = crypto.createHmac("sha256", secret()).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

export function verifySession(token) {
  try {
    const s = secret();
    if (!s || !token) return null;
    const [payload, sig] = String(token).split(".");
    if (!payload || !sig) return null;
    const expected = crypto.createHmac("sha256", s).update(payload).digest("base64url");
    if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (!data.x || data.x < Date.now() || !adminEmails().includes(data.e)) return null;
    return data.e;
  } catch {
    return null;
  }
}

export const cookieOptions = {
  httpOnly: true,
  sameSite: "strict",
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: SESSION_DAYS * 24 * 3600,
};

/* For server components / route handlers: returns the admin email or null */
export async function getAdmin() {
  const { cookies } = await import("next/headers");
  const store = await cookies();
  return verifySession(store.get(COOKIE)?.value);
}
