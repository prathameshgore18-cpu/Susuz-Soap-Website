"use client";

import { useEffect, useRef, useState } from "react";
import { BENEFIT_IDEAS, CAT_NAME, ChipInput, INGREDIENT_IDEAS, Thumb, rupee } from "./shared";

const CAT_CARDS = [
  ["soap", "Everyday Soap", "Neem, Rose, Coffee…"],
  ["luxury", "Luxury Soap", "Counts in the Any 2 / 3 / 5 combos"],
  ["premium", "Premium Luxury", "Top bar, like Hiranya Tejas"],
  ["hair", "Hair Care", "Oil, shampoo"],
  ["skin", "Skin & Lip Care", "Face wash, lip balm"],
  ["hamper", "Gift Hamper", "Festive & gift boxes"],
];
const SIZES = {
  soap: ["Bar", "75 g", "100 g", "125 g"],
  luxury: ["Bar", "75 g", "100 g", "125 g"],
  premium: ["Bar", "100 g", "125 g"],
  hair: ["100 ml", "120 ml", "200 ml"],
  skin: ["60 ml", "120 ml", "10 g", "Stick", "Tin"],
  hamper: ["Gift box"],
};
const THEME_FOR = { premium: "gold", luxury: "maroon", soap: "leaf", hair: "almond", skin: "rose", hamper: "saffron" };
const BADGES = ["", "New", "Bestseller", "Limited edition"];

const EMPTY = { name: "", category: "", price: "", size: "", images: [], short: "", benefits: [], ingredients: [], tagline: "", badge: "", howToUse: "", local: "", show: true };

