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

## Landing upgrade v2

- Expanded the public landing page into a story covering the mission, memberships and programmes, the farm map and plant passport, harvest choices, marketplace, guided visits, club and community impact.
- Added selectable SVG farm markers, a three-way harvest split, a fictional club poll, and a public marketplace route with shared catalogue and filtering.
- Reused the original WebP in the hero and story crops. The passport currently uses the illustrative oasis image while dedicated plant photographs are pending.
- TypeScript and the production build passed. Chromium checks covered all six story jumps, keyboard map selection, linked passport, allocation edge cases, voting, the public catalogue, reduced motion and responsive widths down to 320 px. The member cart and portal regression journeys also passed.
- Landing v2 was committed before the v3 refinements.

## Landing refinements v3

- Replaced the programme list with Family and Education membership cards. Plant options remain separate, and Community Club is a Family Membership benefit in the story and portal.
- Simplified the public harvest preview to one slider with three presets. Added the proposed farm-coordinated donation flow and enabled simulated checkout on the public marketplace without requiring a role.
- Added nine original generated WebPs for the story and kept the original oasis hero. See ASSETS.md for the file list and prompts.
- TypeScript, production build and Chromium checks passed. Verification covered 0%, 50% and 100% allocation, all nine images, guest checkout, 320 px mobile layout and the existing member and farmer journeys.
- The v3 commit is intended for `preview/main`, where the Pages workflow publishes automatic updates.

## Member Portal v2

- Added the agricultural ecosystem introduction to the approved landing story and an image-led Member dashboard with grouped navigation.
- Added six date varieties, orchard trees, apiary, greenhouse, herb garden and planned planting projects. Existing plant IDs and links remain valid. Added eleven locally stored, generated WebP photographs documented in ASSETS.md.
- Separated Family project participation from Education excursions. Added project filters and passports, map highlights for mapped projects, simulated fulfilment, illustrated visits, event bookings, crop and product voting, and fictional account settings.
- TypeScript, production build and Chromium validation passed. Checks covered all Member navigation routes, catalogue filters, family and education flows, mobile layout down to 320 px, public guest checkout and cross-role farm updates.
- Member Portal v2 is prepared for publication to `preview/main`. Farm, harvest, booking and membership data are fictional and stored in memory.

## Member Portal v3

- Added the photo-led harvest catalogue, batch filters, exact family and community splits, fulfilment choices, order history and donation status.
- Added the shared batch lifecycle and farmer controls for creating, editing and processing batches. Completion counts toward simulated family receipt and distribution. Earlier stages count only toward allocation.
- Routed member marketplace bookmarks to the public marketplace while preserving the cart and orders. The approved landing page was preserved.
- TypeScript, production build and Chromium checks passed, including 0%, 50% and 100% giving, growing restrictions, duplicate prevention, future batches, processing and completed impact totals, public checkout and 320 px layout.

## Farmer Portal v2

- Added the image-led farm overview, grouped navigation, project editor and map, Family and Education views, shared booking and order management, public listing editor, and illustrative revenue and impact reports.
- Kept harvest processing and donation distribution independent. Member history and impact read the shared batch state. Farmers can route donated weight to direct food support or proposed marketplace sales, then progress it through separate processing and completion.
- TypeScript, production build and Chromium checks passed. Covered all 17 farmer routes at 320 px, cross-role harvest and donation completion, project and care edits, booking completion, listing price and availability, order status and landing-page regression.
- All activity, membership fees and financial figures remain fictional. Demo data reset on reload.

## Farmer Portal Lite

- Consolidated the farmer sidebar into Overview, My Farm, Members, Harvest & Giving and Farm Visits. Kept the role switch secondary and retained advanced screens by direct URL. Older core bookmarks redirect to the relevant Lite view.
- Reduced the overview to one photograph, four essential figures and a short action list. Reused local agricultural imagery where it identifies a farm, project or harvest request.
- Unified member requests and donation coordination under Harvest & Giving. Family fulfilment and donation distribution remain independent in the shared demo state. My Farm groups project records, map and care notes, and Farm Visits includes bookings and events.
- TypeScript, production build and Chromium validation passed, including 320 px layout, old links, cross-role dates and honey, independent completion and impact, later batches, visit updates, public checkout and the approved landing page.

## Release candidate v1.0

- Unified the header, portal sidebar, footer and favicon under the approved Oasis mark. Preserved the existing visual system and approved journeys.
- Refined the narrow-screen marketplace grid and public header, removed the redundant demo entry on the role picker, and used distinct Member and Farmer overview photographs.
- TypeScript and production build passed. Tested 54 routes at 1440, 768 and 320 px in Chromium from a static `/liwaroots/` subpath. Decoded all 21 WebP photos and the shared SVG. The checked journeys produced no browser console or request errors.
- Verified the full landing-to-member-to-farmer-to-member journey in one tab, including simulated guest checkout, keyboard navigation and the separate family fulfilment and donation outcome totals.
- The published Farmer Portal Lite build remains on the custom domain. GitHub Pages workflow mode, DNS CNAME and trusted HTTPS were verified. HTTPS enforcement is off. The RC is included in the final source submission. Publishing it to the preview site is a separate step.

## Final source submission

- The English README documents the problem, proposed ecosystem, two membership programmes, giving model and judge walkthrough. It includes two Mermaid diagrams and eight optimised WebP screenshots captured from the working production build.
- Verified README image paths and anchors, clean dependency installation, TypeScript checks and the production build.

## Backend and live accounts (branch `feat/backend`, 2026-12-15)

