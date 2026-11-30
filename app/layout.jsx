import { Cormorant_Garamond, Jost, Tiro_Devanagari_Marathi } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";

const serif = Cormorant_Garamond({ subsets: ["latin"], weight: ["500", "600", "700"], style: ["normal", "italic"], variable: "--font-serif", display: "swap" });
const sans = Jost({ subsets: ["latin"], weight: ["300", "400", "500", "600"], variable: "--font-sans", display: "swap" });
const deva = Tiro_Devanagari_Marathi({ subsets: ["devanagari"], weight: "400", variable: "--font-deva", display: "swap" });

export const metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ||
      (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")
  ),
  title: "SASUZ | Luxury Ayurvedic Soaps, Hair Care & Gift Hampers by Dr. Pranjal",
  description:
    "Handmade Ayurvedic soaps, hair care and festive hampers by Dr. Pranjal. Shop Hiranya Tejas (Swarna Bhasma), Rupa Veda (Kesar & Chandan), Sama Prabha (Even Toner) and Veda Clear (Anti-Acne). Order on WhatsApp.",
  keywords: ["Ayurvedic soap", "handmade soap", "Kesar Chandan soap", "Swarna Bhasma soap", "anti acne soap", "Sasuz", "Dr. Pranjal"],
  openGraph: {
    title: "SASUZ | Ayurvedic Care by Dr. Pranjal",
    description: "Luxury handmade Ayurvedic soaps, hair care and gift hampers. Order on WhatsApp.",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "SASUZ — Two women. One support. Infinite strength." }],
    type: "website",
    siteName: "SASUZ",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "SASUZ | Ayurvedic Care by Dr. Pranjal",
    description: "Luxury handmade Ayurvedic soaps, hair care and gift hampers. Order on WhatsApp.",
    images: ["/og-image.jpg"],
  },
};

export const viewport = {
  themeColor: "#4A1418",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable} ${deva.variable}`}>
      <body>
        <CartProvider>{children}</CartProvider>
      </body>
    </html>
  );
}
