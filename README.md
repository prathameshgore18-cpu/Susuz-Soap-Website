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
4. In *Settings → Environment Variables* add `NEXT_PUBLIC_SITE_URL` = your live address (e.g. `https://www.sasuz.in`) so WhatsApp/Instagram link previews show the right image.

## Where to change things

| What | File |
|---|---|
| WhatsApp number | `lib/data.js` → `SITE` |
| Product names, prices, photos, combo offers, combo banners | **Admin panel** (`/admin`) — or `data/catalog.json` |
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

## Admin panel

Open **yourwebsite/admin** (for example `https://www.sasuz.in/admin`). There is no link to it on the website.

**Who can log in:** sasuz1998@gmail.com and pranjalkale018@gmail.com, with the admin password.

**What you can do:** change prices, edit any product, add/hide/delete products, upload product photos
(they are compressed automatically), edit combo offers and the flashing combo banners.
Press **Save & publish** — the live website updates in about 1–2 minutes.

### One-time setup on Vercel (needed for the live admin panel)

1. **Create a GitHub token** (lets the admin panel save changes):
   GitHub → Settings → Developer settings → Personal access tokens → **Fine-grained tokens** → Generate new token.
   - Repository access: *Only select repositories* → `Susuz-Soap-Website`
   - Permissions → Repository permissions → **Contents: Read and write**
   - Expiration: choose the longest option and set a reminder to renew it.
2. In **Vercel → your project → Settings → Environment Variables**, add (for Production):
   - `GITHUB_TOKEN` = the token from step 1
   - `ADMIN_SECRET` = any long random text (optional, keeps logins secure)
3. Vercel → Deployments → ⋯ on the latest → **Redeploy**.

**Password:** the admin password is already built in. The code holds only a one-way scrambled
version (a hash) of it, never the password itself, so it is safe in the public GitHub repo.
To change it later, either:
- add `ADMIN_PASSWORD` = new password in Vercel's Environment Variables and redeploy (this overrides the built-in one), or
- run `node scripts/hash-password.mjs "new-password"` and paste the result over `PASSWORD_HASH` in `lib/admin/auth.js`.

### On your computer
`start-website.bat` → open http://localhost:3000/admin. Changes are saved straight into the project files;
run `push-to-github.bat` to publish them. Changes made in the online admin panel are pulled in automatically
before every push, so they are never overwritten.

_Admin saving uses the `GITHUB_TOKEN` setting in Vercel. After adding or changing it, a new deployment is needed (push or Redeploy)._
_Setup check: the red box in the admin panel shows whether the live site can see GITHUB_TOKEN._
