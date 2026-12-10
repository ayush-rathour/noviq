# Orders and the Orders Dashboard

The storefront **only sells**. It never holds paid files. Everything after the
buyer pays happens in the separate Orders Dashboard, which holds every file
that is ready to buy.

```
Buyer ──pays UPI──> Storefront ──order──> Orders Dashboard ──files by email──> Buyer
                         │                              (confirm payment,
                         └── email backup (Web3Forms)    send ready files)
```

## What the storefront sends

Set `SITE.dashboardUrl` in `assets/js/config.js`. On checkout the site
POSTs JSON to that URL (and also sends the Web3Forms email as a backup; an
order counts as received if either one works):

```json
{
  "ref": "NVQ-ABC123",
  "email": "buyer@example.com",
  "upi_txn_id": "412345678901",
  "amount_inr": 199,
  "currency": "INR",
  "items": [{ "id": "frontend-interview-pack", "title": "Frontend Interview Pack", "price_inr": 199 }],
  "created_at": "2026-12-10T10:00:00.000Z",
  "source": "noviq-storefront"
}
```

## The one rule that keeps both sides in sync

`items[].id` is the product `id` in `data/products.json`. The dashboard
should use the same id as the key for each ready-to-send file. A bundle's id
expands to its `bundle_of` list in `products.json`.

- New product: add it to `products.json` **and** upload its file in the
  dashboard under the same id.
- Never rename an `id` once it has been sold.

## Server-side note

The dashboard must allow cross-origin POSTs from the store's domain (CORS),
and should treat every order as unconfirmed until you have checked the UPI
transaction ID in your bank.
