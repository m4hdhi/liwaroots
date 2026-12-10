# Implementation plan

**Status:** MVP scope approved on 10 December 2026. See DECISIONS.md for decision status.

## Scope
A static, responsive website with a scrolling concept presentation, demo login and separate member and farmer portals. Use fictional, consistent data and lightweight simulated interactions.

## Architecture
- React + TypeScript + Vite, plain CSS and shared design tokens.
- Hash routing (e.g. `/#/login`, `/#/member`, `/#/farmer`), compatible with GitHub Pages.
- `src/components/`, `src/layouts/`, `src/pages/`, `src/data/`, `src/styles/`.
- `public/images/` for approved assets; `public/CNAME` for the custom domain when deployment is configured.
- GitHub Actions for static builds and GitHub Pages publication from the private preview repository only.
- No backend; mock state stays in the browser. No real auth, payment, delivery, donation or booking.

## Implementation sequence
1. Establish documentation and agent instructions; review pending decisions.
2. Initialize frontend, shared design tokens, routing, layouts, mock data and basic validation scripts.
3. Build the public landing page and role-selection demo login.
4. Build the member dashboard and primary membership/harvest demo flow.
5. Build the farmer dashboard and related farm management views.
6. Add secondary marketplace, experiences, club and impact views as lightweight demo views.
7. Verify desktop/mobile layouts, keyboard navigation, production build and all demo paths. Prepare README and public preview for submission.

## Definition of done for demo
A reviewer opens the public URL, understands the concept, selects either role without credentials, navigates the portals, and can simulate harvest allocation. Demo state is clearly marked. Production build passes and public routes and assets are verified.

## Submission
- Team repository: https://github.com/m4hdhi/liwaroots.
- Pages source repository: https://github.com/icymust/tatweer-track2.
- Your plan: English, at most 2,000 characters.
- Your first piece of work: https://tatweer.pagik.eu once published and verified.

## Landing story

Use section hashes under `/#/story/` for the public narrative and preserve the existing `/#/about` and `/#/explore` links. The story explains participation before visitors choose a demo role. The public catalogue at `/#/marketplace` shares product display, filtering and simulated checkout with the member marketplace.

The public farm map, linked passport, two-way harvest allocator and club vote use fictional data and local state. The map, harvest preview and club poll have their own local state. Both marketplace routes share the demo cart and orders.

Family and Education are the two membership programmes. Plant options belong to Family Membership, which also includes Community Club participation. The giving story covers the proposed farm-coordinated use of donated produce.

See FEATURES.md for page scope and DESIGN.md for visual direction.

## Submission plan draft

Liwa Roots connects communities with independent farms in Liwa Oasis. We will demonstrate how households can follow a plant through its digital passport, participate in a farm membership and split an available harvest between personal use and community giving. The member demo also covers local goods, farm visits, gifts and a community club. The farmer demo shows how growers can update crops and harvests, publish growing notes and review simulated orders. We will build a responsive English-language React prototype with fictional farms and local interactions, then validate both role journeys and publish it on GitHub Pages at tatweer.pagik.eu.

## Member Portal v2

The agricultural scope covers six date varieties (Khalas, Medjool, Barhi, Dabbas, Lulu and Khenaizi), orchard fruit, apiaries and honey, vegetable plots and greenhouses, herb gardens, seasonal crops and new plantings. The landing page adds a compact ecosystem introduction.

Member routes are grouped by oasis, harvest, exploration, community and account. The project catalogue and Digital Farm Passport reuse the original plant IDs so existing routes, farmer crop updates and plant harvests remain connected. Additional project records use category-specific photos, care notes and production cycles.

## Member Portal v3 harvest batches

Store weight in integer grams and keep allocation, fulfilment and lifecycle on the same harvest batch. A ready batch can be allocated once. Each project can have multiple independent batches. The farmer marks simulated receipt and distribution by advancing the batch through processing to completion. The landing story and public marketplace routes remain compatible.

## Farmer Portal v2

Use the shared in-memory project, listing, booking and harvest records as the source for farmer operations and member-facing views. Manage donation distribution separately from family fulfilment. Only confirmed simulated distribution contributes to the member’s distributed total. Keep illustrated revenue separate from the donated-produce totals.

## Farmer submission interface

Use the Farmer Portal Lite routes for the hackathon journey. The underlying shared state and advanced farmer views remain available. The key reviewer flow is Member harvest allocation, Farmer Harvest & Giving, then Member orders and impact. Family fulfilment and donation distribution are tracked independently.
