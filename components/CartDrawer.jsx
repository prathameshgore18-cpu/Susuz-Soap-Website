"use client";

import { useEffect, useState } from "react";
import { byId, COMBO_SOAPS, SITE, comboSummary } from "@/lib/data";
import { nextLuxuryOffer } from "@/lib/offers";
import { money, waLink } from "@/lib/utils";
import { track } from "@/lib/analytics";
import { useCart } from "./CartProvider";
import { Qty, WaIcon } from "./ui";
import ProductImage from "./ProductImage";

const DETAILS_KEY = "sasuz-details-v1";
const EMPTY = { name: "", phone: "", address: "", city: "", state: "Maharashtra", pincode: "", packaging: "Standard packaging", note: "" };

export default function CartDrawer() {
  const { items, setQty, remove, clear, totals, open, setOpen, add } = useCart();
  const [step, setStep] = useState("cart"); // cart | details | sent
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [orderId, setOrderId] = useState("");

  useEffect(() => {
    try { setForm({ ...EMPTY, ...JSON.parse(localStorage.getItem(DETAILS_KEY) || "{}"), note: "" }); } catch {}
  }, []);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = ""; document.removeEventListener("keydown", onKey); };
  }, [open, setOpen]);

  const list = Object.entries(items);
  const nudge = nextLuxuryOffer(totals.luxCount);
  const suggest = byId[COMBO_SOAPS.find((id) => !items[id]) || COMBO_SOAPS[0]];
  const bestseller = byId.rupaveda || byId[COMBO_SOAPS[0]];

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 2) e.name = "Please enter your name";
    if (!/^[6-9]\d{9}$/.test(form.phone.replace(/\D/g, "").slice(-10))) e.phone = "Enter a valid 10-digit mobile number";
    if (form.address.trim().length < 8) e.address = "Please enter your full address";
    if (!/^\d{6}$/.test(form.pincode.trim())) e.pincode = "6-digit pincode";
    setErrors(e);
    return !Object.keys(e).length;
  };

  const buildMessage = (id) => {
    const LINE = "━━━━━━━━━━━━━━━━━━";
    const products = list.flatMap(([pid, q], i) => {
      const p = byId[pid];
      return [
        ...(i ? [""] : []),
        `• Product: ${p.name} (${p.size})`,
        `• Quantity: ${q}`,
        `• Price: ${money(p.price * q)}${q > 1 ? ` (${money(p.price)} × ${q})` : ""}`,
      ];
    });
    const combos = totals.applied.length
      ? [
          "",
          "Combo Offers Applied",
          ...totals.applied.map((c) => `• ${c.name}${c.count > 1 ? ` × ${c.count}` : ""} — ${money(c.price * c.count)}\n   (${c.contents.join(", ")})`),
        ]
      : [];
    const cityLine = [form.city.trim(), form.state.trim()].filter(Boolean).join(", ");
    return [
      "SASUZ | NEW ORDER",
      "Thank you for shopping with SASUZ! We appreciate your trust in our brand.",
      LINE,
      "ORDER SUMMARY",
      `Order ID: ${id}`,
      ...products,
      ...combos,
      "",
      `Subtotal: ${money(totals.sub)}`,
      ...(totals.saving ? [`Combo Discount: −${money(totals.saving)}`] : []),
      "Shipping: To be confirmed",
      `Total: ${money(totals.total)} + Shipping`,
      LINE,
      "CUSTOMER DETAILS",
      `Name: ${form.name.trim()}`,
      `Phone: ${form.phone.trim()}`,
      "DELIVERY ADDRESS",
      `${form.address.trim().replace(/[,\s]+$/, "")},`,
      `${cityLine}${cityLine ? " – " : ""}${form.pincode.trim()}`,
      `Packaging Preference: ${form.packaging}`,
      ...(form.note.trim() ? [`Note: ${form.note.trim()}`] : []),
      LINE,
      "ORDER CONFIRMATION & PAYMENT",
      "Kindly review the order details and confirm your order.",
      "Once confirmed, we will share the payment details along with the shipping charges.",
      "Thank you for choosing SASUZ.",
      "Thoughtfully crafted. Beautifully delivered.",
    ].join("\n");
  };

  const submit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    const d = new Date();
    const id = `SZ${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}-${String(d.getHours()).padStart(2, "0")}${String(d.getMinutes()).padStart(2, "0")}${String(d.getSeconds()).padStart(2, "0")}`;
    setOrderId(id);
    try { localStorage.setItem(DETAILS_KEY, JSON.stringify({ ...form, note: "" })); } catch {}
    const url = waLink(buildMessage(id));
    track("order", { val: Math.round(totals.total), n: Object.values(items).reduce((a, b) => a + b, 0), via: "cart" });
    const w = window.open(url, "_blank");
    if (w) w.opener = null;
    else window.location.href = url;
    setStep("sent");
  };

  const close = () => setOpen(false);

  return (
    <>
      <div className={`overlay ${open ? "is-open" : ""}`} onClick={close} />
      <aside className={`cart ${open ? "is-open" : ""}`} aria-label="Your cart" aria-hidden={!open}>
        <div className="cart__head">
          {step === "details" ? (
            <button className="cart__back" onClick={() => setStep("cart")}>← Cart</button>
          ) : <h3>Your Cart</h3>}
          {step === "details" && <h3>Delivery details</h3>}
          <button className="icon-btn" aria-label="Close cart" onClick={close}>✕</button>
        </div>

        {step === "sent" ? (
          <div className="cart__sent">
            <div className="big">🎉</div>
            <h3>Order sent to WhatsApp!</h3>
            <p>Order ID <b>{orderId}</b>. Press <b>Send</b> in WhatsApp if you haven&apos;t already — we&apos;ll confirm your order and payment details there.</p>
            <p className="muted">WhatsApp didn&apos;t open? Message us on {SITE.phoneDisplay}.</p>
            <button className="btn btn--maroon btn--block" onClick={() => { clear(); setStep("cart"); close(); }}>Done — clear my cart</button>
            <button className="btn btn--ghost-dark btn--block" onClick={() => setStep("cart")}>Back to cart</button>
          </div>
        ) : step === "details" ? (
          <form className="checkout" onSubmit={submit} noValidate>
            <div className="checkout__fields">
              <label className={`field ${errors.name ? "has-error" : ""}`}>
                <span>Full name *</span>
                <input value={form.name} onChange={set("name")} autoComplete="name" placeholder="Your name" />
                {errors.name && <em>{errors.name}</em>}
              </label>
              <label className={`field ${errors.phone ? "has-error" : ""}`}>
                <span>Mobile number *</span>
                <input value={form.phone} onChange={set("phone")} inputMode="tel" autoComplete="tel" placeholder="10-digit mobile" />
                {errors.phone && <em>{errors.phone}</em>}
              </label>
              <label className={`field ${errors.address ? "has-error" : ""}`}>
                <span>Full address *</span>
                <textarea rows={3} value={form.address} onChange={set("address")} autoComplete="street-address" placeholder="House / flat, street, area, landmark" />
                {errors.address && <em>{errors.address}</em>}
              </label>
              <div className="field-row">
                <label className="field">
                  <span>City</span>
                  <input value={form.city} onChange={set("city")} autoComplete="address-level2" placeholder="City" />
                </label>
                <label className={`field ${errors.pincode ? "has-error" : ""}`}>
                  <span>Pincode *</span>
                  <input value={form.pincode} onChange={set("pincode")} inputMode="numeric" maxLength={6} autoComplete="postal-code" placeholder="411001" />
                  {errors.pincode && <em>{errors.pincode}</em>}
                </label>
              </div>
              <label className="field">
                <span>State</span>
                <input value={form.state} onChange={set("state")} autoComplete="address-level1" placeholder="Maharashtra" />
              </label>
              <div className="field">
                <span>Packaging preference</span>
                <div className="seg" role="radiogroup" aria-label="Packaging preference">
                  {["Standard packaging", "Gift wrapping required"].map((opt) => (
                    <button type="button" key={opt} role="radio" aria-checked={form.packaging === opt} className={form.packaging === opt ? "is-on" : ""} onClick={() => setForm({ ...form, packaging: opt })}>
                      {opt === "Standard packaging" ? "📦 Standard" : "🎁 Gift wrap"}
                    </button>
                  ))}
                </div>
              </div>
              <label className="field">
                <span>Note (optional)</span>
                <input value={form.note} onChange={set("note")} placeholder="Any special request" />
              </label>
            </div>
            <div className="cart__foot">
              <div className="cart__row cart__row--total"><span>Total</span><span>{money(totals.total)} <small>+ shipping</small></span></div>
              <button type="submit" className="btn btn--wa btn--block"><WaIcon /> Send order on WhatsApp</button>
              <p className="cart__note">Your order details open in WhatsApp, ready to send to {SITE.phoneDisplay}.</p>
            </div>
          </form>
        ) : (
          <>
            <div className="cart__ship">
              {totals.count === 0 ? (
                <>✨ Luxury soap combos: <b>{comboSummary()}</b></>
              ) : totals.saving > 0 ? (
                <>🎉 Combo offers applied — you save <b>{money(totals.saving)}</b></>
              ) : nudge ? (
                <>Add <b>{nudge.need}</b> more luxury soap{nudge.need > 1 ? "s" : ""} — get {nudge.pack.n} for <b>{money(nudge.pack.price)}</b></>
              ) : (
                <>✨ Luxury soap combos: <b>{comboSummary()}</b></>
              )}
            </div>

            <div className="cart__items">
              {list.length === 0 ? (
                <div className="cart__empty">
                  <div className="big">🌿</div>
                  <p>Your cart is empty.</p>
                  <a href="#luxury" className="btn btn--maroon btn--sm" onClick={close}>Explore luxury soaps</a>
                </div>
              ) : (
                list.map(([id, q]) => {
                  const p = byId[id];
                  return (
                    <div className="cart-item" key={id}>
                      <ProductImage product={p} sizes="68px" compact />
                      <div>
                        <h4>{p.name}</h4>
                        <small>{p.size} · {money(p.price)}</small>
                        <Qty small value={q} onChange={(v) => setQty(id, v)} />
                      </div>
                      <div className="cart-item__right">
                        <b>{money(p.price * q)}</b>
                        <button className="cart-item__remove" onClick={() => remove(id)}>Remove</button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {totals.count > 0 && nudge && suggest && (
              <div className="upsell">
                <span>Add <b>{nudge.need}</b> more → <b>{nudge.pack.name}</b> for {money(nudge.pack.price)}</span>
                <button className="add-btn" onClick={() => add(suggest.id)}>+ {suggest.name}</button>
              </div>
            )}
            {totals.count > 0 && totals.luxCount === 0 && bestseller && (
              <div className="upsell">
                <span>Try our bestseller <b>{bestseller.name}</b> — {money(bestseller.price)}</span>
                <button className="add-btn" onClick={() => add(bestseller.id)}>Add +</button>
              </div>
            )}

            <div className="cart__foot">
              <div className="cart__row"><span>Subtotal</span><span>{money(totals.sub)}</span></div>
              {totals.applied.map((c, i) => (
                <div className="cart__row cart__row--combo" key={i}><span>🎉 {c.name}{c.count > 1 ? ` × ${c.count}` : ""}</span><span>{money(c.price * c.count)}</span></div>
              ))}
              {totals.saving > 0 && <div className="cart__row cart__row--save"><span>Combo discount</span><span>−{money(totals.saving)}</span></div>}
              <div className="cart__row cart__row--total"><span>Total</span><span>{money(totals.total)} <small>+ shipping</small></span></div>
              <button className="btn btn--wa btn--block" disabled={!totals.count} onClick={() => setStep("details")}>
                <WaIcon /> Checkout on WhatsApp
              </button>
              <p className="cart__note">No payment now — we confirm your order, shipping charges and payment details on WhatsApp.</p>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
