# ParkSync Architecture

The monorepo contains independently installable React/Vite and Express packages. The browser will call REST endpoints through Axios. MongoDB Atlas is accessed through Mongoose. Socket.IO will publish authorized availability events after the REST/database foundation.

Backend conventions: `/api/v1` prefix; JSON `{ success, data, error }` response shapes; validation before controllers; centralized safe errors; JWTs carrying user id and role; bcrypt password hashing; roles `driver`, `operator`, `administrator`.

Planned collections: `users`, `vehicles`, `facilities`, `parkingSlots`, `bookings`, `payments`, `reviews`, `auditLogs`, `occupancyRecords`. Facilities use GeoJSON `[longitude, latitude]` and a `2dsphere` index. Booking overlap prevention will use a transaction and slot-level lock strategy.

Phase 2 adds vehicle, facility, slot, booking, payment, review, occupancy, discovery, recommendation, quotation, session, and aggregation analytics endpoints. The complete contract is in `docs/API.md` and the machine-readable baseline is `docs/openapi.yaml`.

## Reservation concurrency

Reservations use MongoDB transactions. Each slot has a unique `SlotLock` document. A booking transaction updates that lock, checks half-open interval overlap for active statuses, calculates and stores the backend-owned hourly rate, and inserts the booking. Transient transaction conflicts and duplicate lock races retry up to three times; there is no unsafe find-then-create fallback. This requires MongoDB Atlas or another replica-set deployment because transactions are not supported by a standalone MongoDB server.

## Pricing and recommendations

Pricing uses integer paise. Fixed pricing returns the configured hourly rate; dynamic pricing selects the configured occupancy multiplier at `<30%`, `30–<60%`, `60–<80%`, `80–<90%`, and `90–100%`. Billing rounds every partial hour up. Recommendations filter approved active facilities with compatible capacity, then apply weights of distance 35%, affordability 25%, availability 30%, and rating 10% using Haversine straight-line distance.

Reservation lifecycle maintenance is exposed through an administrator-protected processing endpoint; a deployment scheduler can call it periodically to mark elapsed confirmed reservations as `EXPIRED` or in-progress missed arrivals as `NO_SHOW`.

Operator occupancy submissions are capacity-checked, persisted as `OccupancyRecord` documents, and update the facility's live occupancy unless marked as a historical estimate. Public discovery, availability, recommendation, and quotation inputs are validated at the API boundary.

## Frontend architecture

The frontend is a Vite React single-page application split into an Axios API client, authentication context, reusable shell/components, and role-specific pages. It uses the `/api/v1` contract, stores the short-lived JWT in browser local storage for this demo deployment, restores sessions through `/auth/me`, clears expired sessions on 401 responses, and never stores credentials or authoritative prices in source code. Leaflet renders OpenStreetMap-backed facility markers from live facility responses. Current backend analytics expose aggregate metrics rather than trend series, so the UI shows honest empty states instead of fabricated charts. Socket.IO is not present in the backend yet; availability currently refreshes through explicit API requests and is documented for a later phase.

## Demonstration seed

`npm run seed:demo --prefix backend` requires `SEED_DEMO=true`, non-production mode, a non-placeholder `MONGODB_URI`, and three explicit password variables. It creates fictional Bengaluru facilities marked `isDemonstrationData`, not verified operator feeds.

## Deployment

Render deploys the backend from the `backend` root directory with `npm ci` and `npm start`; `/api/v1/health` is the health check. The secret-free service definition is in `render.yaml`. Vercel deploys the `frontend` root directory with `npm run build` and `dist` output; `frontend/vercel.json` rewrites SPA routes to `index.html`. Production frontend builds require `VITE_API_URL` to point to the Render `/api/v1` URL, and Render `CORS_ORIGIN` must contain the exact Vercel origin.

