# ParkSync API Contract — Phase 2

Base URL: `/api/v1`. Protected endpoints use `Authorization: Bearer <JWT>`. Successful responses use `{ "success": true, "data": ... }`; errors use `{ "success": false, "error": "..." }`.

## Driver endpoints

| Method | Route | Body/query | Role |
|---|---|---|---|
| POST | `/vehicles` | `registrationNumber`, `vehicleCategory`, optional make/model/color | driver |
| GET | `/vehicles` | — | driver |
| PATCH/DELETE | `/vehicles/:id` | vehicle fields / — | driver owner |
| GET | `/facilities` | `name`, `locality`, `vehicleCategory`, `maxPricePaise`, `page`, `limit` | public |
| GET | `/facilities/:id` | — | public |
| GET | `/facilities/:id/slots/available` | `vehicleCategory`, `startAt`, `endAt` | public |
| GET | `/facilities/recommendations` | `longitude`, `latitude`, `vehicleCategory`, optional `maxPricePaise` | driver |
| POST | `/pricing/quote` | `facilityId`, `vehicleCategory`, `startAt`, `endAt` | public |
| POST | `/bookings` | `facilityId`, `vehicleId`, optional `slotId`, `startAt`, `endAt`, optional `bookingType` | driver |
| GET | `/bookings` | — | authenticated |
| POST | `/bookings/:id/cancel` | — | driver owner |
| POST | `/bookings/:id/qr` | — | driver owner |
| POST | `/reviews` | `bookingId`, `rating`, optional comment | driver |

## Operator endpoints

| Method | Route | Body/query | Role |
|---|---|---|---|
| POST/PATCH | `/facilities`, `/facilities/:id` | facility data including GeoJSON source coordinates and pricing | approved operator / owner |
| GET | `/facilities/mine` | — | approved operator |
| POST | `/facilities/:id/slots` | `code`, `vehicleCategory` | approved operator owner |
| PATCH | `/facilities/:id/slots/:slotId/toggle` | — | approved operator owner |
| POST | `/facilities/:id/occupancy` | `carOccupied`, `twoWheelerOccupied`, optional source | approved operator owner |
| POST | `/parking-sessions/check-in` | `bookingReference`, `token` | operator facility owner |
| POST | `/parking-sessions/check-out` | `bookingReference` | operator facility owner |
| POST | `/payments/offline` | `bookingId`, `method`, optional status/reference | operator facility owner |
| GET | `/operator/analytics` | — | approved operator |

## Administrator endpoints

| Method | Route | Body/query | Role |
|---|---|---|---|
| POST | `/admin/operators/:id/approve` | — | administrator |
| POST | `/admin/facilities/:id/approve` | — | administrator |
| POST | `/admin/facilities/:id/suspend` | — | administrator |
| GET | `/admin/analytics` | — | administrator |
| POST | `/admin/bookings/process-lifecycle` | — | administrator; marks elapsed reservations expired/no-show |

| GET | `/admin/operators` | admin operator records | administrator |
| GET | `/admin/facilities` | admin facility records | administrator |
| GET | `/admin/audit` | latest 100 audit records | administrator |
| PATCH | `/admin/users/:id/active` | `isActive` | administrator; excludes administrator accounts |

All times are ISO timestamps interpreted and stored in UTC. Billing rounds any partial hour up to one whole hour. Money fields are integer paise. QR payloads contain only a booking reference and short-lived opaque token.

