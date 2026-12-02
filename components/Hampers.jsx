"use client";

import Image from "./SmartImage";
import { useMemo, useState } from "react";
import { PRODUCTS, byId } from "@/lib/data";
import { money, waLink } from "@/lib/utils";
import { Price, AddButton, Reveal, WaIcon } from "./ui";
import ProductImage from "./ProductImage";

const PICKABLE = PRODUCTS.filter((p) => ["premium", "luxury", "soap", "hair", "skin"].includes(p.category));
const OCCASIONS = ["Diwali / Padwa", "Wedding / Haldi", "Baby shower", "Birthday", "Bhaubeej / Raksha Bandhan", "Corporate gifting", "Other"];

export default function Hampers() {
  const festive = byId["festive-hamper"] || PRODUCTS.find((p) => p.category === "hamper");
  const [picked, setPicked] = useState(() => Object.fromEntries(PICKABLE.slice(1, 3).map((p) => [p.id, 1])));
  const [boxes, setBoxes] = useState(1);
  const [occasion, setOccasion] = useState(OCCASIONS[0]);
  const [note, setNote] = useState("");

  const perBox = useMemo(() => Object.entries(picked).reduce((s, [id, q]) => s + byId[id].price * q, 0), [picked]);
  const itemsCount = Object.values(picked).reduce((a, b) => a + b, 0);
  const change = (id, d) =>
    setPicked((cur) => {
      const q = Math.max(0, Math.min(10, (cur[id] || 0) + d));
      const next = { ...cur };
      if (q) next[id] = q; else delete next[id];
      return next;
    });

  const message = [
    "SASUZ | CUSTOM HAMPER REQUEST",
    "Thank you for choosing SASUZ for your gifting!",
    "━━━━━━━━━━━━━━━━━━",
    "HAMPER DETAILS",
    `Occasion: ${occasion}`,
    `Number of hampers: ${boxes}`,
    "Each hamper contains:",
    ...Object.entries(picked).map(([id, q]) => `• ${byId[id].name} × ${q}`),
    `Products per hamper: ${money(perBox)}`,
    `Estimated total: ${money(perBox * boxes)} + Packing & Shipping`,
    ...(note.trim() ? [`Gift message: ${note.trim()}`] : []),
    "━━━━━━━━━━━━━━━━━━",
    "Name:",
    "Delivery date & pincode:",
  ].join("\n");

  return (
    <section className="section hampers" id="hampers">
      <div className="hampers__pattern" aria-hidden="true" />
      <div className="container">
        <Reveal className="section-head section-head--light">
          <p className="eyebrow">Gift Hampers</p>
          <h2>Gifts that carry a blessing</h2>
          <p>Hand-packed boxes for Diwali, Padwa, weddings, haldi and corporate gifting — curated by hand and gift-wrapped.</p>
        </Reveal>

        <div className="hampers__top">
          {festive && <Reveal className="hamper">
            <ProductImage product={festive} />
            <div className="hamper__body">
              <span className="hamper__badge">{festive.badge}</span>
              <h3>{festive.name}</h3>
              <p className="hamper__tag">{festive.tagline}</p>
              <p className="hamper__inside"><b>Inside:</b> {festive.short}</p>
              <div className="hamper__foot"><Price p={festive} /><AddButton id={festive.id} /></div>
            </div>
          </Reveal>}

          <Reveal className="milestone" delay={100}>
            <div className="milestone__img">
              <Image src="/images/gallery/international-hamper.webp" alt="Sasuz hamper packed for California, USA" fill sizes="(max-width: 900px) 100vw, 360px" style={{ objectFit: "cover" }} />
            </div>
            <div className="milestone__txt">
              <span>✈️ Milestone</span>
              <h3>Our first international hamper reached California, USA</h3>
              <p>Delivered before time and in a really good manner. Gifting someone abroad? Message us.</p>
            </div>
          </Reveal>
        </div>

        <Reveal className="builder">
          <div className="builder__head">
            <h3>Build your own hamper</h3>
            <p>Pick the products, choose the occasion — we&apos;ll pack it beautifully and confirm on WhatsApp.</p>
          </div>
          <div className="builder__grid">
            <div className="builder__list">
              {PICKABLE.map((p) => {
                const q = picked[p.id] || 0;
                return (
                  <div key={p.id} className={`bitem ${q ? "is-on" : ""}`}>
                    <ProductImage product={p} sizes="56px" compact className="bitem__img" />
                    <div className="bitem__txt"><b>{p.name}</b><small>{money(p.price)}</small></div>
                    <div className="qty qty--sm">
                      <button type="button" aria-label={`Remove one ${p.name}`} onClick={() => change(p.id, -1)}>−</button>
                      <span>{q}</span>
                      <button type="button" aria-label={`Add one ${p.name}`} onClick={() => change(p.id, 1)}>+</button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="builder__summary">
              <label className="field">
                <span>Occasion</span>
                <select value={occasion} onChange={(e) => setOccasion(e.target.value)}>
                  {OCCASIONS.map((o) => <option key={o}>{o}</option>)}
                </select>
              </label>
              <label className="field">
                <span>Number of hampers</span>
                <div className="qty">
                  <button type="button" aria-label="Fewer hampers" onClick={() => setBoxes(Math.max(1, boxes - 1))}>−</button>
                  <span>{boxes}</span>
                  <button type="button" aria-label="More hampers" onClick={() => setBoxes(Math.min(500, boxes + 1))}>+</button>
                </div>
              </label>
              <label className="field">
                <span>Gift message (optional)</span>
                <textarea rows={2} maxLength={200} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Happy Diwali from the Sharma family!" />
              </label>
              <div className="builder__total">
                <div><small>{itemsCount} item{itemsCount === 1 ? "" : "s"} per hamper</small><b>{money(perBox)}</b></div>
                {boxes > 1 && <div><small>× {boxes} hampers</small><b>{money(perBox * boxes)}</b></div>}
              </div>
              <a
                className={`btn btn--wa btn--block ${itemsCount ? "" : "is-disabled"}`}
                href={itemsCount ? waLink(message) : undefined}
                data-order-value={itemsCount ? perBox * boxes : undefined}
                data-order-items={itemsCount * boxes}
                data-order-via="hamper"
                target="_blank"
                rel="noopener noreferrer"
                aria-disabled={!itemsCount}
              >
                <WaIcon /> Send hamper request
              </a>
              <small className="builder__note">Packing & delivery charges are confirmed on WhatsApp.</small>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
