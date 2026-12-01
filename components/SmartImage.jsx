import NextImage from "next/image";
import { blurFor } from "@/lib/blur";

/* next/image + an automatic blurred preview while the photo loads */
export default function SmartImage(props) {
  const src = typeof props.src === "string" ? props.src : "";
  const blur = src && !src.includes("/brand/") ? blurFor(src) : undefined;
  return <NextImage {...(blur ? { placeholder: "blur", blurDataURL: blur } : {})} {...props} />;
}
