# NOVIQ: Word & text packs and developer posters

This folder has two parts. **Only `site/` is deployed.**

```
NOVIQ/
├── site/                     <- the website (deploy this)
├── private-product-files/    <- paid files you email to buyers (NEVER deploy)
│   ├── readme-docs-templates/        29 files (Word + TXT), ready to sell today
│   └── readme-docs-templates.zip     the same pack, zipped for email
├── PRODUCT-OUTLINES.md       <- what to write/design for each pack still to make
└── README.md                 <- this file
```

## What changed in this version

- **Formats are now Word (.docx) and plain text (.txt)**, not Markdown. Posters
  stay PDF + PNG.
- **The three free reference sheets are removed** (HTML/CSS, JavaScript, Git
  PDFs): deleted from the catalogue and from `assets/free/`.
- **"Coming soon / Notify me" is gone.** Every product uses the normal order
  process again: Buy now or Add to cart, pay by UPI, enter the 12-digit
  transaction ID, and you email the files.
- **Free library (2 items):** NOVIQ Free Reading Pack (your 8 blog notes as 8 TXT +
  8 Word files) and a Free README Template (TXT + Word).

## Catalogue (`site/data/products.json`, 14 items)

| Category | Items | Price |
|---|---|---|
| Study | Frontend Interview Pack | ₹199 |
| Study | CS Core Notes Pack | ₹249 |
| Templates | Developer README & Docs Templates (**files included**) | ₹99 |
| Templates | Freelance Developer Client Kit | ₹149 |
| Content | LinkedIn Posts Pack for Developers | ₹149 |
| Content | Tech Creator Script Pack | ₹199 |
| Posters | Git Commands, CSS Flexbox & Grid, HTTP Status Codes | ₹79 each |
| Bundles | Interview Prep ₹349, Creator Content ₹299, Dev Wall Set ₹179 | |
| Free | Free Reading Pack, Free README Template | ₹0 |

## IMPORTANT: which files exist today

**Only the README & Docs Templates pack is actually made** (it is in
`private-product-files/`). The other paid products are listed and can be
ordered, but their files still need to be written or designed. Use
`PRODUCT-OUTLINES.md` as the brief for each one. If someone orders a pack that
isn't finished yet, either deliver it within a few days (say so in your email),
or hide the product until it's ready by deleting its entry from
`site/data/products.json` (and remove its id from any bundle's `bundle_of`).

## Order process (unchanged)

1. Buyer clicks Buy now (or checks out the cart) and sees the UPI QR.
2. Buyer pays, then enters email + the 12-digit UPI transaction ID.
3. Web3Forms emails you the order with a reference like `NVQ-XXXXXX`.
4. You confirm the payment in your bank, then email the files.

Your UPI ID and Web3Forms key in `site/js/main.js` were not changed.

## Adding or editing a product

Edit `site/data/products.json`. Each product has: `id`, `title`, `slug`,
`category` (study / content / templates / posters / bundle), `price_inr`,
`description`, `level`, `format` (e.g. `["Word","TXT"]`), `audience`,
`includes[]`, `good_to_know`, `licence`, and optionally `featured`, `badge`,
`files`, `sample` (a short text excerpt shown on the page), `sizes` (posters),
`cover` images, and `bundle_of` (list of product ids, for bundles; the saving
is calculated automatically). Free items use `"price_inr": 0` and a `file`
path inside `site/assets/free/`. **Never put paid files inside `site/`.**

## Other changes carried over from v2
- New categories, copy, FAQ, refund policy (8 Dec 2026), meta tags, chatbot.
- Product pages show a sample excerpt, licence, "Good to know" and poster sizes.
- Removed dead code: unused Razorpay stub, duplicate search/filter/blog scripts,
  unreferenced `components.css`, stray `.lnk` file.
- Cart storage key is `noviq_cart_v2`.

## Still to do (not included)
- Poster artwork and cover images (`cover`, `cover_alt`, `cover_w`, `cover_h`).
- An `og:image` (1200×630) for social previews.
- Automated delivery (e.g. Razorpay Payment Links) when orders become regular.
- Consider a business UPI account instead of a personal handle.

## Run locally
In `site/` run `python3 -m http.server 8000` and open http://localhost:8000
(the catalogue loads with fetch, so opening the HTML files directly won't work).
