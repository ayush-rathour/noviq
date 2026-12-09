# NOVIQ: Word & text packs and developer posters

**The repository root is the website.** Cloudflare Pages serves it directly (build command: none, output directory: `/`).

```
NOVIQ/
├── index.html, explore.html, ...   <- the website pages
├── css/  js/  data/  assets/       <- site files
├── .gitignore                      <- keeps paid product files out of git
└── README.md                       <- this file
```

Paid product files are **not** stored in this project. They live in the
separate, private `NOVIQ-Deliverables/` folder (`ready-to-send/` has one zip
per product, `products/` has the same files unzipped). Never copy them into
this repository or commit them.

## Catalogue (`data/products.json`, 14 items)

| Category | Items | Price |
|---|---|---|
| Study | Frontend Interview Pack | ₹199 |
| Study | CS Core Notes Pack | ₹249 |
| Templates | Developer README & Docs Templates | ₹99 |
| Templates | Freelance Developer Client Kit | ₹149 |
| Content | LinkedIn Posts Pack for Developers | ₹149 |
| Content | Tech Creator Script Pack | ₹199 |
| Posters | Git Commands, CSS Flexbox & Grid, HTTP Status Codes | ₹79 each |
| Bundles | Interview Prep ₹349, Creator Content ₹299, Dev Wall Set ₹179 | |
| Free | Free Reading Pack, Free README Template | ₹0 |

All paid products are finished; their delivery zips are in
`NOVIQ-Deliverables/ready-to-send/` (see `HOW-TO-DELIVER.txt` there).

## Order process (unchanged)

1. Buyer clicks Buy now (or checks out the cart) and sees the UPI QR.
2. Buyer pays, then enters email + the 12-digit UPI transaction ID.
3. Web3Forms emails you the order with a reference like `NVQ-XXXXXX`.
4. You confirm the payment in your bank, then email the files.

Your UPI ID and Web3Forms key in `js/main.js` were not changed.

## Adding or editing a product

Edit `data/products.json`. Each product has: `id`, `title`, `slug`,
`category` (study / content / templates / posters / bundle), `price_inr`,
`description`, `level`, `format` (e.g. `["Word","TXT"]`), `audience`,
`includes[]`, `good_to_know`, `licence`, and optionally `featured`, `badge`,
`files`, `sample` (a short text excerpt shown on the page), `sizes` (posters),
`cover` images, and `bundle_of` (list of product ids, for bundles; the saving
is calculated automatically). Free items use `"price_inr": 0` and a `file`
path inside `assets/free/`. **Never put paid files inside the repo.**

## Other changes carried over from v2
- New categories, copy, FAQ, refund policy (8 Dec 2026), meta tags, chatbot.
- Product pages show a sample excerpt, licence, "Good to know" and poster sizes.
- Removed dead code: unused Razorpay stub, duplicate search/filter/blog scripts,
  unreferenced `components.css`, stray `.lnk` file.
- Cart storage key is `noviq_cart_v2`.

## Cleanup (9 Dec 2026)
- Removed unused files: the three retired free PDFs, `noviq-blog-notes-sample.zip`,
  `data/categories.json`, `favicon-16.png`, `favicon-32.png`, `noviq-mark.svg`.
- Removed `private-product-files/` (superseded by `NOVIQ-Deliverables/`) and
  `PRODUCT-OUTLINES.md` (all products are now made).

## Still to do (not included)
- Product cover images (`cover`, `cover_alt`, `cover_w`, `cover_h`).
- An `og:image` (1200×630) for social previews.
- Automated delivery (e.g. Razorpay Payment Links) when orders become regular.
- Consider a business UPI account instead of a personal handle.

## Run locally
In this folder run `python3 -m http.server 8000` and open http://localhost:8000
(the catalogue loads with fetch, so opening the HTML files directly won't work).
