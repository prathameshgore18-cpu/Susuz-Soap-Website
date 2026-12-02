"use client";

/*
  Tiny, privacy-friendly visitor counter (no cookies, no third parties).
  Sends events to our own /api/pulse, which counts them in the admin panel.
  Not counted: bots, automated browsers, and devices used for the admin panel.
*/

const ENDPOINT = "/api/pulse";
const ID_KEY = "sasuz_vid";
export const ADMIN_DEVICE_KEY = "sasuz_admin_device";

const skip = () => {
  try {
    if (typeof window === "undefined" || navigator.webdriver) return true;
    if (localStorage.getItem(ADMIN_DEVICE_KEY) === "1") return true;
  } catch {}
  return false;
};

/* Random anonymous id kept on this device only — lets us count a person once even if their phone's network changes */
const visitorId = () => {
  try {
    let id = localStorage.getItem(ID_KEY);
    if (!id) {
      id = (crypto.randomUUID?.() || Math.random().toString(36).slice(2) + Date.now().toString(36)).replace(/-/g, "").slice(0, 24);
      localStorage.setItem(ID_KEY, id);
    }
    return id;
  } catch {
    return "";
  }
};

export function track(type, data = {}) {
  if (skip()) return;
  try {
    const body = JSON.stringify({ t: type, v: visitorId(), ...data });
    const blob = new Blob([body], { type: "application/json" });
    if (!(navigator.sendBeacon && navigator.sendBeacon(ENDPOINT, blob))) {
      fetch(ENDPOINT, { method: "POST", body, headers: { "Content-Type": "application/json" }, keepalive: true }).catch(() => {});
    }
  } catch {}
}

/* Page view: where the visitor came from + screen size */
export function trackView() {
  let ref = "";
  try {
    const r = document.referrer ? new URL(document.referrer) : null;
    if (r && r.hostname !== location.hostname) ref = r.hostname;
  } catch {}
  const q = new URLSearchParams(location.search);
  track("view", {
    p: location.pathname,
    r: ref,
    s: (q.get("utm_source") || q.get("ref") || q.get("source") || "").slice(0, 40),
    w: Math.round(window.innerWidth || 0),
  });
}