- Added the `server/` API: Hono 5 on Node 22, SQLite with numbered migrations, zod validation, scrypt passwords, hashed 30-day bearer sessions, per-route rate limits, per-workspace server-sent events, request logging without tokens, OpenAPI at `/openapi.json` and docs at `/docs`, and a non-root Docker image with a `/data` volume.
- Ported the frontend business rules to the server: harvest split and one allocation per batch, independent family fulfilment and donation stages, batch weight limits, order and visit status steps, booking capacity, membership plans, server-side prices and per-farm order splitting. Stale status changes return 409.
- Demo sandboxes: one click creates a private copy of the fictional farms for seven days, with a one-time QR link that opens the other role on a second device. Expired sandboxes are deleted hourly; aggregate counters and feedback are kept.
- Live network: member sign-up, farmer sign-up with an invite code (scoped to the grower's own farm), sign-in and sign-out. Guests can order from the live marketplace with a name and contact.
- Frontend: every former local setter now calls an intent endpoint and applies the returned state. Added the account panel (Quick demo, Sign in, Create account), role gate, join route, share dialog with a lazy-loaded QR code, sandbox or live badge, feedback widget and a live impact strip on the landing page. Removed wording that said data resets on reload. Payment, delivery and distribution remain labelled where they are simulated.
- Checks: 17 Vitest tests, server typecheck and build, frontend typecheck and build, and a Docker build passed. In the browser (local API and Vite dev server) the walkthrough passed: auto-created sandbox, 50/50 allocation with home delivery, persistence after reload, QR join in a second tab as farmer, farmer fulfilment reflected live in the member tab, marketplace order split per farm with the customer name, booking request confirmed live by the farmer, vote tallies, feedback, in-place role switch, live farmer sign-up with invite code, and a guest order on the live network. No console errors and no 4xx or 5xx responses in the API log.
- Not yet verified: the deployed API (production URL and `VITE_API_URL` are not set yet), the container running with a read-only root filesystem, and testing on a real phone.

## Agrotourism message, farm shop and farmer cockpit (2026-12-19)

- Home: the line under the headline is now "A farm to come back to, every season." (also the `og:description`). The four steps describe repeated seasonal visits. Step titles, IDs, links and button names are unchanged.
- Public marketplace: photo header band, keyboard-accessible category chips (`aria-pressed`), product cards with an illustrative photo matched by name or category, farm name, details, price and Add to cart, a sticky cart summary, a cart with thumbnails, steppers and line totals, and empty and loading states. Checkout, delivery or collection, guest details and member orders are unchanged. No backend change.
- Farmer overview: greeting header with the farm photo, today's to-dos as action cards linking to Orders, Harvest & Giving, Donation coordination and Farm Visits, the existing key figures, harvest progress bars per project from batch status, upcoming visits and recent orders. All figures come from the sandbox data; fictional labels are kept.
- Checks: frontend typecheck and build, server tests (untouched), and browser checks at 1440, 390 and 320 px: guest orders with home delivery and farm collection, a member order, the category filter by keyboard, every overview link, no sideways scrolling and no console errors. README screenshots `landing`, `marketplace` and `farmer` were retaken.

## 3D pictures, colour and clarity pass (2026-12-19)

- Replaced flat drawings with still 3D pictures rendered from the project's own three.js kit (`public/images/3d/`, tool in `tools/render-3d/`, outside the production build). The flat isometric SVG farm map is now a 3D farm with the plant buttons placed on the modelled plants (home, Member projects, Farmer farm map). Portal card icons, farmer to-dos, member quick links, login roles, farmer project list, "More details", giving steps and the closing call to action use 3D props. Empty states (orders, harvest, giving, visits, bookings, cart, catalogue) show a picture and one short line.
- Added the accent palette (date orange, palm green, sky blue, pomegranate red, honey yellow) as CSS tokens: colour-coded marketplace chips and category badges, coloured card tops and stat bars, warmer marketplace header and farmer to-dos, accent backgrounds for the farm map, crops strip and member agenda.
- Marketplace: "From the farm to your table" is now a three-step visual (farm lists its harvest, you order, collect or delivery). The order flow is unchanged.
- No live WebGL was added; the home hero stays the only 3D scene. Pictures have fixed sizes and load lazily below the fold.
- Checks: frontend typecheck and build, server tests (untouched), browser checks at 1440 and 390 px on every page plus 320, 768 and 1024 px on the main routes: no sideways scrolling, no broken images, no console errors; guest orders with farm collection and home delivery and a member order went through locally. README screenshots `map`, `marketplace`, `member`, `member-harvest` and `farmer` were retaken.

## Font, capital headings and guided tour (2026-12-19)

- Switched display and interface text from Georgia and the system font to Plus Jakarta Sans (self-hosted variable font, SIL Open Font License). Headings use capital letters via CSS, weight 800, tighter sizes so long headlines fit at 320 px. The italic "grow together." in the hero is now an upright colour accent. Brand mark text stays in normal case.
- Added a guided tour (`src/components/Tour.tsx`, steps in `src/components/tours.tsx`, styles in `src/styles/tour.css`): a first-visit welcome panel on the home page, a seven-step home tour with spotlight and animated 3D/photo frames, "Take a tour" in the site header, and five-step Member and Farmer portal tours offered once per browser in demo sessions with a "Tour" button in the portal header. Keyboard, focus, reduced-motion and route-change handling are built in. Reset by removing the `liwaroots.tour.*` keys from localStorage.
- Checks: typecheck and build, server tests (untouched, 22 passed); browser checks at 1440 and 390 px for the welcome panel, skip, restart, every step target, Esc, arrows, focus trap, both demo links on the last step, both portal tours, reduced motion; no sideways scrolling on 16 routes at 320, 390, 768 and 1440 px; a guest marketplace order went through locally; no console errors. All eight README screenshots retaken.
