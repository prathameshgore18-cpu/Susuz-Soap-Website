"use client";

import { useEffect, useState } from "react";
import { useCart } from "./CartProvider";
import { SITE } from "@/lib/data";
import { money, waLink } from "@/lib/utils";
import { WaIcon } from "./ui";

export function Toast() {
  const { toastMsg, setOpen } = useCart();
  return (
    <div className={`toast ${toastMsg ? "show" : ""}`} role="status">
      {toastMsg && (<>{toastMsg} <button onClick={() => setOpen(true)}>View cart</button></>)}
    </div>
  );
}

export function MobileBar() {
  const { totals, setOpen } = useCart();
  return (
    <div className="mobile-bar">
      <a href={waLink("Hi Sasuz! 🌿")} target="_blank" rel="noopener noreferrer" aria-label="Chat on WhatsApp">
        <WaIcon /> Chat
      </a>
      <button onClick={() => setOpen(true)}>
        {totals.count ? <>View cart ({totals.count}) · <b>{money(totals.total)}</b></> : "Your cart is empty"}
      </button>
    </div>
  );
}

export function FloatingWhatsApp() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const on = () => setShow(window.scrollY > 500);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  return (
    <a className={`float-wa ${show ? "show" : ""}`} href={waLink("Hi Sasuz! 🌿 I have a question.")} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${SITE.phoneDisplay}`}>
      <WaIcon size={28} />
    </a>
  );
}
