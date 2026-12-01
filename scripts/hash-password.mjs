// Usage: node scripts/hash-password.mjs "new-password"
// Prints a line to paste over PASSWORD_HASH in lib/admin/auth.js
import crypto from "crypto";
const pw = process.argv[2];
if (!pw) { console.log('Usage: node scripts/hash-password.mjs "new-password"'); process.exit(1); }
const salt = crypto.randomBytes(16);
const hash = crypto.scryptSync(pw, salt, 32, { N: 65536, r: 8, p: 1, maxmem: 256 * 1024 * 1024 });
console.log(`scrypt$65536$8$1$${salt.toString("base64url")}$${hash.toString("base64url")}`);
