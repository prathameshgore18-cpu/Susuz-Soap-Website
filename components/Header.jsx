"use client";

import Image from "./SmartImage";
import { useEffect, useState } from "react";
import { useCart } from "./CartProvider";
import { SITE, LUX_PACKS } from "@/lib/data";

const packMsg = LUX_PACKS.filter((p) => p.n < 5).map((p) => `Any ${p.n} luxury soaps ₹${p.price}`).join(" · ");
const family = LUX_PACKS.find((p) => p.n >= 5);
const MESSAGES = [
  "Handmade in small batches by Dr. Pranjal",
  ...(packMsg ? [packMsg] : []),
  ...(family ? [`Family Pack — any ${family.n} luxury soaps for just ₹${family.price}`] : []),
  "Custom hampers for weddings, festivals & corporate gifting",
];

const LINKS = [
  ["#luxury", "Luxury Soaps"],
  ["#combos", "Combo Offers"],
  ["#finder", "Skin Finder"],
  ["#shop", "Shop All"],
  ["#hampers", "Hampers"],
  ["#story", "Our Story"],
];

export default function Header() {
  const { totals, setOpen, bump } = useCart();
  const [msg, setMsg] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const [pop, setPop] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setMsg((m) => (m + 1) % MESSAGES.length), 3800);
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { clearInterval(t); window.removeEventListener("scroll", onScroll); };
  }, []);

  useEffect(() => {
    if (!bump) return;
    setPop(true);
    const t = setTimeout(() => setPop(false), 350);
    return () => clearTimeout(t);
  }, [bump]);

  useEffect(() => {
    document.body.style.overflow = menu ? "hidden" : "";
  }, [menu]);

  return (
    <>
      <div className="announce" aria-live="polite">
        <span key={msg} className="announce__msg">{MESSAGES[msg]}</span>
      </div>

      <header className={`header ${scrolled ? "is-scrolled" : ""} ${menu ? "menu-open" : ""}`}>
        <div className="container header__inner">
          <button className="icon-btn menu-toggle" aria-label={menu ? "Close menu" : "Open menu"} aria-expanded={menu} onClick={() => setMenu(!menu)}>
            <span /><span /><span />
          </button>

          <a href="#top" className="logo" aria-label="SASUZ home" onClick={() => setMenu(false)}>
            <Image src="/images/brand/logo-mark.webp" alt="" width={40} height={57} priority className="logo__mark" />
            <span className="logo__text">SASUZ<small>Ayurvedic Care</small></span>
          </a>

          <nav className={`nav ${menu ? "is-open" : ""}`} aria-label="Main">
            {LINKS.map(([href, label]) => (
              <a key={href} href={href} onClick={() => setMenu(false)}>{label}</a>
            ))}
            <a className="nav__wa" href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noopener noreferrer">WhatsApp us · {SITE.phoneDisplay}</a>
          </nav>

          <button className="icon-btn cart-btn" aria-label={`Open cart, ${totals.count} items`} onClick={() => setOpen(true)}>
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <path d="M5 7h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 7Z" />
              <path d="M9 9V6a3 3 0 0 1 6 0v3" />
            </svg>
            <span className={`cart-count ${pop ? "bump" : ""}`}>{totals.count}</span>
          </button>
        </div>
      </header>
      {menu && <div className="nav-backdrop" onClick={() => setMenu(false)} />}
    </>
  );
}
