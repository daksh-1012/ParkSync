# Implementation Plan

## Phase 0

- [x] Monorepo, package manifests, docs, environment templates, ignore rules, client shell.

## Phase 1

- [x] Express app, configuration, health endpoint, security middleware.
- [x] Mongoose connection configuration and user schema.
- [x] Password hashing, JWT, validation, and RBAC.
- [x] Operator approval foundation.
- [x] Tests that run without external MongoDB credentials.
- [x] Live MongoDB verification completed against Atlas.

## Phase 2 — core backend and business logic

- [x] Core Mongoose models, indexes, and slot lock.
- [x] Vehicle and facility ownership workflows.
- [x] Public discovery, availability, quotations, and recommendations.
- [x] Hybrid pricing and integer-paise billing policy.
- [x] Transactional reservation foundation, explicit state transitions, QR sessions, offline payments, reviews, audit logs, and analytics foundations.
- [x] Development-only Bengaluru demonstration seed guarded against production execution.
- [x] API contract documentation and unit tests.
- [x] MongoDB replica-set integration and concurrent reservation execution verified against Atlas.

### Phase 2 verification status

- Atlas health and transaction probe passed; Mongoose ready state was 1.
- Expected indexes were present, including facility `2dsphere`, unique vehicle/slot/booking/payment/review indexes, and unique `SlotLock.slot`.
- Backend tests passed: 15 passed, including the concurrent same-slot reservation integration test.
- End-to-end API verification passed for registration, login, vehicle creation, discovery, reservation creation, and reservation persistence.
- Demonstration seed completed: 3 accounts, 10 facilities, 1,990 slots, and 10 historical occupancy records.
- Phase 3–4 work was subsequently completed and is recorded below.

## Phase 3 — frontend foundation and driver experience

- [x] React routing, authentication context, role guards, session restoration, logout, expiration handling, theme preference, and responsive application shell.
- [x] Public landing, login, driver/operator registration, unauthorized, pending approval, settings, and not-found pages.
- [x] Driver map-first discovery, live facility search/filtering, recommendations, backend quotations, availability checks, reservation creation, QR pass display, cancellation, booking history, and vehicle management.

## Phase 4 — operator and administrator workspaces

- [x] Operator overview, facility creation, capacity/slot management, occupancy updates, session check-in/out, offline payments, and database-backed analytics.
- [x] Administrator overview, locality demand, operator/facility approval, non-administrator account suspension/reactivation, and data provenance states.
- [x] Responsive layout, light/dark theme, accessible status/error/empty states, Leaflet attribution, and Vercel SPA rewrite configuration.

### Phase 3–4 verification status

- Frontend production build passes.
- Backend regression suite passes 15/15, including Atlas concurrency integration.
- Browser smoke verification passed for public landing/auth rendering at 390px with no horizontal overflow.
- Live API/database workflows were previously verified against Atlas; frontend uses the same seeded API and does not use mock data.
- Socket.IO real-time updates remain a Phase 5 item because the backend does not expose Socket.IO infrastructure.

