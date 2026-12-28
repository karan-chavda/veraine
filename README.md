# VÉRAINE　/　La Riviera

[Storefront](https://veraine-xi.vercel.app/)　·　[Lookbook Studio](https://veraine-xi.vercel.app/#studio)　·　[Customer account](https://veraine-xi.vercel.app/#account)　·　[Admin sandbox](https://veraine-xi.vercel.app/#admin)

![The La Riviera campaign with the Alba silk dress](public/images/riviera.webp)

**React 19 · Node.js 24 · REST · Vercel Functions · Private Blob storage · SQLite**

A [24-piece fashion collection](https://veraine-xi.vercel.app/#collection) with a styling tool. Start from a campaign photograph, combine up to four pieces into a look and add the whole outfit to a shopping bag in one action. The fictional label uses AI-generated imagery and INR pricing. All checkouts are simulations.

## Try the project

1. Open **Shop the look** on the first campaign. Use **Customise look** to open the outfit in the studio.
2. Change a size and tap a photograph to move it onto the cover. Name the look, save it, reload the studio and open **My looks**. Edit or delete it to exercise the full CRUD flow.
3. Try the **admin sandbox** without signing in. Edit a product’s stock or price and change a sample order’s status. Reset restores the catalog copy.
4. For a cross-device test, create an account using a unique test password. Save a look while signed in, complete a demo checkout, then sign out and back in to check the order history. Guest looks are kept separate.

5. Open [Shop the look](https://veraine-xi.vercel.app/#shop-the-look) and select the raffia tote in the photograph. Switch to the second outfit and choose a loafer size in the studio.
6. Under **View all**, filter shoes to EU 40 with a ₹20,000 ceiling. Only the Sera slingbacks match the sample catalog.

## How it works

| Concern | Implementation |
| --- | --- |
| Campaigns and product photography | Responsive art direction, preloaded hero, image galleries, zoom and reduced motion preferences |
| Lookbook | A React collage with ordered product IDs and sizes. The server validates each item and derives the price from the catalog |
| Concurrent edits | Look versions and conditional document writes prevent a stale browser tab from silently overwriting newer changes |
| Identity | Passwords use salted scrypt. Session cookies contain an opaque random token, with only its digest retained in the account record |
| Orders | The server checks current prices, size options, per-line limits and aggregate stock across sizes. Signed-in demo orders appear in the account and operations panel |
| Administration | The sandbox uses sample data in React. Owner changes go through an authenticated API. Both paths share the same validation and state transitions |

### REST surface

| Route | Methods | Purpose |
| --- | --- | --- |
| [/api/products](https://veraine-xi.vercel.app/api/products?category=women&q=silk) | GET | Read and filter the catalog by `category`, `q`, `type`, `size`, `maxPrice` (INR) and `inStock=true` |
| `/api/looks` | GET, POST | List and create looks under the current guest or account |
| `/api/looks/:id` | GET, PATCH, DELETE | Read, replace a look’s name and pieces, or remove it |
| `/api/account` | GET, POST, PATCH, DELETE | Inspect the session, register, edit the profile or wishlist, and delete an account |
| `/api/session` | POST, DELETE | Sign in and revoke a session |
| `/api/checkout` | POST | Recalculate totals and optionally record a simulated order for a signed-in customer |
| `/api/admin` | GET, PATCH | Inspect operations or change price, stock and demo order status with an owner key |

### Run locally

Use Node.js 24 and npm. No cloud credentials are needed for local development.

```sh
npm ci
npm run dev
```

The dev and preview servers use the same handlers as the deployed functions. Local data stays in `~/.veraine-local.sqlite` outside the project. The automated tests use isolated in-memory SQLite databases.

```sh
npm test
npm run build
npm run preview
```

### Reproduce an edit conflict

Open the same saved look in two tabs. Save a new name in the first, then try changing a size from the second. The API compares the quoted version in `If-Match` with the current record. HTTP 409 tells the second editor to reload. A conditional storage write also handles simultaneous changes between a read and a write.

### Deployment and scope

Deploy the project root to Vercel as a Vite application, connect a private Blob store and configure a random server-only `VERAINE_ADMIN_KEY` environment variable. Leave it unset to disable owner access. Never put it in a `VITE_` variable. For local owner testing, export a separate disposable key in the shell before starting Vite.

This is a portfolio application. A bag stays on the current device. Guest looks require the original browser cookie. Accounts support up to 12 looks, with the store retaining the latest 100 demo orders overall. Demo purchases do not reserve inventory, collect payment or trigger shipping. Email verification, account recovery and distributed rate limiting are outside the current implementation. The document store is designed for light demo traffic.
