# Decision log

Record decisions with date, status, rationale and relevant changes. Proposed items are not final approvals.

| Date | Decision | Status |
|---|---|---|
| 2026-12-10 | Tatweer Track 2 Community; frontend-only interactive prototype | Agreed direction |
| 2026-12-10 | Public landing, visual login, member and farmer dashboards | Agreed direction |
| 2026-12-10 | GitHub Pages and target domain tatweer.pagik.eu | Verified for the public preview |
| 2026-12-10 | Liwa Roots MVP name and sand/palm palette | Approved |
| 2026-12-10 | React, TypeScript, Vite, hash routing and GitHub Actions | Approved |
| 2026-12-10 | English interface and fictional, frontend-only interactions | Approved |
| 2026-12-10 | Monthly and annual plans, full/shared/multiple plants, all demo crops, custom names, family access, independent farms, club-only plans, gifts, new planting and flexible harvest splits | Club-only plans superseded by v3 |
| 2026-12-10 | Preserve the team repository as origin and publish from private preview main by push or manual dispatch | Approved |
| 2026-12-10 | Public landing story v2, public marketplace and self-contained farm map, passport, harvest and voting previews | Approved |
| 2026-12-10 | Family and Education programmes, Community Club as a Family benefit, two-way harvest and farm-coordinated use of donated produce | Approved |
| 2026-12-10 | Extend Member Portal to date varieties, orchards, apiaries, greenhouse vegetables, herbs, seasonal crops and new plantings. Family supports harvest participation and Education focuses on learning and excursions. | Approved |
| 2026-12-10 | Harvest allocation is stored per batch, farmer completion drives simulated receipts and distribution, and member shopping uses the shared public marketplace | Approved |
| 2026-12-10 | Farmer operations share Member project, booking, order and harvest data. Donations and family fulfilment progress independently. | Approved |
| 2026-12-10 | Farmer Portal Lite uses five primary destinations and preserves advanced screens and existing demo state | Approved |

| 2026-12-10 | Release candidate feature freeze and approved Oasis mark for shared branding and favicon | Approved |
| 2026-12-15 | Add a real backend at the user's request, superseding the frontend-only scope: Hono API, SQLite, bearer sessions and server-sent events in `server/` | Approved by the user |
| 2026-12-15 | One-click demo sandboxes (7 days, fictional farms) alongside a permanent live network; farmer sign-up needs an invite code | Implemented |
| 2026-12-15 | Writes are intent endpoints that check role, farm and current status; stale changes return 409 instead of overwriting | Implemented |
| 2026-12-15 | No online payment: orders are paid at collection or delivery, membership fees are not charged; simulated steps stay labelled | Implemented |
| 2026-12-15 | Farms keep name-based identifiers in the API for compatibility with existing screens; names are unique per workspace | Implemented |
| 2026-12-15 | Shared projects are first-come per harvest batch; bookings are aggregated per visit and the farmer confirms all requests for a visit together | Implemented, revisit for pilot |

## Open items
GitHub Pages and the live custom domain serve HTTPS. The Pages setting to enforce HTTPS is off. The production API URL must be set as the repository variable `VITE_API_URL`, and `FARMER_INVITE_CODE` must be set on the API host. Additional localization remains outside the release scope.
