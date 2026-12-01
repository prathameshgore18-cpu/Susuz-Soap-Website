"use client";

import Image from "./SmartImage";
import { useEffect, useState } from "react";
import { byId, CAT_LABEL } from "@/lib/data";
import { useCart } from "./CartProvider";
import { Price, Qty, BuyNow } from "./ui";
import ProductImage from "./ProductImage";

export default function ProductModal() {
  const { quickView, setQuickView, add } = useCart();
  const [img, setImg] = useState(0);
  const [qty, setQty] = useState(1);
  const p = quickView ? byId[quickView] : null;

  useEffect(() => { setImg(0); setQty(1); }, [quickView]);
  useEffect(() => {
    if (!p) return;
    const onKey = (e) => e.key === "Escape" && setQuickView(null);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [p, setQuickView]);

  if (!p) return null;
  const images = p.images || [];

  return (
    <div className="modal" role="dialog" aria-modal="true" aria-label={p.name} onClick={() => setQuickView(null)}>
      <div className={`modal__box theme-${p.theme}`} onClick={(e) => e.stopPropagation()}>
        <button className="icon-btn modal__close" aria-label="Close" onClick={() => setQuickView(null)}>✕</button>
        <div className="modal__media">
          {images.length ? (
            <div className="modal__main">
              <Image src={images[img]} alt={`${p.name} — image ${img + 1}`} fill sizes="(max-width: 860px) 100vw, 460px" style={{ objectFit: "contain" }} />
            </div>
          ) : (
            <ProductImage product={p} className="modal__main" />
          )}
          {images.length > 1 && (
            <div className="modal__thumbs">
              {images.map((src, n) => (
                <button key={src} className={n === img ? "is-active" : ""} onClick={() => setImg(n)} aria-label={`Image ${n + 1}`}>
                  <Image src={src} alt="" fill sizes="70px" style={{ objectFit: "cover" }} />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="modal__body">
          <span className="card__cat">{CAT_LABEL[p.category]}</span>
          <h3>{p.name}</h3>
          <p className="lux__tag">{p.tagline}</p>
          <p className="muted">{p.short} · {p.size}</p>
          {p.includes && (
            <>
              <p className="meta-label">In this combo</p>
              <div className="pills">{p.includes.map((id) => <span className="pill" key={id}>{byId[id].name}</span>)}</div>
            </>
          )}
          {p.ingredients?.length > 0 && (
            <>
              <p className="meta-label">Key ingredients</p>
              <div className="pills">{p.ingredients.map((b) => <span className="pill" key={b}>🌿 {b}</span>)}</div>
            </>
          )}
          <p className="meta-label">Why you&apos;ll love it</p>
          <ul className="benefits benefits--one">{p.benefits.map((b) => <li key={b}>{b}</li>)}</ul>
          <details className="howto" open><summary>How to use</summary><p>{p.howToUse}</p></details>
          <div className="buy-row"><Price p={p} big /></div>
          <div className="buy-row">
            <Qty value={qty} onChange={(v) => setQty(Math.max(1, Math.min(20, v)))} />
            <button className="btn btn--maroon" onClick={() => { add(p.id, qty); setQuickView(null); }}>Add to cart</button>
          </div>
          <BuyNow p={p} qty={qty} />
        </div>
      </div>
    </div>
  );
}
