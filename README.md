# NOVIQ: Word & text packs and developer posters

Static storefront. **The repository root is the website.** Orders are
fulfilled in a separate Orders Dashboard (see `docs/ORDERS.md`).

```
noviq/
├── *.html                   <- pages (index, explore, product, bundles, free-resources,
│                               blog, blog-note, about, contact, refund, 404)
├── site.webmanifest
├── data/
│   ├── products.json        <- the catalogue (14 items)
│   └── blog-notes.json
├── assets/
│   ├── css/                 style.css, responsive.css, chatbot.css
│   ├── js/
│   │   ├── config.js        <- UPI ID, dashboard URL, form key (edit here)
│   │   ├── main.js          <- header, footer, contact form, scroll effects
│   │   ├── products.js      <- catalogue, cards, product page
│   │   ├── cart.js          <- cart store, drawer, toast
│   │   ├── qr.js            <- UPI QR code generator
│   │   ├── orders.js        <- sends orders to the dashboard (+ email backup)
│   │   ├── checkout.js      <- checkout dialog (pay, confirm, done)
│   │   └── chatbot.js, blog.js, support.js
│   ├── icons/               favicons and app icons
│   └── free/                the two free downloads (the only files served)
├── docs/ORDERS.md           <- how the store and dashboard talk
├── .gitignore
└── README.md
```

Cloudflare Pages: build command **none**, output directory **`/`** (the root).

## Order flow

1. Buyer pays by UPI QR, then enters email + 12-digit transaction ID.
2. Storefront sends the order to the Orders Dashboard and, as backup, to
   your email (Web3Forms).
3. You confirm the payment in your bank; the dashboard sends the ready file.

Paid files are never in this repo. Product `id` in `data/products.json` is
the key the dashboard uses for each file.

## Adding or editing a product

Edit `data/products.json` (fields: `id`, `title`, `slug`, `category`
study / content / templates / posters / bundle, `price_inr`, `description`,
`level`, `format`, `audience`, `includes[]`, `good_to_know`, `licence`;
optional `featured`, `badge`, `sample`, `sizes`, `cover`, `bundle_of`). Free
items use `"price_inr": 0` and a `file` path in `assets/free/`. Then upload
the matching file to the dashboard under the same `id`.

## Run locally

In this folder run:

```
python3 -m http.server 8000
```

Open http://localhost:8000 (the catalogue loads with `fetch`, so opening the
HTML files directly won't work).

## Still to do
- Product cover images and a 1200×630 `og:image`.
- Set `SITE.dashboardUrl` in `assets/js/config.js` once the dashboard has its
  intake endpoint.
- Consider a business UPI account instead of a personal handle.
