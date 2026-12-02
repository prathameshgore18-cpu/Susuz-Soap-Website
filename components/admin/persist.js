"use client";

/*
  Keeps the admin panel's work on this device, so a reload or a network drop loses nothing:
  - unsaved changes (catalog + new photos) in IndexedDB (falls back to localStorage)
  - where you were (tab, search, filter, open product, scroll) in localStorage
*/

const DB = "sasuz-admin";
const STORE = "kv";
const DRAFT = "draft";
const UI_KEY = "sasuz_admin_ui";

function openDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") return reject(new Error("no indexedDB"));
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idb(mode, fn) {
  const db = await openDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const out = fn(tx.objectStore(STORE));
    tx.oncomplete = () => { db.close(); resolve(out?.result); };
    tx.onerror = tx.onabort = () => { db.close(); reject(tx.error); };
  });
}

export async function loadDraft() {
  try {
    const v = await idb("readonly", (s) => s.get(DRAFT));
    if (v) return v;
  } catch {}
  try { return JSON.parse(localStorage.getItem(`sasuz_${DRAFT}`) || "null"); } catch { return null; }
}

export async function saveDraft(draft) {
  try {
    await idb("readwrite", (s) => s.put(draft, DRAFT));
    return true;
  } catch {
    try { localStorage.setItem(`sasuz_${DRAFT}`, JSON.stringify(draft)); return true; } catch { return false; }
  }
}

export async function clearDraft() {
  try { await idb("readwrite", (s) => s.delete(DRAFT)); } catch {}
  try { localStorage.removeItem(`sasuz_${DRAFT}`); } catch {}
}

export function loadUi() {
  try { return JSON.parse(localStorage.getItem(UI_KEY) || "{}") || {}; } catch { return {}; }
}

export function saveUi(patch) {
  try { localStorage.setItem(UI_KEY, JSON.stringify({ ...loadUi(), ...patch })); } catch {}
}
