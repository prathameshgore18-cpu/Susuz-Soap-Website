import { Cormorant_Garamond, Jost, Tiro_Devanagari_Marathi } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";
import Analytics from "@/components/Analytics";
import { SITE } from "@/lib/data";

const serif = Cormorant_Garamond({ subsets: ["latin"], weight: ["500", "600", "700"], style: ["normal", "italic"], variable: "--font-serif", display: "swap" });
const sans = Jost({ subsets: ["latin"], weight: ["300", "400", "500", "600"], variable: "--font-sans", display: "swap" });
const deva = Tiro_Devanagari_Marathi({ subsets: ["devanagari"], weight: "400", variable: "--font-deva", display: "swap", preload: false });

const TITLE = "SASUZ – Handmade Ayurvedic Soaps & Hair Care by Dr. Pranjal";
const DESCRIPTION =
  "Handmade Ayurvedic soaps by Dr. Pranjal: Kesar Chandan, Swarna Bhasma, neem & more. Anti hair fall oil, gift hampers and combo offers. Order on WhatsApp.";

export const metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: TITLE, template: "%s | SASUZ" },
  description: DESCRIPTION,
  applicationName: "SASUZ",
  keywords: [
    "Ayurvedic soap", "handmade soap", "herbal soap India", "Kesar Chandan soap", "Swarna Bhasma soap", "gold soap",
    "anti acne soap", "neem soap", "D-tan soap", "even tone soap", "anti hair fall oil", "Ayurvedic shampoo",
    "Diwali gift hamper", "wedding gift hamper", "Sasuz", "Dr. Pranjal", "Ayurvedic soap Pune", "Maharashtra",
  ],
  authors: [{ name: "Dr. Pranjal" }],
  creator: "SASUZ",
  publisher: "SASUZ",
  category: "Beauty & Personal Care",
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  formatDetection: { telephone: true, email: false, address: false },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "SASUZ",
    locale: "en_IN",
    title: "SASUZ | Ayurvedic Care by Dr. Pranjal",
    description: "Luxury handmade Ayurvedic soaps, hair care and gift hampers. Combo offers. Order on WhatsApp.",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: "SASUZ — Two women. One support. Infinite strength." }],
  },
  twitter: {
    card: "summary_large_image",
    title: "SASUZ | Ayurvedic Care by Dr. Pranjal",
    description: "Luxury handmade Ayurvedic soaps, hair care and gift hampers. Order on WhatsApp.",
    images: ["/og-image.jpg"],
  },
  other: { "geo.region": "IN-MH", "geo.placename": "Maharashtra, India" },
  // Google Search Console: put the code in Vercel as NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION.trim() } }
    : {}),
};

export const viewport = {
  themeColor: "#4A1418",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en-IN" className={`${serif.variable} ${sans.variable} ${deva.variable}`}>
      <body>
        <CartProvider>{children}</CartProvider>
        <Analytics />
      </body>
    </html>
  );
}
