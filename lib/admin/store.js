import crypto from "crypto";
import { promises as fs } from "fs";
import path from "path";

/*
  Where admin changes are saved:
  - "github": on Vercel with GITHUB_TOKEN set → commits to the GitHub repo, Vercel redeploys (~1 min)
  - "local":  on your computer (npm run dev) → writes the files directly
  - "readonly": on Vercel without GITHUB_TOKEN → can view but not save
*/
export const REPO = process.env.GITHUB_REPO || "prathameshgore18-cpu/Susuz-Soap-Website";
export const BRANCH = process.env.GITHUB_BRANCH || "main";
export const CATALOG_PATH = "data/catalog.json";

/* The GitHub token from Vercel settings. Forgives small slips in the name (spaces, lower case, GH_TOKEN…). */
const TOKEN_NAMES = ["GITHUB_TOKEN", "GH_TOKEN", "GITHUB_PAT", "GITHUB_ACCESS_TOKEN", "GIT_TOKEN"];
export function githubToken() {
  for (const [k, v] of Object.entries(process.env)) {
    const name = k.trim().toUpperCase().replace(/[\s-]+/g, "_");
    if (TOKEN_NAMES.includes(name) && v && v.trim()) return v.trim().replace(/^["']|["']$/g, "");
  }
  return "";
}

/* Names only (never values) of settings that look related — shown to the admin to help set things up */
export function setupInfo() {
  const names = Object.keys(process.env).filter((k) => /git|token|pat\b/i.test(k) && !/^VERCEL_|^NEXT_|^npm_/i.test(k));
  return {
    env: process.env.VERCEL_ENV || "local",
    commit: (process.env.VERCEL_GIT_COMMIT_SHA || "").slice(0, 7),
    tokenFound: !!githubToken(),
    similar: names.slice(0, 10),
  };
}

export const storageMode = () => (githubToken() ? "github" : process.env.VERCEL ? "readonly" : "local");

export class ConflictError extends Error {}

const hash = (s) => crypto.createHash("sha1").update(s).digest("hex");

async function gh(urlPath, init = {}) {
  const res = await fetch(`https://api.github.com/repos/${REPO}${urlPath}`, {
    ...init,
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${githubToken()}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "Content-Type": "application/json",
      "User-Agent": "sasuz-admin",
    },
  });
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    const hint =
      res.status === 401 ? " — the GITHUB_TOKEN in Vercel is wrong or has expired. Make a new token and update it in Vercel."
      : res.status === 403 || res.status === 404 ? " — the token has no permission to change this repo. On GitHub, edit the token: Only select repositories → Susuz-Soap-Website, and Contents → Read and write."
      : "";
    throw new Error(`GitHub ${res.status}: ${body.message || "request failed"}${hint}`);
  }
  return body;
}

export async function readCatalog() {
  if (storageMode() === "github") {
    const file = await gh(`/contents/${CATALOG_PATH}?ref=${encodeURIComponent(BRANCH)}`);
    const text = Buffer.from(file.content, "base64").toString("utf8");
    return { catalog: JSON.parse(text), version: file.sha };
  }
  const text = await fs.readFile(path.join(process.cwd(), CATALOG_PATH), "utf8");
  return { catalog: JSON.parse(text), version: hash(text) };
}

/* files: [{ path: "public/images/uploads/name.webp", base64 }] */
export async function writeCatalog(catalog, version, files, author) {
  const text = JSON.stringify(catalog, null, 2) + "\n";
  const mode = storageMode();

  if (mode === "readonly") {
    throw new Error("Saving is not set up on this website yet. Add GITHUB_TOKEN in Vercel → Settings → Environment Variables (see README).");
  }

  if (mode === "local") {
    const file = path.join(process.cwd(), CATALOG_PATH);
    const current = await fs.readFile(file, "utf8");
    if (version && hash(current) !== version) throw new ConflictError("The catalog was changed elsewhere.");
    for (const f of files) {
      const dest = path.join(process.cwd(), f.path);
      await fs.mkdir(path.dirname(dest), { recursive: true });
      await fs.writeFile(dest, Buffer.from(f.base64, "base64"));
    }
    await fs.writeFile(file, text, "utf8");
    return { version: hash(text) };
  }

  // GitHub: one commit containing the catalog + any new photos
  const ref = await gh(`/git/ref/heads/${encodeURIComponent(BRANCH)}`);
  const head = ref.object.sha;
  const current = await gh(`/contents/${CATALOG_PATH}?ref=${head}`);
  if (version && current.sha !== version) throw new ConflictError("The catalog was changed elsewhere.");
  const commit = await gh(`/git/commits/${head}`);

  const tree = [];
  for (const f of files) {
    const blob = await gh(`/git/blobs`, { method: "POST", body: JSON.stringify({ content: f.base64, encoding: "base64" }) });
    tree.push({ path: f.path, mode: "100644", type: "blob", sha: blob.sha });
  }
  const catBlob = await gh(`/git/blobs`, { method: "POST", body: JSON.stringify({ content: text, encoding: "utf-8" }) });
  tree.push({ path: CATALOG_PATH, mode: "100644", type: "blob", sha: catBlob.sha });

  const newTree = await gh(`/git/trees`, { method: "POST", body: JSON.stringify({ base_tree: commit.tree.sha, tree }) });
  const newCommit = await gh(`/git/commits`, {
    method: "POST",
    body: JSON.stringify({ message: `Admin update by ${author}`, tree: newTree.sha, parents: [head] }),
  });
  await gh(`/git/refs/heads/${encodeURIComponent(BRANCH)}`, { method: "PATCH", body: JSON.stringify({ sha: newCommit.sha }) });
  return { version: catBlob.sha };
}
