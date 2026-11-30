# SASUZ — Ayurvedic Care website (Next.js)

Luxury Ayurvedic soaps, hair care and gift hampers by Dr. Pranjal.
Orders go straight to WhatsApp (+91 88308 67959).

## Run it on your computer

**Easiest:** double-click `start-website.bat`. It checks Node.js, installs packages the first time,
starts the site and opens http://localhost:3000. Keep its window open while you use the site.

**Manual way:**

1. Install **Node.js 20 or newer** from https://nodejs.org (LTS version).
2. Open a terminal in this folder (`sasuz-nextjs`) and run:

   ```bash
   npm install
   npm run dev
   ```

3. Open http://localhost:3000 in your browser.

To make the production build: `npm run build` then `npm start`.

## Put it online (free)

Easiest: **Vercel** (made by the Next.js team).
1. Push this folder to a GitHub repository.
2. Go to https://vercel.com → *Add New Project* → import the repository → *Deploy*.
3. Add your own domain (e.g. sasuz.in) under *Settings → Domains*.
4. In *Settings → Environment Variables* add `NEXT_PUBLIC_SITE_URL` = your live address (e.g. `https://sasuz.in`) so WhatsApp/Instagram link previews show the right image.

## Where to change things

| What | File |
|---|---|
| WhatsApp number | `lib/data.js` → `SITE` |
| Combo offers (2/3/5 luxury soaps, Hair Care Duo, Face Care Combo) | `lib/data.js` → `LUX_PACKS`, `FIXED_COMBOS` |
| Product names, prices, ingredients, benefits, photos | `lib/data.js` → `PRODUCTS` |
| Customer reviews | `lib/data.js` → `REVIEWS` (screenshots in `public/images/reviews/`) |
| FAQ answers | `lib/data.js` → `FAQ` |
| Colours & styles | `app/globals.css` |
| Page sections order | `app/page.jsx` |

### Adding a product photo
Put the image in `public/images/products/` (square photos look best) and add its path
to the product's `images` list, e.g. `images: ["/images/products/ubtan-soap.webp"]`.
Products without a photo (Ubtan Soap, Lychee Lip Balm, Festive Hamper) show a styled Sasuz pack until you add one.

## How ordering works
1. Customer adds products to the cart (cart is remembered on their phone).
2. Taps **Checkout on WhatsApp**, fills name, mobile, address and pincode.
3. WhatsApp opens with the full order (items, combo offers, total, address, packaging preference and an order ID) addressed to +91 88308 67959 — they just press Send.

The **Build your own hamper** section sends custom hamper requests to WhatsApp the same way.

## Update GitHub
Double-click `push-to-github.bat` to upload the latest code to
https://github.com/prathameshgore18-cpu/Susuz-Soap-Website
