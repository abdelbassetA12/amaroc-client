# SBOY storefront repair notes

This package preserves the existing React + Vite application and its API-driven product architecture.

## Main changes
- Repaired literal `\\n` text accidentally embedded in `src/main.jsx` and `src/context/CartContext.jsx`.
- Fixed hook ordering in the catalog, category, search, new-arrival, offers and product-details pages so loading/error states no longer change hook order.
- Normalized product API response handling and added the missing `productsService` module used by the legacy product source.
- Standardized category navigation around `/products?category=<slug>` and made the catalog accept either category slug or category name.
- Corrected product stock handling so products with in-stock variants are not incorrectly marked sold out just because the parent inventory field is stale.
- Added a persistent wishlist using localStorage, a wishlist page, and working wishlist actions on product cards and product details.
- Connected the navbar search, wishlist and account actions to actual routes; added an account sign-in/register screen using the existing AuthContext.
- Reworked the home page section order and added the brand-story and newsletter sections to better match the supplied visual reference.
- Fixed the promotional banner's broken 500% width, updated the sale CTA, and aligned the store benefits to five items.
- Improved responsive styling for the product grid, account, wishlist, brand-story and newsletter sections.

## Run locally
1. Install dependencies: `npm ci`
2. Configure `VITE_API_URL` in `.env` to point to the existing backend API.
3. Start the app: `npm run dev`
4. Production build: `npm run build`

The newsletter form currently stores the submitted address locally in the browser only. A real newsletter integration requires a backend endpoint or an email-marketing provider; none was present in the supplied project, so no external subscription service was fabricated.

## Validation note
The source files were reviewed and local import paths checked. A production build could not be completed in this environment because the dependency installation did not finish and the Vite package directory was incomplete. Run `npm ci` followed by `npm run build` in a normal Node.js environment to complete the build validation.
