# SBOY Fashion Store — Client

React 19 + Vite storefront restyled around the supplied SBOY reference: purple/white identity, translucent glass surfaces, responsive navigation, fashion hero, category cards, product cards, sale banner, service highlights and dark footer.

## Setup
1. Install Node.js 20+.
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. Set `VITE_API_URL` to the server origin only (for example `http://localhost:5000`, without `/api`).
5. Run `npm run dev` (Vite uses port 3001).

The client calls the existing server routes under `/api`, including `/api/products`. Existing cart, checkout, admin and order workflows are retained. Do not put server secrets in the client environment.

## Visual assets
The logo has been recreated as `public/sboy-logo.svg` based on the provided reference. The hero uses a fashion editorial image hosted by Unsplash; replace it with the client's licensed campaign image for an exact photographic match.


## Backend connection (important)

The storefront reads real products from `GET {VITE_API_URL}/api/products`.
The API response must contain `success: true`, `products: []`, and optional
`pagination` metadata (the supplied Express backend already uses this contract).

### Local development
Create `.env` from `.env.example`, or leave `VITE_API_URL` empty to use
`http://localhost:5000` automatically while running Vite in development.

### Production deployment
Set the frontend hosting environment variable `VITE_API_URL` to the deployed
backend origin (for example `https://your-backend.onrender.com`; do not append
`/api`). Rebuild/redeploy the frontend after changing this variable because
Vite embeds `VITE_*` values at build time.

On the backend, set `CLIENT_URL` to the exact deployed frontend origin so the
existing CORS policy permits browser requests. The public products endpoint
is `GET /api/products`; it returns up to 100 products per page. The storefront
now follows the pagination metadata to load subsequent pages and does not
replace backend products with local demo data.

If the storefront reports a connection error, check the browser Network tab
for `GET <backend>/api/products`, the response status, and the backend CORS
configuration. If the request succeeds but products are absent, verify that
the products are not soft-deleted and that their publication/active flags
allow them to appear in the storefront.
