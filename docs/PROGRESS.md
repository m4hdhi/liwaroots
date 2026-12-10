# Project progress

Last updated 2026-12-10.

## Current state

- Implemented the responsive English-language React, TypeScript and Vite MVP with hash routes for the public landing, role selection and both portals.
- The member demo covers memberships, plant catalog and passports, harvest sharing, marketplace and orders, farm visits, club voting and impact. The farmer demo covers plants, members, updates, harvests, products, orders, experiences and revenue for fictional independent farms.
- Both roles share simulated data in the current browser tab. Reloading restores the sample data. Family access is included in the demo membership record without separate accounts.
- Added original illustrative imagery, documented in ASSETS.md, and a GitHub Pages workflow for pushes to preview main and manual dispatch. The build includes the CNAME for tatweer.pagik.eu.

## Validation

- `npm run typecheck` and `npm run build` passed.
- Chromium checks at 1440 px and 390 px covered the production image, role selection, hash navigation and refresh, catalog filtering, multi-plant membership, keyboard dialog dismissal, harvest allocation and impact, cart and order creation, booking, voting, farmer harvest edits and cross-role farm updates.
- Confirmed that the production preview serves the CNAME and the WebP image.

## Publication

The team repository remains `origin` (`m4hdhi/liwaroots`). The private publication repository is `preview` (`icymust/tatweer-track2`). Both Pages jobs require the preview repository and `main`. The README records the remaining Pages, DNS and HTTPS checks, and PLAN.md includes the English submission plan draft.
