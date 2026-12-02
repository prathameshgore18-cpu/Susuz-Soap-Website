"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import AddProductForm from "./AddProductForm";
import VisitorsTab from "./VisitorsTab";
import OrdersTab from "./OrdersTab";
import { clearDraft, loadDraft, loadUi, saveDraft, saveUi } from "./persist";
import { ADMIN_DEVICE_KEY } from "@/lib/analytics";
import { CATEGORIES, CAT_NAME, ChipInput, THEMES, Thumb, ThumbCtx, rupee, slug } from "./shared";

const MAX_PENDING_BYTES = 3.5 * 1024 * 1024;
const lines = (arr) => (arr || []).join("\n");
const TABS = ["products", "orders", "combos", "banners", "visitors"];
const timeAgo = (ms) => { const m = Math.round((Date.now() - ms) / 60000); return m < 1 ? "just now" : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} h ago` : new Date(ms).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }); };
const toList = (txt) => String(txt || "").split("\n").map((s) => s.trim()).filter(Boolean);

/* Resize + compress a photo in the browser before upload */
async function processImage(file, { square, max }) {
  let bmp;
  try {
    bmp = await createImageBitmap(file);
  } catch {
    throw new Error("This photo format is not supported. Please use JPG, PNG or WebP.");
  }
  let sx = 0, sy = 0, sw = bmp.width, sh = bmp.height;
  if (square) {
    const s = Math.min(sw, sh);
    sx = (sw - s) / 2; sy = (sh - s) / 2; sw = sh = s;
  }
  const scale = Math.min(1, max / Math.max(sw, sh));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(sw * scale);
  canvas.height = Math.round(sh * scale);
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(bmp, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);
  let blob = await new Promise((r) => canvas.toBlob(r, "image/webp", 0.82));
  let ext = "webp";
  if (!blob || blob.type !== "image/webp") {
    blob = await new Promise((r) => canvas.toBlob(r, "image/jpeg", 0.85));
    ext = "jpg";
  }
  const dataUrl = await new Promise((res) => { const fr = new FileReader(); fr.onload = () => res(fr.result); fr.readAsDataURL(blob); });
  return { dataUrl, base64: String(dataUrl).split(",")[1], ext, bytes: blob.size };
}

/* ---------------- main component ---------------- */
export default function AdminApp({ email }) {
  const [state, setState] = useState({ loading: true });
  const [catalog, setCatalog] = useState(null);
  const [dirty, setDirty] = useState(false);
  const [pending, setPending] = useState({}); // "/images/uploads/x.webp" -> { base64, dataUrl, bytes, ext }
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState(null); // { type: ok|error|info, text }
  // where you were last time (read only in the browser; the first screen is "Loading…" either way)
  const [ui0] = useState(() => (typeof window === "undefined" ? {} : loadUi()));
  const [tab, setTab] = useState(() => {
    const h = typeof window === "undefined" ? "" : window.location.hash.slice(1);
    return TABS.includes(h) ? h : TABS.includes(ui0.tab) ? ui0.tab : "products";
  });
  const [editId, setEditId] = useState(null);
  const [search, setSearch] = useState(ui0.search || "");
  const [catFilter, setCatFilter] = useState(ui0.catFilter || "all");
  const [restored, setRestored] = useState(null); // older unsaved draft waiting for a decision
  const [online, setOnline] = useState(true);
  const persisted = useRef(true);
  const firstLoad = useRef(true);
  const catalogRef = useRef(null);
  catalogRef.current = catalog;
  const [adding, setAdding] = useState(false);
  const [flashId, setFlashId] = useState(null);

  const load = useCallback(async ({ keepDraft = true } = {}) => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const res = await fetch("/api/admin/catalog", { cache: "no-store" });
      if (res.status === 401) { window.location.href = "/admin/login"; return; }
      const data = await res.json();
      if (!data.ok) throw new Error(data.error);
      const draft = keepDraft ? await loadDraft() : null;
      setRestored(null);
      if (draft?.catalog && draft.baseVersion === data.version) {
        // unsaved work from before the reload: bring it straight back
        setCatalog(draft.catalog);
        setPending(draft.pending || {});
        setDirty(true);
        setNotice({ type: "info", text: `Your unsaved changes (${timeAgo(draft.savedAt)}) are still here. Press “Save & publish” to put them live.` });
      } else {
        setCatalog(data.catalog);
        setPending({});
        setDirty(false);
        if (draft?.catalog) setRestored(draft); // website changed since then: ask first
      }
      setState({ loading: false, version: data.version, mode: data.mode, repo: data.repo, branch: data.branch, setup: data.setup });
      if (firstLoad.current) {
        firstLoad.current = false;
        const cat = draft?.baseVersion === data.version ? draft.catalog : data.catalog;
        if (ui0.editId && cat.products.some((p) => p.id === ui0.editId)) setEditId(ui0.editId);
        // go back to where you were — unless there's a question about older changes at the top
        const askFirst = draft?.catalog && draft.baseVersion !== data.version;
        requestAnimationFrame(() => requestAnimationFrame(() => window.scrollTo(0, askFirst ? 0 : ui0.scrollY || 0)));
      }
    } catch (e) {
      const offline = typeof navigator !== "undefined" && !navigator.onLine;
      setState((s) => ({ ...s, loading: false, error: offline ? "You're offline. The admin panel will load again as soon as the internet is back." : e.message || "Could not load products." }));
    }
  }, [ui0]);

  useEffect(() => { load(); }, [load]);
  // the owners' own devices are not counted in visitor stats
  useEffect(() => { try { if (localStorage.getItem(ADMIN_DEVICE_KEY) === null) localStorage.setItem(ADMIN_DEVICE_KEY, "1"); } catch {} }, []);

  // keep unsaved work on this device (survives reloads, closed tabs and network drops)
  useEffect(() => {
    if (state.loading || !catalog) return;
    if (!dirty) {
      persisted.current = true;
      if (!restored) clearDraft();
      return;
    }
    persisted.current = false;
    const t = setTimeout(async () => {
      const unsaved = Object.fromEntries(Object.entries(pending).filter(([, f]) => !f.saved && f.base64));
      persisted.current = await saveDraft({ catalog, pending: unsaved, baseVersion: state.version, savedAt: Date.now() });
    }, 250);
    return () => clearTimeout(t);
  }, [catalog, pending, dirty, state.version, state.loading, restored]);

  // only warn before leaving if the changes could not be kept on this device
  useEffect(() => {
    const warn = (e) => { if (dirty && !persisted.current) { e.preventDefault(); e.returnValue = ""; } };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  // remember where you are
  useEffect(() => {
    saveUi({ tab, search, catFilter, editId });
    if (window.location.hash.slice(1) !== tab) window.history.replaceState(null, "", `#${tab}`);
  }, [tab, search, catFilter, editId]);
  useEffect(() => {
    let t;
    const onScroll = () => { clearTimeout(t); t = setTimeout(() => saveUi({ scrollY: Math.round(window.scrollY) }), 200); };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { clearTimeout(t); window.removeEventListener("scroll", onScroll); };
  }, []);

  // network drops: show it, and load again by itself when the internet is back
  useEffect(() => {
    const up = () => { setOnline(true); if (!catalogRef.current) load(); };
    const down = () => setOnline(false);
    setOnline(navigator.onLine);
    window.addEventListener("online", up);
    window.addEventListener("offline", down);
    return () => { window.removeEventListener("online", up); window.removeEventListener("offline", down); };
  }, [load]);

  const bringBack = () => {
    setCatalog(restored.catalog);
    setPending(restored.pending || {});
    setDirty(true);
    setRestored(null);
    setNotice({ type: "info", text: "Your earlier changes are back. Check them, then press “Save & publish” (this replaces the newer version)." });
  };
  const throwAway = () => { clearDraft(); setRestored(null); };

  const update = (fn) => {
    setCatalog((c) => fn(structuredClone(c)));
    setDirty(true);
    setNotice(null);
  };
  const updateProduct = (id, patch) => update((c) => { const p = c.products.find((x) => x.id === id); Object.assign(p, patch); return c; });

  const pendingBytes = Object.values(pending).filter((f) => !f.saved).reduce((s, f) => s + f.bytes, 0);
  const unsavedPhotos = Object.values(pending).filter((f) => !f.saved).length;

  const addPhoto = async (file, opts) => {
    if (pendingBytes > MAX_PENDING_BYTES) {
      setNotice({ type: "error", text: "Please press “Save & publish” before adding more photos." });
      return null;
    }
    const img = await processImage(file, opts);
    const name = `${opts.name ? slug(opts.name) : "photo"}-${Date.now().toString(36)}${Math.floor(Math.random() * 90 + 10)}.${img.ext}`;
    const url = `/images/uploads/${name}`;
    setPending((p) => ({ ...p, [url]: img }));
    return url;
  };

  /* drop photos that were added and then removed before saving */
  const forgetPhotos = (urls) => setPending((p) => {
    const n = { ...p };
    for (const u of urls || []) if (n[u] && !n[u].saved) delete n[u];
    return n;
  });

  const rawBase = state.repo ? `https://raw.githubusercontent.com/${state.repo}/${state.branch}/public` : "";

  const save = async () => {
    const blank = catalog.products.find((p) => p.price === "" || p.price === null || Number.isNaN(Number(p.price)));
    if (blank) { setNotice({ type: "error", text: `Please enter a price for “${blank.name}”.` }); return; }
    setSaving(true);
    setNotice({ type: "info", text: "Saving…" });
    try {
      const used = new Set(JSON.stringify(catalog).match(/\/images\/uploads\/[a-z0-9-]+\.(webp|jpg)/g) || []);
      const files = Object.entries(pending)
        .filter(([url, f]) => used.has(url) && !f.saved)
        .map(([url, f]) => ({ path: `public${url}`, base64: f.base64 }));
      const res = await fetch("/api/admin/catalog", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ catalog, version: state.version, files }),
      });
      if (res.status === 401) { window.location.href = "/admin/login"; return; }
      const data = await res.json();
      if (!data.ok) {
        setNotice({ type: "error", text: data.error, conflict: data.conflict });
      } else {
        setCatalog(data.catalog);
        setState((s) => ({ ...s, version: data.version }));
        setDirty(false);
        // keep previews of uploaded photos until the website has redeployed, but don't upload them again
        setPending((p) => Object.fromEntries(Object.entries(p).map(([k, f]) => [k, { ...f, base64: null, saved: true }])));
        setNotice({
          type: "ok",
          text: data.mode === "github"
            ? "Saved! Your website will show the changes in about 1–2 minutes."
            : "Saved! Refresh the website to see the changes.",
        });
      }
    } catch {
      setNotice({ type: "error", text: navigator.onLine === false
        ? "You're offline, so nothing was saved yet. Your changes are kept on this device — press “Save & publish” again when the internet is back."
        : "Could not save. Check your internet and try again. Your changes are kept on this device." });
    }
    setSaving(false);
  };

  const logout = async () => {
    if (dirty && !confirm("You have unsaved changes. Log out anyway?")) return;
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.href = "/admin/login";
  };

  /* ----- product helpers ----- */
  const products = catalog?.products || [];
  const shown = useMemo(() => {
    const t = search.trim().toLowerCase();
    return products.filter((p) => (catFilter === "all" || p.category === catFilter) && (!t || `${p.name} ${p.tagline || ""} ${p.id}`.toLowerCase().includes(t)));
  }, [products, search, catFilter]);

  const addProduct = (data) => {
    let id = slug(data.name);
    while (products.some((p) => p.id === id)) id = `${slug(data.name)}-${Math.floor(Math.random() * 900 + 100)}`;
    update((c) => {
      const product = { id, ...data };
      // place it after the last product of the same category
      let at = -1;
      c.products.forEach((p, i) => { if (p.category === data.category) at = i; });
      c.products.splice(at === -1 ? c.products.length : at + 1, 0, product);
      return c;
    });
    setAdding(false);
    setSearch("");
    setCatFilter("all");
    setFlashId(id);
    setNotice(state.mode === "readonly"
      ? { type: "error", text: `“${data.name}” added here, but it can't go live: saving is switched off (see the red box at the top).` }
      : { type: "info", text: `“${data.name}” added. Press “Save & publish” to put it on the website.` });
    setTimeout(() => document.getElementById(`row-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" }), 80);
    setTimeout(() => setFlashId((f) => (f === id ? null : f)), 3500);
  };

  const deleteProduct = (p) => {
    const inCombo = (catalog.fixedCombos || []).filter((c) => c.items.includes(p.id));
    if (inCombo.length) {
      alert(`"${p.name}" is part of the combo "${inCombo[0].name}". Remove it from that combo first, or use "Hide" instead.`);
      return;
    }
    if (!confirm(`Delete "${p.name}" permanently? (Tip: "Hide" keeps it for later.)`)) return;
    update((c) => { c.products = c.products.filter((x) => x.id !== p.id); return c; });
    setEditId(null);
  };

  const move = (id, dir) => update((c) => {
    const i = c.products.findIndex((x) => x.id === id);
    const j = i + dir;
    if (j < 0 || j >= c.products.length) return c;
    [c.products[i], c.products[j]] = [c.products[j], c.products[i]];
    return c;
  });

  if (!catalog && state.error) return (
    <div className="adm-center">
      <p className="adm-error">{state.error}</p>
      <p className="adm-muted">Any unsaved changes are kept on this device.</p>
      <button className="adm-btn" onClick={() => load()}>Try again</button>
    </div>
  );
  if (!catalog) return <div className="adm-center">Loading products…</div>;

  const editing = products.find((p) => p.id === editId);

  return (
    <ThumbCtx.Provider value={{ pending, rawBase }}>
    <div className="adm-app">
      <header className="adm-top">
        <div className="adm-top__brand">
          <img src="/images/brand/logo-mark.webp" alt="" />
          <div><b>SASUZ Admin</b><small>{email}</small></div>
        </div>
        <div className="adm-top__actions">
          <a className="adm-btn adm-btn--ghost" href="/" target="_blank" rel="noopener noreferrer">View website ↗</a>
          <button className="adm-btn adm-btn--ghost" onClick={logout}>Log out</button>
        </div>
      </header>

      {!online && (
        <div className="adm-banner adm-banner--warn">You're offline. Keep working — your changes are kept on this device. Press “Save & publish” when the internet is back.</div>
      )}
      {state.error && catalog && <div className="adm-banner adm-banner--warn">{state.error} <button className="adm-link" onClick={() => load()}>Try again</button></div>}
      {restored && (
        <div className="adm-banner adm-banner--warn adm-restore">
          <span>You have unsaved changes from <b>{timeAgo(restored.savedAt)}</b>, but the website was updated after that (maybe by the other admin).</span>
          <span className="adm-restore__btns">
            <button className="adm-btn adm-btn--sm" onClick={bringBack}>Bring back my changes</button>
            <button className="adm-btn adm-btn--sm adm-btn--ghost" onClick={throwAway}>Throw them away</button>
          </span>
        </div>
      )}
      {state.mode === "readonly" && (
        <div className="adm-banner adm-banner--stop">
          <b>Saving is switched off on the live website.</b> You can try changes here, but they will NOT appear on the website
          until saving is set up (one time only):
          <ol>
            <li>On GitHub, create a fine-grained token for the <code>Susuz-Soap-Website</code> repo with <b>Contents: Read and write</b>.</li>
            <li>In Vercel → your project → Settings → Environment Variables, add <code>GITHUB_TOKEN</code> = that token.</li>
            <li>Vercel → Deployments → ⋯ → <b>Redeploy</b>. Then reload this page — this red box disappears.</li>
          </ol>
          {state.setup && (
            <p className="adm-diag">
              What this website sees right now: environment <b>{state.setup.env}</b>
              {state.setup.commit && <> · version <b>{state.setup.commit}</b></>}
              {" · "}GITHUB_TOKEN <b>{state.setup.tokenFound ? "found" : "NOT found"}</b>
              {state.setup.similar?.length > 0
                ? <> · similar settings: {state.setup.similar.map((n) => <code key={n}>{JSON.stringify(n)}</code>)}</>
                : <> · no similar settings found</>}
              {state.setup.env !== "production" && state.setup.env !== "local" && <><br />You are on a <b>{state.setup.env}</b> address. Open the main address www.sasuz.in/admin instead.</>}
            </p>
          )}
        </div>
      )}
      {state.mode === "local" && <div className="adm-banner">Local mode — changes are saved to the files on this computer. Run <b>push-to-github.bat</b> to publish them.</div>}

      <nav className="adm-tabs">
        {[["products", `Products (${products.length})`], ["orders", "Orders & sales"], ["combos", "Combo offers"], ["banners", "Combo banners"], ["visitors", "Visitors"]].map(([k, label]) => (
          <button key={k} className={tab === k ? "is-on" : ""} onClick={() => setTab(k)}>{label}</button>
        ))}
      </nav>

      <main className="adm-main">
        {tab === "products" && (
          <section>
            <div className="adm-toolbar">
              <input className="adm-input" placeholder="Search products…" value={search} onChange={(e) => setSearch(e.target.value)} />
              <select className="adm-input" value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
                <option value="all">All categories</option>
                {CATEGORIES.map(([k]) => <option key={k} value={k}>{CAT_NAME[k]}</option>)}
              </select>
              <button className="adm-btn adm-btn--primary" onClick={() => setAdding(true)}>+ Add product</button>
            </div>

            <div className="adm-list">
              {shown.map((p) => (
                <div key={p.id} id={`row-${p.id}`} className={`adm-row ${p.hidden ? "is-hidden" : ""} ${flashId === p.id ? "is-new" : ""}`}>
                  <Thumb src={p.images?.[0]} className="adm-row__img" alt={p.name} />
                  <div className="adm-row__info">
                    <b>{p.name}</b>
                    <small>{CAT_NAME[p.category] || p.category} · {p.size || "—"}{p.hidden ? " · Hidden" : ""}</small>
                  </div>
                  <label className="adm-row__price">
                    <span>₹</span>
                    <input type="number" inputMode="numeric" min="0" value={p.price} onChange={(e) => updateProduct(p.id, { price: e.target.value === "" ? "" : Number(e.target.value) })} aria-label={`Price of ${p.name}`} />
                  </label>
                  <div className="adm-row__btns">
                    <button className="adm-btn adm-btn--sm" onClick={() => setEditId(p.id)}>Edit</button>
                    <button className="adm-btn adm-btn--sm adm-btn--ghost" onClick={() => updateProduct(p.id, { hidden: !p.hidden })}>{p.hidden ? "Show" : "Hide"}</button>
                    {!search && catFilter === "all" && (
                      <span className="adm-order">
                        <button className="adm-icon" aria-label="Move up" onClick={() => move(p.id, -1)}>↑</button>
                        <button className="adm-icon" aria-label="Move down" onClick={() => move(p.id, 1)}>↓</button>
                      </span>
                    )}
                  </div>
                </div>
              ))}
              {!shown.length && <p className="adm-muted">No products found.</p>}
            </div>
          </section>
        )}

        {tab === "combos" && <CombosEditor catalog={catalog} update={update} addPhoto={addPhoto} />}
        {tab === "banners" && <BannersEditor catalog={catalog} update={update} addPhoto={addPhoto} />}
        {tab === "orders" && <OrdersTab products={products} />}
        {tab === "visitors" && <VisitorsTab products={products} />}
      </main>

      {adding && (
        <AddProductForm
          readonly={state.mode === "readonly"}
          existingNames={products.map((p) => p.name.trim().toLowerCase())}
          addPhoto={addPhoto}
          forgetPhotos={forgetPhotos}
          onAdd={addProduct}
          onClose={() => setAdding(false)}
        />
      )}

      {editing && (
        <ProductEditor
          key={editing.id}
          p={editing}
          onChange={(patch) => updateProduct(editing.id, patch)}
          onClose={() => setEditId(null)}
          onDelete={() => deleteProduct(editing)}
          addPhoto={addPhoto}
          setNotice={setNotice}
        />
      )}

      <footer className={`adm-save ${dirty ? "is-dirty" : ""}`} hidden={(tab === "visitors" || tab === "orders") && !dirty && !saving}>
        <div className="adm-save__msg">
          {notice ? (
            <span className={`adm-note adm-note--${notice.type}`}>
              {notice.text} {notice.conflict && <button className="adm-link" onClick={() => load()}>Reload</button>}
            </span>
          ) : dirty && state.mode === "readonly" ? (
            <span className="adm-note adm-note--error">Not saved — saving is switched off on the live website (see the red box at the top)</span>
          ) : dirty ? (
            <span className="adm-note">You have unsaved changes{unsavedPhotos ? ` · ${unsavedPhotos} new photo(s)` : ""}</span>
          ) : (
            <span className="adm-note adm-muted">All changes saved</span>
          )}
        </div>
        <div className="adm-save__btns">
          {dirty && <button className="adm-btn adm-btn--ghost" onClick={() => { if (confirm("Discard all unsaved changes?")) clearDraft().then(() => load({ keepDraft: false })); }}>Discard</button>}
          <button className="adm-btn adm-btn--primary" disabled={!dirty || saving || state.mode === "readonly"} onClick={save}>
            {saving ? "Saving…" : "Save & publish"}
          </button>
        </div>
      </footer>
    </div>
    </ThumbCtx.Provider>
  );
}

/* ---------------- product editor (slide-in panel) ---------------- */
function ProductEditor({ p, onChange, onClose, onDelete, addPhoto, setNotice }) {
  const fileRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [square, setSquare] = useState(true);

  const upload = async (files) => {
    setBusy(true);
    try {
      const added = [];
      for (const f of [...files].slice(0, 6)) {
        const url = await addPhoto(f, { square, max: 1000, name: p.name });
        if (url) added.push(url);
      }
      if (added.length) onChange({ images: [...(p.images || []), ...added] });
    } catch (e) {
      setNotice({ type: "error", text: e.message });
    }
    setBusy(false);
    if (fileRef.current) fileRef.current.value = "";
  };
  const moveImg = (i, d) => {
    const imgs = [...(p.images || [])];
    const j = i + d;
    if (j < 0 || j >= imgs.length) return;
    [imgs[i], imgs[j]] = [imgs[j], imgs[i]];
    onChange({ images: imgs });
  };

  const field = (key, label, opts = {}) => (
    <label className="adm-field">
      <span>{label}</span>
      {opts.area ? (
        <textarea rows={opts.rows || 3} value={opts.list ? lines(p[key]) : p[key] || ""} placeholder={opts.ph}
          onChange={(e) => onChange({ [key]: opts.list ? toList(e.target.value) : e.target.value })} />
      ) : (
        <input value={p[key] ?? ""} placeholder={opts.ph} type={opts.type || "text"}
          onChange={(e) => onChange({ [key]: opts.type === "number" ? (e.target.value === "" ? "" : Number(e.target.value)) : e.target.value })} />
      )}
      {opts.hint && <em>{opts.hint}</em>}
    </label>
  );

  return (
    <div className="adm-drawer" role="dialog" aria-modal="true" aria-label={`Edit ${p.name}`}>
      <div className="adm-drawer__bg" onClick={onClose} />
      <div className="adm-drawer__panel">
        <div className="adm-drawer__head">
          <h2>Edit product</h2>
          <button className="adm-btn adm-btn--primary adm-btn--sm" onClick={onClose}>Done</button>
        </div>

        <div className="adm-drawer__body">
          <div className="adm-grid2">
            {field("name", "Product name *")}
            {field("price", "Price (₹) *", { type: "number" })}
          </div>
          <div className="adm-grid2">
            <label className="adm-field">
              <span>Category</span>
              <select value={p.category} onChange={(e) => onChange({ category: e.target.value })}>
                {CATEGORIES.map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
            {field("size", "Size / quantity", { ph: "100 g, 120 ml, Bar…" })}
          </div>

          <div className="adm-field">
            <span>Photos (first photo is the main one)</span>
            <div className="adm-photos">
              {(p.images || []).map((src, i) => (
                <div key={src} className="adm-photo">
                  <Thumb src={src} alt="" />
                  <div className="adm-photo__btns">
                    <button className="adm-icon" onClick={() => moveImg(i, -1)} aria-label="Move left">←</button>
                    <button className="adm-icon" onClick={() => moveImg(i, 1)} aria-label="Move right">→</button>
                    <button className="adm-icon adm-icon--danger" onClick={() => onChange({ images: p.images.filter((x) => x !== src) })} aria-label="Remove photo">✕</button>
                  </div>
                  {i === 0 && <span className="adm-photo__main">Main</span>}
                </div>
              ))}
              <button className="adm-photo adm-photo--add" onClick={() => fileRef.current?.click()} disabled={busy}>
                {busy ? "Adding…" : "+ Add photo"}
              </button>
            </div>
            <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => e.target.files?.length && upload(e.target.files)} />
            <label className="adm-check"><input type="checkbox" checked={square} onChange={(e) => setSquare(e.target.checked)} /> Crop new photos to a square (best for product cards)</label>
          </div>

          <div className="adm-grid2">
            {field("tagline", "Tagline", { ph: "Kesar & Chandan" })}
            {field("badge", "Badge (optional)", { ph: "Bestseller, New…" })}
          </div>
          {field("short", "Short description (shown on product card)", { area: true, rows: 2 })}
          <div className="adm-field">
            <span>Benefits</span>
            <ChipInput value={p.benefits || []} onChange={(v) => onChange({ benefits: v })} placeholder="Type a benefit and press Enter" />
          </div>
          <div className="adm-field">
            <span>Key ingredients</span>
            <ChipInput value={p.ingredients || []} onChange={(v) => onChange({ ingredients: v })} placeholder="Type an ingredient and press Enter" max={30} />
          </div>
          {field("howToUse", "How to use", { area: true, rows: 3 })}

          <details className="adm-more">
            <summary>More details (optional)</summary>
            <div className="adm-grid2">
              {field("local", "Name in Marathi / Hindi", { ph: "रूपवेद" })}
              <label className="adm-field">
                <span>Colour theme</span>
                <select value={p.theme || "maroon"} onChange={(e) => onChange({ theme: e.target.value })}>
                  {THEMES.map((t) => <option key={t}>{t}</option>)}
                </select>
              </label>
            </div>
            {field("story", "Story / long description", { area: true, rows: 3 })}
            {field("bestFor", "Best for (one per line)", { area: true, list: true, rows: 3 })}
            {field("freeFrom", "Free from / label claims (one per line)", { area: true, list: true, rows: 3 })}
          </details>

          <label className="adm-check adm-check--box">
            <input type="checkbox" checked={!!p.hidden} onChange={(e) => onChange({ hidden: e.target.checked })} />
            Hide this product from the website
          </label>

          <button className="adm-btn adm-btn--danger" onClick={onDelete}>Delete product</button>
        </div>
      </div>
    </div>
  );
}

/* ---------------- combo offers ---------------- */
function CombosEditor({ catalog, update, addPhoto }) {
  const byId = Object.fromEntries(catalog.products.map((p) => [p.id, p]));
  const lux = catalog.products.filter((p) => p.category === "luxury" && !p.hidden);
  const minLux = lux.length ? Math.min(...lux.map((p) => p.price)) : 0;
  const allImages = [...new Set(catalog.products.flatMap((p) => p.images || []))];
  const fileRef = useRef(null);
  const [target, setTarget] = useState(null);

  const setPack = (i, patch) => update((c) => { Object.assign(c.luxPacks[i], patch); return c; });
  const setCombo = (i, patch) => update((c) => { Object.assign(c.fixedCombos[i], patch); return c; });

  return (
    <section className="adm-combos">
      <div className="adm-card">
        <h3>Luxury soap combos</h3>
        <p className="adm-muted">Any mix of: {lux.map((p) => p.name).join(", ") || "— (no products in the “Luxury Soap” category)"}</p>
        {(catalog.luxPacks || []).map((o, i) => {
          const normal = minLux * o.n;
          return (
            <div key={i} className="adm-pack">
              <label className="adm-field"><span>Soaps</span><input type="number" min="2" max="20" value={o.n} onChange={(e) => setPack(i, { n: Number(e.target.value) })} /></label>
              <label className="adm-field"><span>Combo price (₹)</span><input type="number" min="0" value={o.price} onChange={(e) => setPack(i, { price: Number(e.target.value) })} /></label>
              <label className="adm-field adm-field--wide"><span>Name</span><input value={o.name} onChange={(e) => setPack(i, { name: e.target.value })} /></label>
              <label className="adm-field"><span>Badge</span><input value={o.badge || ""} placeholder="Best offer" onChange={(e) => setPack(i, { badge: e.target.value })} /></label>
              <button className="adm-icon adm-icon--danger" aria-label="Remove combo" onClick={() => update((c) => { c.luxPacks.splice(i, 1); return c; })}>✕</button>
              {normal > 0 && o.price >= normal && <p className="adm-warn">This price is not cheaper than buying {o.n} of the cheapest soap ({rupee(normal)}).</p>}
            </div>
          );
        })}
        <button className="adm-btn adm-btn--sm" onClick={() => update((c) => { c.luxPacks = [...(c.luxPacks || []), { n: 4, price: 499, name: "Any 4 Luxury Soaps", short: "4 Soaps" }]; return c; })}>+ Add soap combo</button>
      </div>

      <div className="adm-card">
        <h3>Product combos</h3>
        {(catalog.fixedCombos || []).map((c, i) => {
          const normal = c.items.reduce((s, id) => s + (byId[id]?.price || 0), 0);
          return (
            <div key={i} className="adm-fcombo">
              <div className="adm-fcombo__img">
                <Thumb src={c.image || byId[c.items[0]]?.images?.[0]} alt="" />
                <select value={c.image || ""} onChange={(e) => {
                  if (e.target.value === "__upload") { setTarget(i); fileRef.current?.click(); return; }
                  setCombo(i, { image: e.target.value || undefined });
                }}>
                  <option value="">Use first product photo</option>
                  {allImages.map((src) => <option key={src} value={src}>{src.split("/").pop()}</option>)}
                  <option value="__upload">Upload new photo…</option>
                </select>
              </div>
              <div className="adm-fcombo__fields">
                <div className="adm-grid2">
                  <label className="adm-field"><span>Combo name</span><input value={c.name} onChange={(e) => setCombo(i, { name: e.target.value })} /></label>
                  <label className="adm-field"><span>Combo price (₹)</span><input type="number" min="0" value={c.price} onChange={(e) => setCombo(i, { price: Number(e.target.value) })} /></label>
                </div>
                <label className="adm-field"><span>Description</span><input value={c.desc || ""} onChange={(e) => setCombo(i, { desc: e.target.value })} /></label>
                <div className="adm-field">
                  <span>Products in this combo</span>
                  {c.items.map((id, k) => (
                    <div key={k} className="adm-item">
                      <select value={id} onChange={(e) => { const items = [...c.items]; items[k] = e.target.value; setCombo(i, { items }); }}>
                        {catalog.products.map((p) => <option key={p.id} value={p.id}>{p.name} — {rupee(p.price)}</option>)}
                      </select>
                      {c.items.length > 2 && <button className="adm-icon adm-icon--danger" onClick={() => setCombo(i, { items: c.items.filter((_, j) => j !== k) })} aria-label="Remove product">✕</button>}
                    </div>
                  ))}
                  {c.items.length < 5 && <button className="adm-btn adm-btn--sm adm-btn--ghost" onClick={() => setCombo(i, { items: [...c.items, catalog.products[0].id] })}>+ Add product</button>}
                </div>
                <p className={normal > c.price ? "adm-muted" : "adm-warn"}>
                  Normal price {rupee(normal)} → customer saves {rupee(Math.max(0, normal - c.price))}
                </p>
                <button className="adm-btn adm-btn--sm adm-btn--danger" onClick={() => confirm(`Remove the combo "${c.name}"?`) && update((x) => { x.fixedCombos.splice(i, 1); return x; })}>Remove combo</button>
              </div>
            </div>
          );
        })}
        <button className="adm-btn adm-btn--sm" onClick={() => update((c) => {
          const ids = c.products.slice(0, 2).map((p) => p.id);
          c.fixedCombos = [...(c.fixedCombos || []), { id: `combo-${Date.now().toString(36)}`, name: "New Combo", items: ids, price: 199, desc: "" }];
          return c;
        })}>+ Add product combo</button>
        <input ref={fileRef} type="file" accept="image/*" hidden onChange={async (e) => {
          const f = e.target.files?.[0];
          if (f && target !== null) {
            const url = await addPhoto(f, { square: false, max: 1200, name: catalog.fixedCombos[target]?.name || "combo" }).catch(() => null);
            if (url) setCombo(target, { image: url });
          }
          e.target.value = "";
        }} />
      </div>
    </section>
  );
}

/* ---------------- combo banners ---------------- */
function BannersEditor({ catalog, update, addPhoto }) {
  const fileRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const banners = catalog.comboBanners || [];
  const move = (i, d) => update((c) => {
    const b = [...(c.comboBanners || [])];
    const j = i + d;
    if (j < 0 || j >= b.length) return c;
    [b[i], b[j]] = [b[j], b[i]];
    c.comboBanners = b;
    return c;
  });
  return (
    <section className="adm-card">
      <h3>Combo offer banners</h3>
      <p className="adm-muted">These posters rotate with a flashing effect at the top of the Combo Offers section. Best size: landscape (3:2).</p>
      <div className="adm-banners">
        {banners.map((src, i) => (
          <div key={src} className="adm-bannerimg">
            <Thumb src={src} alt="" />
            <div className="adm-photo__btns">
              <button className="adm-icon" onClick={() => move(i, -1)} aria-label="Move up">↑</button>
              <button className="adm-icon" onClick={() => move(i, 1)} aria-label="Move down">↓</button>
              <button className="adm-icon adm-icon--danger" aria-label="Remove banner" onClick={() => update((c) => { c.comboBanners = c.comboBanners.filter((x) => x !== src); return c; })}>✕</button>
            </div>
          </div>
        ))}
        <button className="adm-bannerimg adm-photo--add" disabled={busy} onClick={() => fileRef.current?.click()}>{busy ? "Adding…" : "+ Add banner"}</button>
      </div>
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={async (e) => {
        const f = e.target.files?.[0];
        if (f) {
          setBusy(true);
          const url = await addPhoto(f, { square: false, max: 1400, name: "combo-banner" }).catch(() => null);
          if (url) update((c) => { c.comboBanners = [...(c.comboBanners || []), url]; return c; });
          setBusy(false);
        }
        e.target.value = "";
      }} />
    </section>
  );
}
