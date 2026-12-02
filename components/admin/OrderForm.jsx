"use client";

import { useEffect, useMemo, useRef, useState } from "react";

export const STATUS = [["new", "New"], ["packed", "Packed"], ["shipped", "Shipped"], ["delivered", "Delivered"], ["cancelled", "Cancelled"]];
export const SOURCE = [["whatsapp", "WhatsApp"], ["website", "Website"], ["instagram", "Instagram"], ["offline", "Shop / in person"], ["other", "Other"]];
export const METHOD = [["upi", "UPI"], ["cash", "Cash"], ["bank", "Bank transfer"], ["cod", "Cash on delivery"], ["card", "Card"], ["other", "Other"]];
export const todayIST = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10);
export const rupees = (n) => "₹" + (Math.round((Number(n) || 0) * 100) / 100).toLocaleString("en-IN");

export const emptyOrder = () => ({
  date: todayIST(), orderNo: "", customer: { name: "", phone: "", city: "" },
  items: [{ id: "", name: "", qty: 1, price: "" }], discount: "", shipping: "",
  payment: "paid", received: "", method: "upi", status: "new", source: "whatsapp", note: "",
});

function Chips({ value, options, onChange, label }) {
  return (
    <div className="adm-quick adm-quick--big" role="group" aria-label={label}>
      {options.map(([k, l]) => (
        <button type="button" key={k} className={value === k ? "is-on" : ""} aria-pressed={value === k} onClick={() => onChange(k)}>{l}</button>
      ))}
    </div>
  );
}

