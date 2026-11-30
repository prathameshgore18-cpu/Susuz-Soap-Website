"use client";

import { useMemo, useState } from "react";
import { PRODUCTS, CATEGORIES, CAT_LABEL } from "@/lib/data";
import { useCart } from "./CartProvider";
import { Price, AddButton, Reveal } from "./ui";
import ProductImage from "./ProductImage";

export function ProductCard({ p }) {
  const { setQuickView } = useCart();
  return (
    <article className={`card theme-${p.theme}`}>
      <button className="card__media" onClick={() => setQuickView(p.id)} aria-label={`Quick view ${p.name}`}>
        {p.badge && <span className="card__badge">{p.badge}</span>}
        <ProductImage product={p} sizes="(max-width: 600px) 50vw, (max-width: 1100px) 33vw, 280px" />
        <span className="card__quick">Quick view</span>
      </button>
      <div className="card__body">
        <span className="card__cat">{CAT_LABEL[p.category]}</span>
        <h3>{p.name}</h3>
        <p className="card__sub">{p.short}</p>
        <div className="card__foot">
          <Price p={p} />
          <AddButton id={p.id} />
        </div>
      </div>
    </article>
  );
}

export default function Shop() {
  const [cat, setCat] = useState("all");
  const [q, setQ] = useState("");
  const [sort, setSort] = useState("featured");

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    let l = PRODUCTS.filter((p) => cat === "all" || p.category === cat || (cat === "luxury" && p.category === "premium"));
    if (term) {
      l = l.filter((p) =>
        [p.name, p.tagline, p.short, ...(p.ingredients || []), ...(p.benefits || [])].join(" ").toLowerCase().includes(term)
      );
    }
    if (sort === "low") l = [...l].sort((a, b) => a.price - b.price);
    if (sort === "high") l = [...l].sort((a, b) => b.price - a.price);
    return l;
  }, [cat, q, sort]);

  return (
    <section className="section shop" id="shop">
      <div className="container">
        <Reveal className="section-head">
          <p className="eyebrow">Shop All</p>
          <h2>The complete Sasuz ritual</h2>
          <p>Soaps, hair care, skin care and combos — search by name, ingredient or concern.</p>
        </Reveal>

        <div className="shop__tools">
          <div className="filters" role="tablist" aria-label="Product categories">
            {CATEGORIES.map((c) => (
              <button key={c.id} role="tab" aria-selected={cat === c.id} className={`chip ${cat === c.id ? "is-active" : ""}`} onClick={() => setCat(c.id)}>
                {c.label}
              </button>
            ))}
          </div>
          <div className="shop__row">
            <label className="search">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
              <input type="search" placeholder="Search: neem, hair fall, glow…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search products" />
            </label>
            <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort products" className="sort">
              <option value="featured">Featured</option>
              <option value="low">Price: low to high</option>
              <option value="high">Price: high to low</option>
            </select>
          </div>
        </div>

        {list.length ? (
          <div className="grid">{list.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        ) : (
          <p className="empty">No products match “{q}”. Try “neem”, “glow” or “hair”.</p>
        )}
      </div>
    </section>
  );
}
