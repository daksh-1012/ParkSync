# Changelog

## 2026-12-14

- Created ParkSync monorepo foundation and documentation.
- Added backend health/authentication foundation and tests.
- Added Vite React frontend shell and environment templates.
- Added Phase 2 core models, ownership-protected APIs, discovery, pricing, recommendations, reservations, QR sessions, offline payments, reviews, audit logs, analytics foundations, demo seed, and API documentation.
- Initial Phase 2 recovery verification passed locally: 14 backend tests passed, syntax/import checks passed, and the frontend build passed while replica-set access was pending.
- Verified Phase 2 against MongoDB Atlas: health, indexes, transactions, isolated concurrent reservations, seed data, demo logins, and live registration/discovery/reservation persistence all passed. Backend tests now pass 15/15; two production dependency vulnerabilities remain pending approval for a breaking Mongoose upgrade.
- Completed Phase 3–4 frontend: responsive public/auth flows, role guards, driver discovery and reservation workflows, operator operations and analytics, administrator controls, live API integration, theme switching, Leaflet map support, and Vercel SPA rewrites. Frontend build and backend regression tests pass.

