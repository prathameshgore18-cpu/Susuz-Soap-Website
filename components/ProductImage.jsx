import Image from "./SmartImage";
import { CAT_LABEL } from "@/lib/data";

/* Shows the product photo; if a product has no photo yet, shows a styled Sasuz pack. */
export default function ProductImage({ product, src, sizes = "(max-width: 600px) 50vw, 300px", priority = false, className = "", compact = false }) {
  const image = src ?? product.images?.[0];
  return (
    <div className={`pv theme-${product.theme} ${className}`}>
      {image ? (
        <Image src={image} alt={`${product.name} — Sasuz`} fill sizes={sizes} priority={priority} style={{ objectFit: "cover" }} />
      ) : (
        <div className={`pack ${compact ? "pack--compact" : ""}`} aria-hidden="true">
          <span className="pack__mono">S</span>
          <span className="pack__brand">SASUZ</span>
          <span className="pack__name">{product.name}</span>
          {!compact && <span className="pack__local">{product.local}</span>}
          {!compact && <span className="pack__band">{CAT_LABEL[product.category]}</span>}
          {!compact && <span className="pack__note">{product.size}</span>}
        </div>
      )}
    </div>
  );
}
