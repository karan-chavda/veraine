# VÉRAINE

[Visit the live storefront](https://veraine-xi.vercel.app/) · [Explore the catalog API](https://veraine-xi.vercel.app/api/products)

**Autumn / Winter 2026** · A fashion storefront built with React, Vite and Node.js on Vercel.

![VÉRAINE campaign featuring the Siena trench](public/images/autumn.webp)

Explore the eight-piece collection through three campaigns. Open **Shop the look** on the first photograph to find the trench, shades and earrings together. Select a size, save a piece to the wishlist or take a bag through a simulated checkout.

The label, catalog and INR prices are fictional. Campaign and product imagery was AI-generated. No payment, order storage, live inventory or shipping is connected.

## Run locally

Use Node.js 22.12+ or 24 and npm.

```sh
npm ci
npm run dev
```

Vite mounts the same handlers as Vercel Functions in development and preview. No environment variables are needed. Run `npm test` for API and catalog checks, then `npm run build` and `npm run preview` to test the production bundle.

## REST API

| Method | Path | Behaviour |
| --- | --- | --- |
| GET | `/api/products` | Returns products and currency. Optional filters include `?category=women&q=leather`. |
| POST | `/api/checkout` | Validates product IDs, sizes and quantities, then calculates a demo total from server prices. |

Example JSON body for checkout

```json
{"items":[{"id":1,"size":"M","quantity":1},{"id":8,"size":"One size","quantity":1}]}
```

The response is `{"total":63000,"currency":"INR","demo":true}`. Invalid lines return HTTP 422. Each product and size combination can appear once with a quantity from 1 to 9.

## Project structure

- `src/main.jsx` contains the campaign carousel, filters, search, dialogs and shopping flow.
- `src/style.css` handles the responsive grid, type, image crops and reduced motion.
- `server/catalog.js` holds the sample inventory and quote logic. Prices are in whole rupees.
- `api/` contains the HTTP handlers. The bag and wishlist stay in browser storage.
- `public/images/` contains the optimized WebP photographs.

Deploy the repository root as a Vite project on Vercel. Before accepting real orders, replace the sample catalog, connect persistent inventory and order storage, integrate a payment provider with verified payment events, and configure fulfillment.