export default function OrderForm({ initial, products, onSave, onDelete, onClose, onDraft }) {
  const [o, setO] = useState(initial);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const bodyRef = useRef(null);
  const editing = !!initial.id && !!initial.createdAt;

  useEffect(() => { onDraft?.(o); }, [o, onDraft]);
  useEffect(() => {
    document.body.style.overflow = "hidden";
    const k = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", k);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", k); };
  }, [onClose]);

  const set = (patch) => { setO((s) => ({ ...s, ...patch })); setErr(""); };
  const setCust = (patch) => set({ customer: { ...o.customer, ...patch } });
  const setItem = (i, patch) => set({ items: o.items.map((it, j) => (j === i ? { ...it, ...patch } : it)) });

  const byId = useMemo(() => Object.fromEntries(products.map((p) => [p.id, p])), [products]);
  const pickProduct = (i, id) => {
    if (id === "__other") return setItem(i, { id: "", name: "", price: "", other: true });
    const p = byId[id];
    if (p) setItem(i, { id, name: p.name, price: p.price, other: false });
  };

  const subtotal = o.items.reduce((s, it) => s + (Number(it.qty) || 0) * (Number(it.price) || 0), 0);
  const discount = Math.min(Number(o.discount) || 0, subtotal);
  const total = Math.max(0, subtotal - discount + (Number(o.shipping) || 0));

  const submit = async (e) => {
    e.preventDefault();
    const items = o.items.filter((it) => (it.name || "").trim() && Number(it.qty) > 0);
    if (!items.length) { setErr("Add at least one item: choose a product and a quantity."); bodyRef.current?.querySelector(".ord-items")?.scrollIntoView({ behavior: "smooth", block: "center" }); return; }
    if (items.some((it) => it.price === "" || Number(it.price) < 0)) { setErr("Please enter a price for every item."); return; }
    if (!o.date) { setErr("Please choose the order date."); return; }
    setBusy(true);
    const msg = await onSave({ ...o, items: items.map(({ id, name, qty, price }) => ({ id: id || undefined, name: name.trim(), qty: Number(qty), price: Number(price) })) });
    setBusy(false);
    if (msg) setErr(msg);
  };

  return (
    <div className="adm-modal" role="dialog" aria-modal="true" aria-label={editing ? "Edit order" : "Add an order"}>
      <div className="adm-modal__bg" onClick={onClose} />
      <form className="adm-modal__panel ord-form" onSubmit={submit} noValidate>
        <div className="adm-modal__head">
          <div>
            <h2>{editing ? "Edit order" : "Add an order"}</h2>
            <p className="adm-muted">{editing ? `Added by ${initial.createdBy || "admin"}` : "For new orders and older ones you want to record."}</p>
          </div>
          <button type="button" className="adm-icon" onClick={onClose} aria-label="Close">✕</button>
        </div>

        <div className="adm-modal__body" ref={bodyRef}>
          <section className="adm-step">
            <h3><span>1</span> Customer</h3>
            <div className="ord-grid3">
              <label className="adm-field"><span>Name</span><input value={o.customer.name} maxLength={80} placeholder="e.g. Asha Patil" onChange={(e) => setCust({ name: e.target.value })} /></label>
              <label className="adm-field"><span>Phone</span><input type="tel" inputMode="tel" value={o.customer.phone} maxLength={20} placeholder="98765 43210" onChange={(e) => setCust({ phone: e.target.value })} /></label>
              <label className="adm-field"><span>City</span><input value={o.customer.city} maxLength={60} placeholder="e.g. Pune" onChange={(e) => setCust({ city: e.target.value })} /></label>
            </div>
          </section>

          <section className="adm-step">
            <h3><span>2</span> Items *</h3>
            <div className="ord-items">
              {o.items.map((it, i) => (
                <div className="ord-item" key={i}>
                  <label className="adm-field ord-item__prod">
                    <span>Product</span>
                    {it.other || (!it.id && it.name) ? (
                      <div className="ord-other">
                        <input value={it.name} maxLength={80} placeholder="Item name" onChange={(e) => setItem(i, { name: e.target.value })} />
                        <button type="button" className="adm-link" onClick={() => setItem(i, { other: false, name: "", id: "" })}>List</button>
                      </div>
                    ) : (
                      <select value={it.id || ""} onChange={(e) => pickProduct(i, e.target.value)}>
                        <option value="" disabled>Choose a product…</option>
                        {products.map((p) => <option key={p.id} value={p.id}>{p.name}{p.size ? ` (${p.size})` : ""} — ₹{p.price}</option>)}
                        <option value="__other">Other item (type a name)…</option>
                      </select>
                    )}
                  </label>
                  <label className="adm-field ord-item__qty">
                    <span>Qty</span>
                    <div className="ord-step">
                      <button type="button" aria-label="Less" onClick={() => setItem(i, { qty: Math.max(1, (Number(it.qty) || 1) - 1) })}>−</button>
                      <input type="number" inputMode="numeric" min="1" value={it.qty} onChange={(e) => setItem(i, { qty: e.target.value })} />
                      <button type="button" aria-label="More" onClick={() => setItem(i, { qty: (Number(it.qty) || 0) + 1 })}>+</button>
                    </div>
                  </label>
                  <label className="adm-field ord-item__price">
                    <span>Price each</span>
                    <div className="adm-money"><i>₹</i><input type="number" inputMode="decimal" min="0" value={it.price} placeholder="0" onChange={(e) => setItem(i, { price: e.target.value })} /></div>
                  </label>
                  <div className="ord-item__total"><span>Total</span><b>{rupees((Number(it.qty) || 0) * (Number(it.price) || 0))}</b></div>
                  {o.items.length > 1 && <button type="button" className="ord-item__x" aria-label="Remove item" onClick={() => set({ items: o.items.filter((_, j) => j !== i) })}>✕</button>}
                </div>
              ))}
              <button type="button" className="adm-btn adm-btn--sm ord-add" onClick={() => set({ items: [...o.items, { id: "", name: "", qty: 1, price: "" }] })}>+ Add another item</button>
            </div>
            <div className="ord-money">
              <label className="adm-field"><span>Discount</span><div className="adm-money"><i>₹</i><input type="number" inputMode="decimal" min="0" value={o.discount} placeholder="0" onChange={(e) => set({ discount: e.target.value })} /></div></label>
              <label className="adm-field"><span>Shipping charged</span><div className="adm-money"><i>₹</i><input type="number" inputMode="decimal" min="0" value={o.shipping} placeholder="0" onChange={(e) => set({ shipping: e.target.value })} /></div></label>
              <div className="ord-sum">
                <span>Items {rupees(subtotal)}{discount ? ` − ${rupees(discount)}` : ""}{Number(o.shipping) ? ` + ${rupees(o.shipping)}` : ""}</span>
                <b>Total {rupees(total)}</b>
              </div>
            </div>
          </section>

          <section className="adm-step">
            <h3><span>3</span> Payment</h3>
            <Chips label="Payment" value={o.payment} onChange={(v) => set({ payment: v })} options={[["paid", "Paid"], ["pending", "Not paid yet"]]} />
            <div className="ord-grid2">
              <label className="adm-field"><span>Paid by</span>
                <select value={o.method} onChange={(e) => set({ method: e.target.value })}>{METHOD.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
              </label>
              {o.payment === "pending" && (
                <label className="adm-field"><span>Amount received so far</span><div className="adm-money"><i>₹</i><input type="number" inputMode="decimal" min="0" value={o.received} placeholder="0" onChange={(e) => set({ received: e.target.value })} /></div></label>
              )}
            </div>
          </section>

          <section className="adm-step">
            <h3><span>4</span> Order details</h3>
            <div className="ord-grid2">
              <label className="adm-field"><span>Order date *</span><input type="date" value={o.date} max={todayIST()} onChange={(e) => set({ date: e.target.value })} /></label>
              <label className="adm-field"><span>Order number (optional)</span><input value={o.orderNo} maxLength={40} placeholder="e.g. SZ261202-143012" onChange={(e) => set({ orderNo: e.target.value })} /></label>
            </div>
            <div className="adm-field"><span>Status</span><Chips label="Status" value={o.status} onChange={(v) => set({ status: v })} options={STATUS} /></div>
            <div className="adm-field"><span>Where did the order come from?</span><Chips label="Source" value={o.source} onChange={(v) => set({ source: v })} options={SOURCE} /></div>
            <label className="adm-field"><span>Note</span><textarea rows={2} maxLength={500} value={o.note} placeholder="e.g. Gift wrap, deliver after 6 pm" onChange={(e) => set({ note: e.target.value })} /></label>
          </section>
        </div>

        <div className="adm-modal__foot ord-foot">
          {err && <p className="adm-error ord-err">{err}</p>}
          {editing && <button type="button" className="adm-btn adm-btn--ghost ord-del" onClick={() => onDelete(initial)}>Delete</button>}
          <button type="button" className="adm-btn adm-btn--ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="adm-btn adm-btn--primary" disabled={busy}>{busy ? "Saving…" : editing ? "Save changes" : `Save order · ${rupees(total)}`}</button>
        </div>
      </form>
    </div>
  );
}
