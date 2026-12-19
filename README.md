<img src="public/favicon.svg" alt="Liwa Roots logo: a date palm whose roots become people" width="84" />

# Liwa Roots

**Rooted in Liwa. Growing Together.**

**Tatweer Hackathon, Edition 2 · Track 2: Community**<br>
Liwa Oasis, Al Dhafra, Abu Dhabi, UAE

[**Open the live demo**](https://tatweer.pagik.eu) · [Try the public marketplace](https://tatweer.pagik.eu/#/marketplace) · [Follow the judge walkthrough](#demonstration-guide)

**Judges:** start with [JUDGES.md](JUDGES.md). It has a 3-minute walkthrough, the demo video, diagrams of how it works, what is new, and what is real and what is simulated.

Liwa Roots is a working web app for an agricultural community in Liwa. Families can follow the progress of a farm project, receive or donate a share of available produce, order from farms and book visits. Growers share updates and move each harvest from allocation to fulfilment. A Node.js API stores everything and pushes changes live to every open screen, so a member on one phone and a grower on another see the same harvest move in real time.

![Illustrative view of date palm groves and golden dunes at Liwa Oasis](public/images/liwa-oasis.webp)

## Contents

- [Changes since Milestone 3](#changes-since-milestone-3)
- [The problem](#the-problem)
- [Our solution](#our-solution)
- [Agricultural ecosystem](#agricultural-ecosystem)
- [How it works](#how-it-works)
- [Membership programmes](#membership-programmes)
- [Community giving model](#community-giving-model)
- [Platform features](#platform-features)
- [Community impact](#community-impact)
- [Tested by real people](#tested-by-real-people)
- [Screenshots](#screenshots)
- [Technology stack](#technology-stack)
- [Architecture](#architecture)
- [API overview](#api-overview)
- [Demo sandboxes and the live network](#demo-sandboxes-and-the-live-network)
- [Running locally](#running-locally)
- [Demonstration guide](#demonstration-guide)
- [Prototype limitations](#prototype-limitations)
- [Future roadmap](#future-roadmap)
- [Team and acknowledgements](#team-and-acknowledgements)

## Changes since Milestone 3

Milestone 3 closed on 15 December. Since then:

- **Agrotourism:**
    - the home page now invites repeat visits: "A farm to come back to, every season.";
    - visit, follow, share and return are shown as a cycle.
- **Marketplace and farmer portal:**
    - a redesigned public marketplace with category chips and product photos;
    - a new farmer overview with today's to-dos.
- **Website:**
    - an animated 3D farm and 3D pictures instead of flat icons;
    - brighter colours and bold Plus Jakarta Sans headings;
    - a new logo and a farm visit film;
    - guided tours of the website and both portals.
- **Evidence:**
    - real test results in this README;
    - [JUDGES.md](JUDGES.md);
    - a [demo video](https://tatweer.pagik.eu/video/liwa-roots-demo.mp4).

## The problem

Liwa Roots explores how to build stronger direct relationships between local growers and consumers and create steadier demand for seasonal produce. Families and younger generations could benefit from more ways to take part in farm life, while growers and educational institutions could collaborate on guided visits and practical learning. Available produce also creates an opportunity to coordinate local food support.

These are design hypotheses for the hackathon prototype.

## Our solution

A shared digital passport connects what happens on a farm with what a member can see and do. Growers record progress and care, families follow a project through the season, and education groups can explore organised visits. A public marketplace gives anyone a way to discover farm products without becoming a member. When a harvest is available, a family can choose how much to use at home and how much to give, with the farm coordinating what happens next.

## Agricultural ecosystem

Date palms are the primary demonstration because of Liwa’s agricultural heritage. The prototype catalogue also supports other project types.

| Project type | Examples in the prototype |
| --- | --- |
| Date palms | Khalas, Medjool, Barhi, Dabbas, Lulu and Khenaizi |
| Beekeeping | Apiary projects, colony inspection notes and Sidr honey |
| Fruit orchards | Figs, pomegranates and citrus |
| Vegetables | Greenhouse tomato plots |
| Herbs and seasonal crops | Mint, basil and cool-season harvests |
| New plantings | Planting requests and establishment notes |

## How it works

1. Discover fictional farms through the landing story and illustrated farm map.
2. Choose a farm project that fits your interests.
3. Follow its digital passport and the grower’s updates.
4. When a seasonal batch is ready, claim the available share.
5. Choose family use or community giving, or split the batch between the two. Select home delivery or farm collection for any family share; the farm sees the request at once.
6. Explore guided visits, tastings and community voting.

```mermaid
flowchart LR
    Farm["Farmers"] -->|"Manage projects and publish updates"| Roots["Liwa Roots"]
    Roots -->|"Passports and available harvest"| Families["Families"]
    Roots -->|"Guided learning and visits"| Schools["Education groups"]
    Families -->|"Allocate a share to giving"| Farm
    Farm -->|"List local products"| Market["Public marketplace"]
    Buyers["Consumers and local businesses"] -->|"Browse and order"| Market
    Farm -->|"Coordinate food support"| Community["Authorised community organisations"]
```

## Membership programmes

| Programme | Participation |
| --- | --- |
| **Family Membership** | Individuals and families choose monthly or annual participation in agricultural projects. Members can name and follow projects through digital passports, receive or donate available harvest, arrange guided family visits by advance booking, and take part in tastings and community voting. |
| **Education Membership** | Students, nurseries, schools, colleges and universities can explore guided visits, practical agricultural learning, seasonal activities and group excursions. The programme has no automatic harvest entitlement. |

## Community giving model

Members decide how much available produce to keep or donate. The prototype records that choice by harvest batch. In the proposed operational model, the farm or platform would coordinate direct food support through authorised organisations or sell donated produce through the marketplace. Any use of proceeds for farm sustainability or authorised charitable programmes would depend on approved agreements. Members do not sell the donated produce and receive no financial returns.

```mermaid
flowchart TD
    Member["Member allocates available produce"] --> Family["Family use"]
    Member --> Giving["Community giving"]
    Family --> Collection["Home delivery or farm collection"]
    Giving --> Coordinator["Farm or platform coordinates the donated share"]
    Coordinator --> Food["Direct food support via authorised organisations"]
    Coordinator --> Sale["Potential marketplace sale"]
    Sale --> Support["Possible support for farms and authorised charitable programmes"]
```

Family fulfilment and donation distribution progress independently. **My Impact** records a donation as distributed only after the farm confirms distribution (simulated in demo sandboxes).

## Platform features

| Area | What works |
| --- | --- |
| Accounts | One-click private demo sandbox, member sign-up, farmer sign-up with an invite code, sign-in and sign-out |
| Live collaboration | Server-sent events update every open screen; a QR code opens the other role of a sandbox on a second device |
| Public experience | Editorial landing page, interactive farm map, sample passport, harvest split preview, community poll and live impact figures from the server |
| Digital Farm Passports | Project identity, crop or production type, location, care notes, seasonal cycle and farm updates |
| Public marketplace | Product filtering, cart, server-priced orders split per farm, guest orders with contact details (no online payment) |
| Member Portal | Personal overview, project catalogue, Family and Education enrolment, harvest allocation, fulfilment history and impact totals |
| Farmer Portal Lite | Overview, My Farm, Members, Harvest & Giving, and Farm Visits |
| Farm operations | Project and care edits, harvest batch preparation, independent family fulfilment and donation coordination |
| Visits and community | Booking requests with capacity limits, farm confirmations, guided activities, tastings, crop and product voting with live tallies |
| Feedback | Rating and comment form in both portals, stored for pilot evidence |
| Guided tour | First-visit welcome panel, a seven-step tour of the home page with spotlight and animated 3D frames, short Member and Farmer portal tours; restart any time with "Take a tour" or "Tour" |

## Community impact

| Group | Intended benefit |
| --- | --- |
| Local farmers | Build repeat relationships with households and discover additional demand for seasonal produce. |
| Families | Learn how food is grown and participate in farm activities together. |
| Students and educational institutions | Connect classroom learning with guided excursions and hands-on agricultural activities. |
| Local businesses | Discover locally grown products and potential sources for seasonal orders and gifts. |
| Community organisations | Explore ways to coordinate donated produce with food support priorities. |
| Liwa and the wider Al Dhafra region | Strengthen connections around agricultural heritage, local food and farm visits. |

The landing page shows counts recorded by the server (demo sessions started, harvests shared, produce allocated to giving, tester ratings). Demo figures come from sandboxes with fictional farms. The benefits above remain intended outcomes.

## Tested by real people

Two friends of the team tested Liwa Roots in December 2026, in separate demo sessions on a desktop. Each completed all 6 tasks across the member and farmer sides.

| | Tester 1 | Tester 2 |
| --- | --- | --- |
| Tasks completed | 6 of 6 | 6 of 6 |
| Project followed | Desert fig, saved with an Arabic name | Medjool palm |
| Demo order | AED 65 Sidr blossom honey, farm collection | AED 35 Khalas dates, home delivery |
| Order updates seen by the member | Processing | Processing, then Completed |
| Farm visit | One guest; the request reached the farm | Two guests; confirmed by the farm |

**What we changed:** Arabic project names now display correctly, the label reads “1 guest”, and home delivery asks for an address and a contact. We then added the same address step to harvest shares.

**Not tested yet:** a full run on a real phone, and use by a real farm. The orders were demos and no payment was taken.

## Screenshots

Captured from the production build of the working prototype. The harvest request shown below was created through the Member Portal in the same session.

| Public experience | |
| --- | --- |
| **Storytelling landing page**<br>![Liwa Roots landing page with the animated 3D farm](docs/screenshots/landing.webp) | **Interactive farm map**<br>![3D farm map rendered from the project's own model, with the Sunrise palm selected](docs/screenshots/map.webp) |
| **Public marketplace**<br>![Farm shop with a photo header, colour-coded category chips and product cards with illustrative photos](docs/screenshots/marketplace.webp) | **Digital Farm Passport**<br>![Sunrise passport with project details, seasonal cycle and care notes](docs/screenshots/passport.webp) |

| Member and farmer experience | |
| --- | --- |
| **Member Dashboard**<br>![Personalised Member overview with 3D quick links, project and harvest summaries](docs/screenshots/member.webp) | **My Harvest**<br>![Ready Khalas dates and Sidr honey batches in the Member harvest catalogue](docs/screenshots/member-harvest.webp) |
| **Farmer Dashboard**<br>![Farmer daily cockpit with a greeting, the farm photo and today's to-dos as action cards with 3D pictures](docs/screenshots/farmer.webp) | **Harvest & Giving**<br>![Farmer harvest request showing separate family and community allocations](docs/screenshots/farmer-harvest.webp) |

## Technology stack

- **React and TypeScript** for typed interface components, set in self-hosted **Plus Jakarta Sans** (SIL Open Font License). **Vite** for development and the static build. Relative asset paths and hash routing support GitHub Pages and direct links.
- **Node.js 22, Hono and TypeScript** for the API in `server/`, with **zod** validation on every request.
- **SQLite** (better-sqlite3, WAL mode) with numbered SQL migrations.
- **Server-sent events** for live updates, **Vitest** for business-rule and flow tests, and a **Docker** image for deployment.
- **GitHub Actions and GitHub Pages** for building and publishing the frontend.

| Path | Purpose |
| --- | --- |
| `src/pages/` | Public, Member and Farmer route views |
| `src/components/` | Shared UI, workflows and account screens (`Account.tsx`) |
| `src/api/` | Typed API client and session storage |
| `src/data/` | Server-backed store (`useDemo.ts`), fixtures and harvest lifecycle helpers |
| `src/styles/` | Design tokens and responsive layouts |
| `server/src/` | API routes, business rules, auth, events and seeding |
| `server/migrations/` | Database schema |
| `server/test/` | API and rule tests |
| `public/` | Local images, Oasis mark and `CNAME` |
| `docs/` | Project decisions, image provenance and screenshots |

## Architecture

```mermaid
flowchart LR
    Browser["React app (GitHub Pages)"] -->|"HTTPS JSON + bearer token"| API["Hono API (Docker)"]
    API -->|"Server-sent events: change"| Browser
    API --> DB[("SQLite /data/liwaroots.db")]
```

- Every write goes through an intent endpoint (allocate a harvest, advance an order, book a visit). The server checks the role, the farm and the current status, then returns the new state. The browser never edits shared data directly.
- Status changes carry the status the user saw. If someone else moved it first, the server answers 409 and the screen refreshes instead of overwriting their change.
- Each workspace has its own event channel. After a change, every open screen in that workspace refetches its state within a fraction of a second.
- Passwords are hashed with scrypt. Sessions are random 32-byte tokens; only their SHA-256 hash is stored, and they expire after 30 days. Sign-in, sign-up and demo creation are rate limited.
- Money is stored as integer fils and weights as integer grams. Prices always come from the server.

## API overview

Full schema at `/openapi.json`, interactive docs at `/docs`. All mutations return `{ state }`; errors are `{ error: { code, message } }`.

| Area | Endpoints |
| --- | --- |
| Health | `GET /health` |
| Sessions | `POST /api/auth/demo`, `POST /api/auth/demo/share`, `POST /api/auth/join`, `POST /api/auth/signup`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/me`, `PATCH /api/me` |
| State and live updates | `GET /api/state`, `GET /api/events?token=` (SSE) |
| Member | `POST /api/memberships`, `POST /api/harvests/:id/allocate`, `POST /api/orders`, `PUT`/`DELETE /api/bookings/:experienceId`, `PUT /api/votes/:topic` |
| Farmer | `PATCH /api/farm/settings`, `POST /api/farm/updates`, `POST`/`PATCH /api/projects`, `POST`/`PATCH /api/harvests`, `POST /api/harvests/:id/fulfilment/advance`, `PATCH /api/harvests/:id/donation`, `POST /api/harvests/:id/donation/advance`, `POST`/`PATCH /api/listings`, `POST /api/orders/:id/advance`, `POST /api/experiences/:id/advance` |
| Public | `GET /api/public/marketplace`, `POST /api/public/orders`, `GET /api/public/impact`, `POST /api/feedback` |

## Demo sandboxes and the live network

| | Demo sandbox | Live network |
| --- | --- | --- |
| How to start | **Quick demo**, or open `#/member` or `#/farmer` | **Create account** or **Sign in** on `#/login` |
| Data | A private copy of the three fictional farms, projects, harvests and orders | Real accounts; three illustrative farms are seeded and labelled as fictional |
| Roles | One member and one grower who manages all sandbox farms; switch in place or scan the QR code on another device | Members join freely; growers need the farmer invite code and manage only their own farm |
| Lifetime | Saved on the server for 7 days, then deleted | Permanent |
| Badge | “Demo sandbox · until …” | “Live network” |

Aggregate counts (sandboxes created, harvests shared, feedback ratings) are kept after a sandbox is deleted so the impact figures stay honest.

## Running locally

Use Node.js 22.12 or newer. Start the API first:

```sh
cd server
cp .env.example .env   # then set FARMER_INVITE_CODE
npm ci
npm run dev            # http://localhost:8787, docs at /docs
```

In a second terminal, start the frontend. In development it calls `http://localhost:8787` unless `VITE_API_URL` is set.

```sh
npm ci
npm run dev
```

Validate both parts:

```sh
npm run typecheck && npm run build
cd server && npm test && npm run typecheck && npm run build
```

Build and run the API container (the filesystem can be read-only apart from `/data` and `/tmp`):

```sh
cd server
docker build -t liwaroots-api .
docker run -p 8787:8787 -v liwaroots-data:/data -e FARMER_INVITE_CODE=change-me liwaroots-api
```

### Environment variables (API)

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `8787` | HTTP port |
| `DATABASE_PATH` | `./data/liwaroots.db` (`/data/liwaroots.db` in Docker) | SQLite file |
| `CORS_ORIGINS` | `https://tatweer.pagik.eu,http://localhost:5173,http://localhost:4173` | Allowed browser origins, comma-separated |
| `FARMER_INVITE_CODE` | none | Required for farmer sign-up; farmer sign-up is closed when unset |
| `PUBLIC_APP_URL` | `https://tatweer.pagik.eu` | Base for the QR and share links |
| `TRUST_PROXY` | `0` | Set to `1` behind a load balancer so rate limits use the first `X-Forwarded-For` address |

The frontend reads `VITE_API_URL` at build time. The Pages workflow passes the repository variable `vars.VITE_API_URL`.

The frontend build output is `dist/`. A push to `main` in this repository builds and publishes the site through GitHub Pages. The configured custom domain is `tatweer.pagik.eu`.

## Demonstration guide

No credentials are required. Best with a laptop and a phone.

1. On the [landing page](https://tatweer.pagik.eu), explore the ecosystem and select **Sunrise** on the farm map. Open its passport. The **Community impact** section shows live figures from the server.
2. Choose **Member demo**. A private sandbox is created in a second. Open **My Harvest**, collect the ready Khalas date batch, choose **50/50**, select delivery or collection, and confirm.
3. Choose **Open on another device** at the top of the portal and scan the QR code with a phone. The phone opens the **Farmer** side of the same sandbox. (Or use **Switch to farmer** in the sidebar.)
4. On the phone, open **Harvest & Giving** and start the family fulfilment for Sunrise. The laptop updates by itself.
5. In **Donation coordination**, choose the route for the donated share, start distribution and confirm it.
6. Back on the laptop, **My Orders** shows fulfilment and **My Impact** separates produce allocated to giving from produce distributed. Reload the page: everything is still there.
7. Try the **Public marketplace**, a **Farm visit** booking (the farmer confirms it) and **Community voting**, then leave a rating in the feedback box.

## Prototype limitations

- The three seeded farms and their records are fictional and labelled as such. [docs/ASSETS.md](docs/ASSETS.md) records where each picture comes from.
- No online payment is collected: marketplace orders are paid to the farm at collection or delivery, membership fees are shown but not charged, and no financial returns are offered.
- Delivery and donation distribution are recorded when the farm confirms them; in demo sandboxes they are simulated. No real logistics or charity partner is integrated yet.
- There is no email verification or password reset yet. Farmer sign-up is gated by an invite code.
- An operational pilot would require farmer validation, operational agreements and authorised community partnerships.

## Future roadmap

Subject to pilot validation, potential next steps are farmer onboarding, email verification and password reset, photo uploads for care notes, payments, and delivery logistics. Further work could include authorised charitable and educational partnerships, Arabic and English localisation, and a pilot programme in Liwa.

## Team and acknowledgements

Created by the Liwa Roots project team for **Tatweer Hackathon, Edition 2**, **Track 2: Community**. The [repository history](https://github.com/m4hdhi/liwaroots/commits/main/) records code contributions.

See the [project plan](docs/PLAN.md), [feature scope](docs/FEATURES.md), [design direction](docs/DESIGN.md), [image provenance](docs/ASSETS.md), [decision log](docs/DECISIONS.md) and [release validation](docs/PROGRESS.md).
