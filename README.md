<img src="public/oasis-mark.svg" alt="Liwa Roots Oasis mark" width="68" />

# Liwa Roots

**Rooted in Liwa. Growing Together.**

**Tatweer Hackathon, Edition 2 · Track 2: Community**<br>
Liwa Oasis, Al Dhafra, Abu Dhabi, UAE

[**Open the live demo**](https://tatweer.pagik.eu) · [Try the public marketplace](https://tatweer.pagik.eu/#/marketplace) · [Follow the judge walkthrough](#demonstration-guide)

Liwa Roots is a frontend prototype for an agricultural community in Liwa. Families can follow the progress of a farm project, receive or donate a share of available produce, and visit the farm. Growers can share updates and coordinate the simulated harvest from allocation to fulfilment.

![Illustrative view of date palm groves and golden dunes at Liwa Oasis](public/images/liwa-oasis.webp)

## Contents

- [The problem](#the-problem)
- [Our solution](#our-solution)
- [Agricultural ecosystem](#agricultural-ecosystem)
- [How it works](#how-it-works)
- [Membership programmes](#membership-programmes)
- [Community giving model](#community-giving-model)
- [Platform features](#platform-features)
- [Community impact](#community-impact)
- [Screenshots](#screenshots)
- [Technology stack](#technology-stack)
- [Running locally](#running-locally)
- [Demonstration guide](#demonstration-guide)
- [Prototype limitations](#prototype-limitations)
- [Future roadmap](#future-roadmap)
- [Team and acknowledgements](#team-and-acknowledgements)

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
5. Choose family use or community giving, or split the batch between the two. Select simulated home delivery or farm collection for any family share.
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

Family fulfilment and donation distribution progress independently in the demo. **My Impact** records a donation as distributed only after simulated distribution is confirmed.

## Platform features

| Area | What works in the demo |
| --- | --- |
| Public experience | Editorial landing page, interactive farm map, sample passport, harvest split preview and community poll |
| Digital Farm Passports | Project identity, crop or production type, location, care notes, seasonal cycle and farm updates |
| Public marketplace | Product filtering, shared cart and simulated guest checkout |
| Member Portal | Personal overview, project catalogue, Family and Education enrolment, harvest allocation, fulfilment history and impact totals |
| Farmer Portal Lite | Overview, My Farm, Members, Harvest & Giving, and Farm Visits |
| Farm operations | Project and care edits, harvest batch preparation, independent family fulfilment and donation coordination |
| Visits and community | Simulated booking requests and confirmations, guided activities, tastings, and crop and product voting |

## Community impact

| Group | Intended benefit |
| --- | --- |
| Local farmers | Build repeat relationships with households and discover additional demand for seasonal produce. |
| Families | Learn how food is grown and participate in farm activities together. |
| Students and educational institutions | Connect classroom learning with guided excursions and hands-on agricultural activities. |
| Local businesses | Discover locally grown products and potential sources for seasonal orders and gifts. |
| Community organisations | Explore ways to coordinate donated produce with food support priorities. |
| Liwa and the wider Al Dhafra region | Strengthen connections around agricultural heritage, local food and farm visits. |

The impact view reports activity performed in the simulation. These benefits remain intended outcomes.

## Screenshots

Captured from the production build of the working prototype. The harvest request shown below was created through the Member Portal in the same session.

| Public experience | |
| --- | --- |
| **Storytelling landing page**<br>![Liwa Roots landing page with the oasis hero](docs/screenshots/landing.webp) | **Interactive farm map**<br>![Isometric demo farm map with the Sunrise palm selected](docs/screenshots/map.webp) |
| **Public marketplace**<br>![Browsable product catalogue and guest shopping cart](docs/screenshots/marketplace.webp) | **Digital Farm Passport**<br>![Sunrise passport with project details, seasonal cycle and care notes](docs/screenshots/passport.webp) |

| Member and farmer experience | |
| --- | --- |
| **Member Dashboard**<br>![Personalised Member overview with project and harvest summaries](docs/screenshots/member.webp) | **My Harvest**<br>![Ready Khalas dates and Sidr honey batches in the Member harvest catalogue](docs/screenshots/member-harvest.webp) |
| **Farmer Dashboard**<br>![Farmer Portal Lite dashboard with photo, summary figures and five navigation destinations](docs/screenshots/farmer.webp) | **Harvest & Giving**<br>![Farmer harvest request showing separate family and community allocations](docs/screenshots/farmer-harvest.webp) |

## Technology stack

- **React and TypeScript** for typed interface components and demo state.
- **Vite** for development and the static production build. Relative asset paths and hash routing support GitHub Pages and direct links.
- **CSS, SVG and local WebP assets** for the responsive interface, Oasis mark, farm map and imagery.
- **GitHub Actions and GitHub Pages** for building and publishing the static site.

The app is frontend-only. Both portals and the public marketplace share simulated data in the current browser tab. Farm edits, orders, booking confirmations and harvest outcomes can be seen across roles during the same session.

| Path | Purpose |
| --- | --- |
| `src/pages/` | Public, Member and Farmer route views |
| `src/components/` | Shared UI and demo workflows |
| `src/data/` | Fictional records, shared state and harvest lifecycle |
| `src/styles/` | Design tokens and responsive layouts |
| `public/` | Local images, Oasis mark and `CNAME` |
| `docs/` | Project decisions, image provenance and screenshots |

## Running locally

Use Node.js 22.12 or newer.

```sh
npm ci
npm run dev
```

Validate and preview the production build.

```sh
npm run typecheck
npm run build
npm run preview
```

The build output is `dist/`. For contributors, `origin` is the team repository and `preview` is the deployment repository. The Pages jobs publish only from the preview repository’s `main` branch. The configured custom domain is `tatweer.pagik.eu`.

## Demonstration guide

No real credentials are required. Keep the journey in one browser tab so the Member and Farmer roles share the same demo state.

1. On the [landing page](https://tatweer.pagik.eu), explore the ecosystem and select **Sunrise** on the farm map. Open its passport.
2. Choose **Open demo → Member → My Harvest**. Collect the ready Khalas date batch, choose **50/50**, select delivery or collection, and confirm.
3. Choose **Switch demo role → Farmer → Harvest & Giving**. At **Dune & Date Farm**, start and complete the family fulfilment for Sunrise.
4. In **Donation coordination**, choose the route for the donated share, start distribution and confirm simulated distribution.
5. Switch back to Member. **My Orders** shows fulfilment. **My Impact** shows the personal harvest received and separates produce allocated to giving from produce distributed in the simulation.

## Prototype limitations

- Farms, accounts, memberships, orders, bookings and donations are fictional or simulated. Farm photography is generated illustration. Screenshots show the actual prototype.
- The demo does not collect payments, transfer funds, provide financial returns or perform real logistics. It has no production authentication or backend.
- Reloading the page restores the sample data. There is no persistence across tabs, devices or sessions.
- An operational pilot would require farmer validation, permissions, operational agreements and authorised community partnerships.

## Future roadmap

Subject to pilot validation, potential next steps are farmer onboarding, a backend and secure authentication, live agricultural project tracking, payments, and delivery logistics. Further work could include authorised charitable and educational partnerships, Arabic and English localisation, and a pilot programme in Liwa.

## Team and acknowledgements

Created by the Liwa Roots project team for **Tatweer Hackathon, Edition 2**, **Track 2: Community**. The [repository history](https://github.com/m4hdhi/liwaroots/commits/main/) records code contributions.

See the [project plan](docs/PLAN.md), [feature scope](docs/FEATURES.md), [design direction](docs/DESIGN.md), [image provenance](docs/ASSETS.md), [decision log](docs/DECISIONS.md) and [release validation](docs/PROGRESS.md).
