"use client";

import { useState } from "react";
import { useCart } from "./CartProvider";

/* Adds several products at once (a combo); the cart applies the combo price automatically */
export default function ComboAddButton({ ids, label = "Add combo", className = "btn btn--maroon", disabled = false, onDone }) {
  const { add, toast, setOpen } = useCart();
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className={`${className} ${done ? "is-added" : ""}`}
      disabled={disabled}
      onClick={() => {
        ids.forEach((id) => add(id, 1, { silent: true }));
        toast("Combo added — offer price applied 🎉");
        setDone(true);
        setTimeout(() => setDone(false), 1400);
        onDone?.();
        setOpen(true);
      }}
    >
      {done ? "Added ✓" : label}
    </button>
  );
}
