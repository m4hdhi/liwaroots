# Liwa Roots

Tatweer Hackathon | Track 2: Community

An interactive frontend concept connecting Liwa farms and communities through farm memberships, harvest sharing, local products and agricultural experiences.

## Status
Interactive frontend MVP with fictional farms, accounts and transactions. Demo actions are stored in memory for the current tab and reset on refresh.

## Run locally

Use Node 22.12 or newer.

```sh
npm ci
npm run dev
```

Run `npm run typecheck`, `npm run build` and `npm run preview` to validate and inspect the production build.

## Demo walkthrough

1. Explore the landing story, select a plant on the illustrated farm map, try the family/community harvest split, or try a public marketplace purchase at `/#/marketplace`. Choose the Member demo for the account walkthrough.
2. Open **My Farm Projects** and view the Khalas palm or beehive passport, then use **My harvest** to choose and confirm an allocation.
3. Try a membership from the catalog, add a product to the cart, or book a fictional farm visit.
4. Switch to Farmer. Open **Harvest management** to see the allocation, or use **Farm updates** to publish a note that appears in the member’s plant passport.

## Repositories and GitHub Pages

| Remote | Repository | Role |
|---|---|---|
| `origin` | `m4hdhi/liwaroots` | Team repository |
| `preview` | `icymust/tatweer-track2` | Private preview source and Pages deployment |

The Pages workflow runs on pushes to `main` and supports manual dispatch from `main` in the preview repository. Repository and branch conditions gate both jobs. Vite uses a relative asset base so the build also works under the GitHub Pages project path.

In the preview repository, enable **Settings → Pages → Source → GitHub Actions** and set the custom domain to `tatweer.pagik.eu`. Pages for a private repository requires an eligible GitHub plan. Confirm that the DNS CNAME points to `icymust.github.io`. Once Pages is configured, rerun **Publish Liwa Roots to GitHub Pages** if the first push arrived before setup. Verify HTTPS and direct hash routes including `/#/member/passport/DD-017` and `/#/farmer/harvest`.

`public/CNAME` is copied into the build. With a custom Actions workflow, GitHub uses the domain configured in Pages settings.

## Documentation
- [Concept](docs/CONCEPT.md)
- [Implementation plan](docs/PLAN.md)
- [Design direction](docs/DESIGN.md)
- [Image provenance](docs/ASSETS.md)
- [Features](docs/FEATURES.md)
- [Decisions](docs/DECISIONS.md)
- [Progress](docs/PROGRESS.md)

Target preview: https://tatweer.pagik.eu (not yet verified).
