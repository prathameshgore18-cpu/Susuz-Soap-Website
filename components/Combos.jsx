"use client";

import Image from "next/image";
import { useState } from "react";
import { byId, COMBO_SOAPS, LUX_PACKS, FIXED_COMBOS } from "@/lib/data";
import { money } from "@/lib/utils";
import { Reveal } from "./ui";
import ProductImage from "./ProductImage";
import ComboAddButton from "./ComboAddButton";

const soaps = COMBO_SOAPS.map((id) => byId[id]);
const maxSingle = Math.max(...soaps.map((s) => s.price));

export default function Combos() {
  const [packN, setPackN] = useState(3);
  const pack = LUX_PACKS.find((p) => p.n === packN);
  const [pick, setPick] = useState({ rupaveda: 1, samaprabha: 1, vedaclear: 1 });

  const chosen = Object.values(pick).reduce((a, b) => a + b, 0);
  const left = pack.n - chosen;
  const normal = Object.entries(pick).reduce((s, [id, q]) => s + byId[id].price * q, 0);

  const choosePack = (n) => {
    setPackN(n);
    // pre-fill a sensible mix
    const base = { rupaveda: 0, samaprabha: 0, vedaclear: 0 };
    for (let i = 0; i < n; i++) base[COMBO_SOAPS[i % COMBO_SOAPS.length]]++;
    setPick(base);
  };
  const change = (id, d) => {
    const q = (pick[id] || 0) + d;
    if (q < 0 || (d > 0 && left <= 0)) return;
    setPick({ ...pick, [id]: q });
  };
  const ids = Object.entries(pick).flatMap(([id, q]) => Array(q).fill(id));

  return (
    <section className="section combos" id="combos">
      <div className="container">
        <Reveal className="section-head">
          <p className="eyebrow">Special Combo Offers</p>
          <h2>More soaps, more savings</h2>
          <p>Mix and match our luxury soaps — Rupa Veda, Sama Prabha and Veda Clear. Offers apply automatically in your cart.</p>
        </Reveal>

        <div className="packs" role="tablist" aria-label="Luxury soap combos">
          {LUX_PACKS.map((p) => (
            <button key={p.n} role="tab" aria-selected={p.n === packN} className={`pack-card ${p.n === packN ? "is-active" : ""}`} onClick={() => choosePack(p.n)}>
              {p.badge && <span className="pack-card__badge">{p.badge}</span>}
              <span className="pack-card__n">{p.n}</span>
              <span className="pack-card__label">{p.n === 5 ? "Family Pack" : `Any ${p.n}`}<br />luxury soaps</span>
              <span className="pack-card__price">{money(p.price)}</span>
              <span className="pack-card__save">Save up to {money(maxSingle * p.n - p.price)}</span>
              <span className="pack-card__each">≈ {money(p.price / p.n)} per soap</span>
            </button>
          ))}
        </div>

        <div className="picker">
          <div className="picker__head">
            <h3>Choose your {pack.n} soaps</h3>
            <span className={`picker__count ${left === 0 ? "is-full" : ""}`}>
              {left === 0 ? "✓ Ready to add" : `Choose ${left} more`}
            </span>
          </div>
          <div className="picker__grid">
            {soaps.map((s) => (
              <div key={s.id} className={`psoap theme-${s.theme} ${pick[s.id] ? "is-on" : ""}`}>
                <ProductImage product={s} sizes="120px" />
                <div className="psoap__txt">
                  <b>{s.name}</b>
                  <small>{s.tagline}</small>
                </div>
                <div className="qty">
                  <button type="button" aria-label={`Remove one ${s.name}`} onClick={() => change(s.id, -1)}>−</button>
                  <span>{pick[s.id] || 0}</span>
                  <button type="button" aria-label={`Add one ${s.name}`} onClick={() => change(s.id, 1)} disabled={left <= 0}>+</button>
                </div>
              </div>
            ))}
          </div>
          <div className="picker__foot">
            <div className="price price--big">
              <b>{money(pack.price)}</b>
              {left === 0 && normal > pack.price && (<><s>{money(normal)}</s><span className="off">You save {money(normal - pack.price)}</span></>)}
            </div>
            <ComboAddButton ids={ids} disabled={left !== 0} label={left === 0 ? `Add ${pack.short} to cart` : `Choose ${left} more soap${left > 1 ? "s" : ""}`} className="btn btn--gold" />
          </div>
        </div>

        <div className="fixed-combos">
          {FIXED_COMBOS.map((c) => {
            const items = c.items.map((id) => byId[id]);
            const full = items.reduce((s, x) => s + x.price, 0);
            return (
              <Reveal key={c.id} className="fcombo">
                <div className="fcombo__img">
                  <Image src={c.image} alt={c.name} fill sizes="(max-width: 600px) 100vw, 260px" style={{ objectFit: "cover" }} />
                </div>
                <div className="fcombo__body">
                  <span className="fcombo__tag">Combo offer</span>
                  <h3>{c.name}</h3>
                  <p>{c.desc}</p>
                  <div className="price price--big"><b>{money(c.price)}</b><s>{money(full)}</s><span className="off">Save {money(full - c.price)}</span></div>
                  <ComboAddButton ids={c.items} label="Add combo to cart" />
                </div>
              </Reveal>
            );
          })}
        </div>
        <p className="combos__note">Combo prices apply automatically when the products are in your cart. Hiranya Tejas is our premium luxury soap and is priced separately.</p>
      </div>
    </section>
  );
}
