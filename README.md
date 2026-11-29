
# Moment Borka Frontend

A responsive Next.js storefront and admin dashboard for the existing Moment Borka REST API.

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Set `NEXT_PUBLIC_API_URL` to the API root ending in `/api/v1`. Default points to the supplied Render deployment.

## Verified backend route map used

- `GET /health` (base `/api/v1/health`)
- Auth: `POST /auth/register`, `/auth/login`, `/auth/refresh`, `/auth/logout`, `GET /auth/me`, `POST /auth/logout-all`, `/auth/change-password`
- Public catalog: `GET /products`, `/products/slug/:slug`, `GET /categories`
- Admin catalog: `/admin/products`, `/admin/categories`
- Cart: `/cart`, `/cart/items`, `/cart/items/:itemId`
- Orders: `/orders`, `/orders/my-orders`, `/orders/:id`, `/admin/orders`, `/admin/orders/:id/status`
- Payments: `/payments/submit`, `/payments/my-payments`, `/admin/payments`, `/admin/payments/:id/verify|reject`
- Dashboard: `/admin/dashboard/stats`
- Wholesale: `/wholesale`, `/admin/wholesale`
- Settings: `/settings`, `/admin/settings`
- Image upload: `/admin/upload/single` and `/multiple`

## Important integration notes

- Access token is kept in memory. Refresh token remains in the backend-managed HttpOnly cookie; Axios uses `withCredentials` and retries one 401 after refresh.
- Browser cart supports guest browsing and persists bag contents in localStorage (never auth tokens). On checkout it synchronizes each selected line to the authenticated backend cart before creating the order. The backend recalculates final order totals; the cart's local display is only an estimate.
- For bKash/Nagad, the order is created first, then the user submits sender number and transaction ID to `/payments/submit`. The checkout reads `bkashNumber` / `nagadNumber` from public `/settings` when available; if not configured, it clearly asks the customer to contact the store instead of inventing a receiver number.
- The backend exposes admin customer-related stats but no customer list route, and the current route tree does not expose product/category pagination mutation APIs beyond those listed. Those are intentionally not faked.
- Product creation accepts image URLs; admin image upload endpoints are present, but the current create form leaves image URL input available for direct integration.
- Health endpoint responded successfully during preparation. A health response confirms process availability only, not database readiness or every endpoint's behavior.

## Animation

Framer Motion is used for reveal-on-scroll and lightweight hover/page transitions. `useReducedMotion` respects reduced-motion preferences. No heavy GSAP timelines are used; GSAP can be introduced for a specific hero sequence if needed.