export default function AddProductForm({ readonly, existingNames, addPhoto, forgetPhotos, onAdd, onClose }) {
  const [f, setF] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const [drag, setDrag] = useState(false);
  const fileRef = useRef(null);
  const nameRef = useRef(null);
  const bodyRef = useRef(null);

  const set = (patch) => {
    setF((s) => ({ ...s, ...patch }));
    setErrors((e) => { const n = { ...e }; for (const k of Object.keys(patch)) delete n[k]; return n; });
  };
  const touched = f.name || f.price || f.images.length || f.short || f.benefits.length;

  const cancel = () => {
    if (touched && !confirm("Discard this new product?")) return;
    forgetPhotos(f.images);
    onClose();
  };
  const cancelRef = useRef(cancel);
  cancelRef.current = cancel;

  useEffect(() => {
    nameRef.current?.focus();
    const onKey = (e) => { if (e.key === "Escape") cancelRef.current(); };
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, []);

  const upload = async (files) => {
    const list = [...files].filter((x) => x.type.startsWith("image/")).slice(0, 6 - f.images.length);
    if (!list.length) { setPhotoError("Please choose a photo (JPG, PNG or WebP)."); return; }
    setBusy(true);
    setPhotoError("");
    try {
      const added = [];
      for (const file of list) {
        const url = await addPhoto(file, { square: true, max: 1000, name: f.name || "product" });
        if (url) added.push(url);
      }
      setF((s) => ({ ...s, images: [...s.images, ...added] }));
    } catch (e) {
      setPhotoError(e.message || "Could not add that photo.");
    }
    setBusy(false);
    if (fileRef.current) fileRef.current.value = "";
  };

  const removePhoto = (src) => { forgetPhotos([src]); set({ images: f.images.filter((x) => x !== src) }); };
  const makeMain = (src) => set({ images: [src, ...f.images.filter((x) => x !== src)] });

  const submit = (e) => {
    e.preventDefault();
    const err = {};
    const name = f.name.trim().replace(/\s+/g, " ");
    if (!name) err.name = "Please enter the product name.";
    else if (existingNames.includes(name.toLowerCase())) err.name = "A product with this name already exists.";
    if (!f.category) err.category = "Please choose a category.";
    if (f.price === "" || Number(f.price) <= 0) err.price = "Please enter the price.";
    setErrors(err);
    if (Object.keys(err).length) {
      const first = bodyRef.current?.querySelector(`[data-field="${Object.keys(err)[0]}"]`);
      first?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    onAdd({
      name,
      category: f.category,
      theme: THEME_FOR[f.category] || "maroon",
      price: Math.round(Number(f.price)),
      size: f.size.trim() || (SIZES[f.category] || [""])[0],
      images: f.images,
      short: f.short.trim() || f.benefits.slice(0, 3).join(" · "),
      benefits: f.benefits,
      ingredients: f.ingredients,
      tagline: f.tagline.trim(),
      badge: f.badge.trim(),
      howToUse: f.howToUse.trim(),
      local: f.local.trim(),
      hidden: !f.show,
    });
  };

  const cat = f.category || "soap";
  const previewShort = f.short.trim() || f.benefits.slice(0, 3).join(" · ") || "Short description shows here";

  return (
    <div className="adm-modal" role="dialog" aria-modal="true" aria-label="Add a new product">
      <div className="adm-modal__bg" onClick={cancel} />
      <form className="adm-modal__panel" onSubmit={submit} noValidate>
        <div className="adm-modal__head">
          <div>
            <h2>Add a new product</h2>
            <p className="adm-muted">Fields marked * are required. Everything else can be added later.</p>
          </div>
          <button type="button" className="adm-icon" onClick={cancel} aria-label="Close">✕</button>
        </div>

        <div className="adm-modal__body" ref={bodyRef}>
          {readonly && (
            <p className="adm-banner adm-banner--stop adm-banner--inline">
              Saving is switched off on the live website, so this product will not go live yet. See the red box on the main page for the one-time setup.
            </p>
          )}
          <div className="adm-add">
            <div className="adm-add__form">
              {/* 1 — photos */}
              <section className="adm-step">
                <h3><span>1</span> Product photo</h3>
                <div
                  className={`adm-drop ${drag ? "is-drag" : ""} ${f.images.length ? "has-photos" : ""}`}
                  onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
                  onDragLeave={() => setDrag(false)}
                  onDrop={(e) => { e.preventDefault(); setDrag(false); e.dataTransfer.files?.length && upload(e.dataTransfer.files); }}
                >
                  {f.images.length > 0 && (
                    <div className="adm-photos">
                      {f.images.map((src, i) => (
                        <div key={src} className="adm-photo">
                          <Thumb src={src} alt="" />
                          {i === 0 ? <span className="adm-photo__main">Main photo</span> : (
                            <button type="button" className="adm-photo__set" onClick={() => makeMain(src)}>Make main</button>
                          )}
                          <button type="button" className="adm-photo__x" onClick={() => removePhoto(src)} aria-label="Remove photo">✕</button>
                        </div>
                      ))}
                      {f.images.length < 6 && (
                        <button type="button" className="adm-photo adm-photo--add" onClick={() => fileRef.current?.click()} disabled={busy}>
                          {busy ? "Adding…" : "+ Add more"}
                        </button>
                      )}
                    </div>
                  )}
                  {!f.images.length && (
                    <button type="button" className="adm-drop__empty" onClick={() => fileRef.current?.click()} disabled={busy}>
                      <span className="adm-drop__icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="1.6"><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="9" cy="10" r="2" /><path d="m21 16-5-5-8 8" /></svg>
                      </span>
                      <b>{busy ? "Adding photo…" : "Tap to choose a photo"}</b>
                      <small>or drag it here · it is cropped square and compressed automatically</small>
                    </button>
                  )}
                </div>
                {photoError && <p className="adm-error adm-small">{photoError}</p>}
                <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => e.target.files?.length && upload(e.target.files)} />
              </section>

              {/* 2 — basics */}
              <section className="adm-step">
                <h3><span>2</span> Basic details</h3>
                <label className={`adm-field ${errors.name ? "has-error" : ""}`} data-field="name">
                  <span>Product name *</span>
                  <input ref={nameRef} value={f.name} maxLength={80} placeholder="e.g. Sandalwood Soap" onChange={(e) => set({ name: e.target.value })} />
                  {errors.name && <em className="adm-error">{errors.name}</em>}
                </label>

                <div className={`adm-field ${errors.category ? "has-error" : ""}`} data-field="category">
                  <span>Category *</span>
                  <div className="adm-cats">
                    {CAT_CARDS.map(([k, label, hint]) => (
                      <button type="button" key={k} className={`adm-cat ${f.category === k ? "is-on" : ""}`} onClick={() => set({ category: k, size: SIZES[k].includes(f.size) ? f.size : "" })} aria-pressed={f.category === k}>
                        <b>{label}</b><small>{hint}</small>
                      </button>
                    ))}
                  </div>
                  {errors.category && <em className="adm-error">{errors.category}</em>}
                </div>

                <div className="adm-grid2">
                  <label className={`adm-field ${errors.price ? "has-error" : ""}`} data-field="price">
                    <span>Price *</span>
                    <div className="adm-money">
                      <i>₹</i>
                      <input type="number" inputMode="numeric" min="1" value={f.price} placeholder="99" onChange={(e) => set({ price: e.target.value })} />
                    </div>
                    {errors.price && <em className="adm-error">{errors.price}</em>}
                  </label>
                  <label className="adm-field">
                    <span>Size / quantity</span>
                    <input value={f.size} maxLength={30} placeholder="100 g, 120 ml…" onChange={(e) => set({ size: e.target.value })} />
                    <div className="adm-quick">
                      {(SIZES[cat] || []).map((s) => (
                        <button type="button" key={s} className={f.size === s ? "is-on" : ""} onClick={() => set({ size: s })}>{s}</button>
                      ))}
                    </div>
                  </label>
                </div>
              </section>

              {/* 3 — description */}
              <section className="adm-step">
                <h3><span>3</span> Description</h3>
                <label className="adm-field">
                  <span>One line for the product card</span>
                  <input value={f.short} maxLength={240} placeholder="Leave empty to use the first 3 benefits" onChange={(e) => set({ short: e.target.value })} />
                </label>
                <div className="adm-field">
                  <span>Benefits</span>
                  <ChipInput value={f.benefits} onChange={(v) => set({ benefits: v })} placeholder="Type a benefit and press Enter" suggestions={BENEFIT_IDEAS[cat]} />
                </div>
                <div className="adm-field">
                  <span>Key ingredients</span>
                  <ChipInput value={f.ingredients} onChange={(v) => set({ ingredients: v })} placeholder="Type an ingredient and press Enter" suggestions={INGREDIENT_IDEAS[cat]} max={30} />
                </div>
              </section>

              {/* 4 — optional */}
              <details className="adm-more">
                <summary>More details (optional)</summary>
                <div className="adm-field">
                  <span>Badge on the photo</span>
                  <div className="adm-quick adm-quick--big">
                    {BADGES.map((b) => (
                      <button type="button" key={b || "none"} className={f.badge === b ? "is-on" : ""} onClick={() => set({ badge: b })}>{b || "No badge"}</button>
                    ))}
                  </div>
                </div>
                <div className="adm-grid2">
                  <label className="adm-field">
                    <span>Tagline</span>
                    <input value={f.tagline} maxLength={120} placeholder="e.g. Kesar & Chandan" onChange={(e) => set({ tagline: e.target.value })} />
                  </label>
                  <label className="adm-field">
                    <span>Name in Marathi / Hindi</span>
                    <input value={f.local} maxLength={60} placeholder="e.g. चंदन" onChange={(e) => set({ local: e.target.value })} />
                  </label>
                </div>
                <label className="adm-field">
                  <span>How to use</span>
                  <textarea rows={3} value={f.howToUse} maxLength={1200} placeholder="e.g. Use daily on wet skin, lather and rinse." onChange={(e) => set({ howToUse: e.target.value })} />
                </label>
              </details>

              <label className="adm-switch">
                <input type="checkbox" checked={f.show} onChange={(e) => set({ show: e.target.checked })} />
                <span className="adm-switch__track" aria-hidden="true" />
                <span>
                  <b>{f.show ? "Show on the website" : "Keep hidden for now"}</b>
                  <small>{f.show ? "Customers can see and order it after you publish." : "Saved in the admin panel only. You can show it later."}</small>
                </span>
              </label>
            </div>

            {/* live preview */}
            <aside className="adm-add__preview" aria-label="Preview">
              <p className="adm-muted">Preview on the website</p>
              <div className="adm-pcard">
                <div className="adm-pcard__img">
                  {f.images[0] ? <Thumb src={f.images[0]} alt="" /> : <div className="adm-pcard__ph">S<small>SASUZ</small></div>}
                  {f.badge && <span className="adm-pcard__badge">{f.badge}</span>}
                </div>
                <div className="adm-pcard__body">
                  <small>{f.category ? CAT_NAME[f.category] : "Category"}</small>
                  <b>{f.name.trim() || "Product name"}</b>
                  <p>{previewShort}</p>
                  <div className="adm-pcard__foot">
                    <strong>{f.price ? rupee(f.price) : "₹—"}</strong>
                    <span>Add +</span>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>

        <div className="adm-modal__foot">
          <button type="button" className="adm-btn adm-btn--ghost" onClick={cancel}>Cancel</button>
          <button type="submit" className="adm-btn adm-btn--primary" disabled={busy}>Add product</button>
        </div>
      </form>
    </div>
  );
}
