"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { track, trackView } from "@/lib/analytics";

/* Counts page views and WhatsApp clicks. Lives in the site layout (not used on /admin). */
export default function Analytics() {
  const path = usePathname();

  useEffect(() => {
    if (path?.startsWith("/admin")) return;
    trackView();
  }, [path]);

  useEffect(() => {
    const onClick = (e) => {
      const a = e.target.closest?.('a[href^="https://wa.me/"]');
      if (!a) return;
      const value = Number(a.dataset.orderValue);
      if (value > 0) track("order", { val: value, n: Number(a.dataset.orderItems) || 1, via: a.dataset.orderVia || "buy-now" });
      else track("chat");
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}
