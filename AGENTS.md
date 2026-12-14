# ParkSync Engineering Instructions

- Keep `frontend` and `backend` independently installable.
- Use JavaScript with ES modules.
- Validate untrusted input at API boundaries and enforce backend RBAC/ownership.
- Store dates in UTC and money as integer paise.
- Treat MongoDB as the source of truth; never hardcode production data or dashboard statistics.
- Identify synthetic Bengaluru facilities and historical data as demonstration data.
- Update `DEV_LOG.md`, `CHANGELOG.md`, and architecture documentation after phases.
- Never commit secrets or fabricate test results. Do not commit, push, or deploy without approval.

