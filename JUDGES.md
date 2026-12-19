# Liwa Roots: guide for the judges

Tatweer Hackathon Edition 2 · Track 2: Community · Team Green Flags

Liwa Roots turns a single visit to a Liwa farm into a relationship that lasts. Families follow their own date palm, fig tree or beehive through the seasons. They keep or give away part of each harvest, order produce from the farm, and come back for harvest days, planting and tastings. Growers run all of it from one simple portal.

| | |
| --- | --- |
| **Live demo** | [tatweer.pagik.eu](https://tatweer.pagik.eu). Choose **Open demo**, then **Start as member**. No sign-up is needed. |
| **Demo video** (about 2 min) | [liwa-roots-demo.mp4](https://tatweer.pagik.eu/video/liwa-roots-demo.mp4), also in the repository at [`public/video/`](public/video/liwa-roots-demo.mp4) |
| **Public marketplace** | [tatweer.pagik.eu/#/marketplace](https://tatweer.pagik.eu/#/marketplace) |
| **API** | [roots-api.13-61-38-98.sslip.io/health](https://roots-api.13-61-38-98.sslip.io/health), interactive docs at `/docs` |

First-time visitors get a short guided tour of the home page, and of each portal. "Take a tour" restarts it at any time.

## What the demo video shows

The video was recorded from the production build on 19 December, using a demo server on our laptop. It switches between member and farmer in one browser tab. On two screens at once, the same changes also arrive live without switching.

| Time | What happens |
| --- | --- |
| 0:03 | The home page with the 3D farm, and the 7-step guided tour |
| 0:39 | "Member demo": the member overview |
| 0:47 | The Digital Farm Passport of the Sunrise palm |
| 0:57 | The member splits a 12 kg harvest 50/50 between home and the community |
| 1:09 | Farm visits, then a marketplace order for farm collection (no online payment) |
| 1:37 | "Switch to farmer": today's to-dos, then the order moves to Processing |
| 1:53 | The farmer sees the member's harvest split |
| 1:56 | "Switch to member": the order shows Processing, and My Impact shows 6 kg allocated to giving |

## Try it in 3 minutes

A laptop and a phone show it best.

1. Choose **Open demo**, then **Start as member**. You get a private demo with three fictional farms.
2. Open a farm project and its **Digital Farm Passport**: the plant's story, care notes and the grower's updates.
3. Open **My Harvest**. Take the ready Khalas date batch, choose how much to keep and how much to give (for example **50/50**), pick delivery or collection, and confirm.
4. Choose **Open on another device** and scan the QR code with a phone. The phone opens the **farmer** side of the same demo. You can also use **Switch to farmer** in the sidebar.
5. As the farmer, open **Harvest & Giving**. Start the family delivery, then route and confirm the donated share. The member's screen updates by itself.
6. Order something in the **Marketplace** and book a **farm visit**. As the farmer, move the order to Processing and confirm the visit. The member sees both changes live.
7. Reload the page: everything is still there, because it is stored on the server.

## What is real and what is simulated

| Part | Status |
| --- | --- |
| Website, member portal, farmer portal, API, database | **Real and live.** Every change is saved on the server and pushed to every open screen. |
| Harvest sharing, orders, visit bookings, voting, feedback | **Real records** with server-side rules, such as capacity limits, prices set by the server, and one allocation per batch. |
| Accounts | **Real.** Members can sign up. Growers need an invite code. Demo sessions are private and deleted after 7 days. |
| Counts on the home page (demo sessions, harvests shared, ratings) | **Real counts** recorded by the server. Most come from demo sessions, and the page says so. |
| Farms, plants, growers and harvests | **Fictional demo data**, labelled "Fictional demo" on screen. |
| Payment | **None.** Orders are paid to the farm at collection or delivery. Membership fees are shown but not charged. |
| Delivery and donation distribution | **Recorded when the farmer confirms them.** In demo sessions this step is simulated. No delivery company or charity is connected yet. |
| Photos and films | **AI-generated illustrations**, labelled on the site and listed in [docs/ASSETS.md](docs/ASSETS.md). The 3D farm and 3D pictures are made from the site's own three.js models. |

## How it works

```mermaid
flowchart LR
    M["Member<br>(phone or laptop)"] --> APP
    F["Grower<br>(phone or laptop)"] --> APP
    G["Guest buyer"] --> APP
    APP["React app<br>GitHub Pages"] -->|"HTTPS + session token"| API["Liwa Roots API<br>Hono + TypeScript"]
    API --> R{"Rules:<br>role, farm,<br>current status"}
    R -->|"allowed"| DB[("SQLite")]
    R -->|"someone changed it first"| X["409: screen refreshes"]
    DB --> E["Change event"]
    E -->|"server-sent events"| APP
```

**A harvest's path:**

```mermaid
flowchart LR
    H["Grower prepares<br>a harvest batch"] --> A["Member splits it:<br>keep / give"]
    A --> K["Family share<br>delivery or collection"]
    A --> D["Community share<br>support or sale"]
    K --> K2["Processing → Completed"]
    D --> D2["Farm confirms<br>distribution"]
    D2 --> I["Member's impact page<br>counts it as given"]
```

**Data:** each demo session is its own workspace. The tables are:

- **Accounts:** `workspaces`, `users`, `sessions`, `join_codes`
- **Farms:** `farms`, `projects`, `care_notes`, `farm_updates`
- **Membership:** `memberships`, `membership_projects`
- **Harvest:** `harvest_batches`
- **Shop:** `listings`, `orders`, `order_items`
- **Visits and voting:** `experiences`, `bookings`, `votes`
- **Other:** `activity_events`, `feedback`, `counters`

Money is stored in whole fils and weight in whole grams, so there are no rounding errors.

## What is new

Adopt-a-tree schemes and online farm shops already exist elsewhere. Liwa Roots differs in four ways:

1. **One plant, followed across seasons.** A member follows a specific palm, tree or hive through its Digital Farm Passport. They come back for harvest, planting and tastings instead of visiting once. See [`src/pages/Member.tsx`](src/pages/Member.tsx) and [`src/components/member/`](src/components/member/).
2. **Keep or give, decided by the family.** When a batch is ready, the member splits it between home and the community. The two shares then follow separate paths. A donation counts as given only after the farm confirms it was distributed. See `splitHarvest`, `canAllocate` and `batchStatusAfterDonation` in [`server/src/rules.ts`](server/src/rules.ts), and the allocate route in [`server/src/routes/api.ts`](server/src/routes/api.ts).
3. **Both sides see the same farm, live.** Member and grower screens update within a second of any change. If two people change the same thing, the server refuses the second change, and that screen refreshes instead of overwriting. See [`server/src/events.ts`](server/src/events.ts) and the conflict checks in [`server/src/routes/api.ts`](server/src/routes/api.ts).
4. **A shop that anyone can use, run by the grower.** Guests can order without an account. The server sets every price and splits a mixed cart into one order per farm. Delivery orders must include an address. See `placeOrders` and `requireDeliveryDetails` in [`server/src/orders.ts`](server/src/orders.ts).

## Evidence from real users

Two friends of the team each completed all 6 tasks across the member and farmer sides, in separate desktop sessions in December 2026. Details are in the README under [Tested by real people](README.md#tested-by-real-people).

- **Tester 1:**
    - followed a desert fig project and named it in Arabic;
    - placed a demo AED 65 honey order for collection and saw the farmer's Processing update;
    - requested a farm visit for one guest.
- **Tester 2:**
    - followed a Medjool palm;
    - placed a demo AED 35 dates order for home delivery and saw Processing, then Completed;
    - had a farm visit for two guests confirmed by the farm.
- **What we changed:**
    - Arabic names now display correctly;
    - the label reads "1 guest";
    - home delivery now asks for an address and a contact, for orders and for harvest shares.

Before the real tests we also ran a scripted, simulated walkthrough to catch obvious problems. That walkthrough is not counted as user evidence. Neither tester used a phone, and no real farm has used Liwa Roots yet.

## Feasibility and impact

- **Who runs it:**
    - growers manage members, harvests, orders and visits in the farmer portal, which works on a phone;
    - members and buyers use the website;
    - during a pilot, our team would host the system and onboard the first growers.
- **What it costs today:**
    - both of our APIs share one small AWS server, roughly USD 20–25 a month;
    - the website is hosted free on GitHub Pages;
    - no payment provider is connected yet. Adding one would bring that provider's usual fees.
- **Who benefits:**
    - Liwa growers get repeat customers, steadier demand after the festival season, and paid visits;
    - families and visitors get a farm to follow and a reason to come back;
    - schools get organised farm visits;
    - local food support gets produce that members choose to give.
- **Next step:**
    - test on real phones;
    - find a Liwa grower for a pilot;
    - add online payment;
    - add an Arabic interface.
    - We have no partnership with an Al Dhafra entity yet.

## Technical notes

| Path | What it holds |
| --- | --- |
| `src/pages/` | Public, member and farmer pages |
| `src/components/` | Shared UI, the marketplace, the guided tour (`Tour.tsx`, `tours.tsx`), and the member and farmer screens |
| `src/three/roots-farm.ts` | The animated 3D farm on the home page |
| `src/api/` | Typed API client and session storage |
| `src/data/useDemo.ts` | Server-backed state and live updates |
| `server/src/` | API: routes, rules, orders, accounts, events and seeding |
| `server/migrations/` | Database schema |
| `server/test/` | API and rule tests |
| `tools/render-3d/` | Script that renders the 3D pictures from the site's models |

**Run it locally** (Node.js 22.12 or later):

```sh
cd server && npm install && npm run dev    # API on http://localhost:8787
npm install && npm run dev                 # website on http://localhost:5173
```

Then open `http://localhost:5173` and choose **Open demo**. Demo sessions need no environment variables. Set `FARMER_INVITE_CODE` in `server/.env` only if you want to try farmer sign-up.

**Checks:** all 22 API tests pass, and the type check and build pass. The tests cover harvest splitting, conflicts, orders, delivery details, visit capacity and sessions.

```sh
npm run typecheck && npm run build
cd server && npm test
```

## Changes since Milestone 3 (15 December)

- **16 Dec:**
    - real test results in the README;
    - an animated 3D farm on the home page;
    - a new logo, a farm visit film and a link preview.
- **19 Dec:**
    - a home page about returning every season ("A farm to come back to, every season.");
    - a redesigned public marketplace;
    - a new farmer overview with today's to-dos.
- **19 Dec:**
    - 3D pictures in place of flat drawings;
    - brighter colours;
    - bold Plus Jakarta Sans headings;
    - guided tours of the website and both portals.
- **19 Dec:** this guide and the demo video.
