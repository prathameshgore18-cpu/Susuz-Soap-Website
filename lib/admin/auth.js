import crypto from "crypto";
import { githubToken } from "./store";

/*
  Admin login.
  - Allowed emails: below (or ADMIN_EMAILS env var, comma separated)
  - Password: checked against PASSWORD_HASH below — a one-way scrypt hash, so the
    real password is not written anywhere in this (public) code.
    To change the password without editing code, set ADMIN_PASSWORD in Vercel
    (Settings → Environment Variables); it then replaces the built-in one.
    To make a new hash, run:  node scripts/hash-password.mjs "new-password"
    (then also clear SESSION_SALT/SESSION_CHECK below, or set ADMIN_SECRET in Vercel).

  Login cookies are signed. The signing key comes from a private Vercel setting
  (ADMIN_SECRET, ADMIN_PASSWORD or GITHUB_TOKEN). If none is set, a key derived from
  the password itself is used, so login still works on Vercel with no settings.
*/
const DEFAULT_ADMIN_EMAILS = ["sasuz1998@gmail.com", "pranjalkale018@gmail.com"];

export const COOKIE = "sasuz_admin";
const SESSION_DAYS = 7;
const SCRYPT = { N: 65536, r: 8, p: 1, maxmem: 256 * 1024 * 1024 };
const PASSWORD_HASH = "scrypt$65536$8$1$9F9t7yIqUnWVSPBHPaxx6Q$vIE7Yk2CULn6-vmhGfS7Sz3zkkvrC9Uetl3Ac9BLOPw";
// key derived from the built-in password (different salt); only its sha256 is stored here
const SESSION_SALT = "V1nhR8AuRdMc_9MHaX7I8A";
const SESSION_CHECK = "JTPfYB4KBYY2dHL1xCit2e8MtarSt9PIo_ArEkGVXgg";

export const adminEmails = () =>
  (process.env.ADMIN_EMAILS ? process.env.ADMIN_EMAILS.split(",") : DEFAULT_ADMIN_EMAILS)
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);

const digest = (v) => crypto.createHash("sha256").update(v ?? "").digest();
const b64 = (buf) => Buffer.from(buf).toString("base64url");
const safeEq = (a, b) => a.length === b.length && crypto.timingSafeEqual(a, b);

/* Signing key from a private server setting, if there is one */
const envSecret = () => {
  if (process.env.ADMIN_SECRET) return process.env.ADMIN_SECRET;
  const base = process.env.ADMIN_PASSWORD || githubToken();
  return base ? crypto.createHash("sha256").update(`sasuz-admin-session:${base}`).digest("hex") : null;
};

function passwordMatches(pw) {
  if (process.env.ADMIN_PASSWORD) return safeEq(digest(pw), digest(process.env.ADMIN_PASSWORD.trim()));
  const [, N, r, p, salt, hash] = PASSWORD_HASH.split("$");
  const want = Buffer.from(hash, "base64url");
  const got = crypto.scryptSync(pw, Buffer.from(salt, "base64url"), want.length, { ...SCRYPT, N: +N, r: +r, p: +p });
  return safeEq(got, want);
}

export function checkLogin(email, password) {
  const e = String(email || "").trim().toLowerCase();
  // phones often add a space after a word, so ignore spaces at the start/end
  const pw = String(password ?? "").trim();
  const emailOk = adminEmails().includes(e);
  const passOk = passwordMatches(pw);
  if (!emailOk) return { ok: false, error: "This email is not an admin email. Please check the spelling." };
  if (!passOk) return { ok: false, error: "Wrong password for this email. Check capital and small letters, then try again." };
  // no private server setting: derive the signing key from the password (same on every server copy)
  const key = envSecret() ? null : b64(crypto.scryptSync(pw, Buffer.from(SESSION_SALT, "base64url"), 32, SCRYPT));
  return { ok: true, email: e, key };
}

const sign = (secret, payload) => crypto.createHmac("sha256", secret).update(payload).digest("base64url");

export function createSession(email, key) {
  const payload = b64(JSON.stringify({ e: email, x: Date.now() + SESSION_DAYS * 864e5 }));
  const s = envSecret();
  if (s) return `${payload}.${sign(s, payload)}`;
  if (!key) throw new Error("Missing session key.");
  return `k.${key}.${payload}.${sign(key, payload)}`;
}

export function verifySession(token) {
  try {
    if (!token) return null;
    const parts = String(token).split(".");
    let secret, payload, sig;
    if (parts[0] === "k" && parts.length === 4) {
      // password-derived key: valid only if it matches the stored check value
      if (envSecret() || process.env.ADMIN_PASSWORD) return null;
      const [, key, p, s] = parts;
      if (!safeEq(digest(Buffer.from(key, "base64url")), Buffer.from(SESSION_CHECK, "base64url"))) return null;
      secret = key; payload = p; sig = s;
    } else if (parts.length === 2) {
      secret = envSecret();
      if (!secret) return null;
      [payload, sig] = parts;
    } else return null;
    if (!payload || !sig || !safeEq(Buffer.from(sig), Buffer.from(sign(secret, payload)))) return null;
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (!data.x || data.x < Date.now() || !adminEmails().includes(data.e)) return null;
    return data.e;
  } catch {
    return null;
  }
}

export const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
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
