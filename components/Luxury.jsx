"use client";

import Image from "./SmartImage";
import { useState } from "react";
import { LUXURY, LUX_PACKS, byId } from "@/lib/data";
import { money } from "@/lib/utils";
import { useCart } from "./CartProvider";
import { Price, Qty, BuyNow, Reveal } from "./ui";
import ProductImage from "./ProductImage";

export default function Luxury() {
  const [active, setActive] = useState((LUXURY[1] || LUXURY[0])?.id);
  const [img, setImg] = useState(0);
  const [qty, setQty] = useState(1);
  const { add } = useCart();
  const p = byId[active] || LUXURY[0];
  if (!p) return null;

  const select = (id) => { setActive(id); setImg(0); setQty(1); };

  return (
    <section className="section luxury" id="luxury">
      <div className="container">
        <Reveal className="section-head">
          <p className="eyebrow">Luxury Ayurvedic Soaps</p>
          <h2>Four bars. Four skin stories.</h2>
          <p>Tap a soap to explore its ingredients, benefits and label.</p>
        </Reveal>

        <div className="lux-tabs" role="tablist" aria-label="Luxury soaps">
          {LUXURY.map((x) => (
            <button key={x.id} role="tab" aria-selected={x.id === active} className={`lux-tab theme-${x.theme} ${x.id === active ? "is-active" : ""}`} onClick={() => select(x.id)}>
              <span className="lux-tab__img"><ProductImage product={x} sizes="64px" compact /></span>
              <span className="lux-tab__txt"><b>{x.name}</b><small>{x.tagline}</small></span>
            </button>
          ))}
        </div>

        <div className={`lux theme-${p.theme}`} key={p.id}>
          <div className="lux__media">
            <div className="lux__main">
              <Image src={p.images[img] || p.images[0] || "/og-image.jpg"} alt={`${p.name} — image ${img + 1}`} fill sizes="(max-width: 900px) 100vw, 560px" style={{ objectFit: "contain" }} />
              {p.badge && <span className="lux__badge">{p.badge}</span>}
            </div>
            {p.images.length > 1 && (
              <div className="lux__thumbs">
                {p.images.map((src, n) => (
                  <button key={src} className={n === img ? "is-active" : ""} onClick={() => setImg(n)} aria-label={n === 0 ? "Front of pack" : "Label & ingredients"}>
                    <Image src={src} alt="" fill sizes="80px" style={{ objectFit: "cover" }} />
                    <span>{n === 0 ? "Front" : "Label"}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="lux__body">
            {p.category === "premium" && <span className="premium-tag">👑 Premium Luxury Soap</span>}
            <h3>{p.name}<small>{p.local}</small></h3>
            <p className="lux__tag">{p.tagline} — {p.short}</p>
            <p className="lux__story">{p.story}</p>

            <p className="meta-label">Benefits</p>
            <ul className="benefits">{p.benefits.map((b) => <li key={b}>{b}</li>)}</ul>

            <p className="meta-label">Key ingredients</p>
            <div className="pills">{p.ingredients.map((b) => <span className="pill" key={b}>🌿 {b}</span>)}</div>

            {p.freeFrom?.length > 0 && (
              <div className="free">{p.freeFrom.map((f) => <span key={f}>✓ {f}</span>)}</div>
            )}

            <details className="howto"><summary>How to use</summary><p>{p.howToUse}</p></details>

            <div className="buy-row">
              <Price p={p} big />
              <small className="muted">{p.size}</small>
            </div>
            <div className="buy-row">
              <Qty value={qty} onChange={(v) => setQty(Math.max(1, Math.min(20, v)))} />
              <button className="btn btn--maroon" onClick={() => add(p.id, qty)}>Add to cart</button>
              <BuyNow p={p} qty={qty} />
            </div>
          </div>
        </div>

        {LUX_PACKS.length > 0 && <Reveal className="combo-strip">
          <div>
            <b>Mix &amp; match Rupa Veda, Sama Prabha and Veda Clear</b>
            <span>{LUX_PACKS.map((p) => `${p.n} for ${money(p.price)}`).join("  ·  ")} — applied automatically in your cart</span>
          </div>
          <a href="#combos" className="btn btn--gold">See combo offers →</a>
        </Reveal>}
      </div>
    </section>
  );
}
