"use client";

import Image from "./SmartImage";
import { useEffect, useRef, useState } from "react";
import { byId, COMBO_SOAPS, LUX_PACKS, FIXED_COMBOS, COMBO_BANNERS } from "@/lib/data";
import { money } from "@/lib/utils";
import { Reveal } from "./ui";
import ProductImage from "./ProductImage";
import ComboAddButton from "./ComboAddButton";

const soaps = COMBO_SOAPS.map((id) => byId[id]);
const maxSingle = Math.max(0, ...soaps.map((s) => s.price));
const prefill = (n) => {
  const base = Object.fromEntries(COMBO_SOAPS.map((id) => [id, 0]));
  for (let i = 0; i < n && COMBO_SOAPS.length; i++) base[COMBO_SOAPS[i % COMBO_SOAPS.length]]++;
  return base;
};

/* Auto-rotating combo offer posters with a gold "flash" sweep */
function ComboBanners() {
  const rowRef = useRef(null);
  const [i, setI] = useState(0);
  const touched = useRef(false);

  // phones: banners are a swipeable row — keep the dots in sync and gently auto-advance
  useEffect(() => {
    const row = rowRef.current;
    if (!row || COMBO_BANNERS.length < 2) return;
    const onScroll = () => {
      const w = row.firstElementChild?.getBoundingClientRect().width || 1;
      setI(Math.round(row.scrollLeft / w));
    };
    const stop = () => { touched.current = true; };
    row.addEventListener("scroll", onScroll, { passive: true });
    row.addEventListener("pointerdown", stop);
    row.addEventListener("touchstart", stop, { passive: true });
    const t = setInterval(() => {
      if (touched.current || row.scrollWidth <= row.clientWidth + 4) return; // desktop shows all banners
      const w = row.firstElementChild.getBoundingClientRect().width;
      const next = (Math.round(row.scrollLeft / w) + 1) % COMBO_BANNERS.length;
      row.scrollTo({ left: next * w, behavior: "smooth" });
    }, 4500);
    return () => { row.removeEventListener("scroll", onScroll); row.removeEventListener("pointerdown", stop); row.removeEventListener("touchstart", stop); clearInterval(t); };
  }, []);

  if (!COMBO_BANNERS.length) return null;
  const go = (n) => {
    touched.current = true;
    const row = rowRef.current;
    const w = row?.firstElementChild?.getBoundingClientRect().width || 0;
    row?.scrollTo({ left: n * w, behavior: "smooth" });
  };
  return (
    <div className={`cbanner ${COMBO_BANNERS.length === 1 ? "cbanner--single" : ""}`}>
      <div className="cbanner__row" ref={rowRef}>
        {COMBO_BANNERS.map((src, n) => (
          <a key={src} href="#combo-picker" className="cbanner__card" aria-label={`Combo offer ${n + 1} – choose your soaps`}>
            <Image src={src} alt={`SASUZ combo offer ${n + 1}`} fill sizes="(max-width: 700px) 86vw, 540px" style={{ objectFit: "cover" }} priority={n === 0} />
            <span className="cbanner__flash" style={{ animationDelay: `${n * 1.6}s` }} aria-hidden="true" />
            {n === 0 && <span className="cbanner__tag">Limited offer</span>}
          </a>
        ))}
      </div>
      {COMBO_BANNERS.length > 1 && (
        <div className="cbanner__dots">
          {COMBO_BANNERS.map((src, n) => (
            <button key={src} aria-label={`Show offer ${n + 1}`} className={n === i ? "is-active" : ""} onClick={() => go(n)} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function Combos() {
  const startN = (LUX_PACKS.find((p) => p.n === 3) || LUX_PACKS[0])?.n || 0;
  const [packN, setPackN] = useState(startN);
  const pack = LUX_PACKS.find((p) => p.n === packN) || LUX_PACKS[0];
  const [pick, setPick] = useState(() => prefill(startN));

  const chosen = Object.values(pick).reduce((a, b) => a + b, 0);
  const left = pack ? pack.n - chosen : 0;
  const normal = Object.entries(pick).reduce((s, [id, q]) => s + byId[id].price * q, 0);

  const choosePack = (n) => {
    setPackN(n);
    setPick(prefill(n));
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

        <ComboBanners />

        {pack && soaps.length > 0 && (<>
        <div className="packs" role="tablist" aria-label="Luxury soap combos" id="combo-picker">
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

        </>)}

        <div className="fixed-combos">
          {FIXED_COMBOS.map((c) => {
            const items = c.items.map((id) => byId[id]);
            const full = items.reduce((s, x) => s + x.price, 0);
            return (
              <Reveal key={c.id} className="fcombo">
                <div className="fcombo__img">
                  <Image src={c.image || items[0]?.images?.[0] || "/og-image.jpg"} alt={c.name} fill sizes="(max-width: 600px) 100vw, 260px" style={{ objectFit: "cover" }} />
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
        <p className="combos__note">Combo prices apply automatically when the products are in your cart. Luxury soap combos include {soaps.map((s) => s.name).join(", ")}{byId["hiranya-tejas"] ? "; Hiranya Tejas is our premium luxury soap and is priced separately" : ""}.</p>
      </div>
    </section>
  );
}
