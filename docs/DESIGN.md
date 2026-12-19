# Design direction

**Status:** Release candidate v1.0.

## Identity
Liwa Roots uses the Oasis mark, a minimalist palm, sun and dunes. The navigation and favicon use the same SVG.
Natural, warm, editorial, contemporary. Inspired by Liwa's golden dunes and green date palm groves; no claim of official branding.

## Colour tokens
| Token | HEX | Role |
|---|---|---|
| Ivory | #F7F3EB | Base surface |
| Sand | #E5D2AE | Secondary surface |
| Dune | #C49A61 | Decorative accent |
| Clay | #A96840 | Secondary accent |
| Palm | #496247 | Primary accent |
| Oasis | #25382C | Dark text and primary surfaces |

Ivory and sand are the primary surfaces, with Oasis for normal text and primary controls.

Lively accents (added 19 December 2026) sit on top of the warm base. Each has a strong colour for fills and 3D props, a soft one for backgrounds and chips, and an ink one for coloured text (WCAG AA on white and on its soft colour). They are used consistently for category chips, card tops, stat bars, empty states and the 3D pictures.

| Accent | Strong | Soft | Ink | Typical use |
|---|---|---|---|---|
| Date orange (`--date`) | #E08A3C | #FBE8D3 | #8A4410 | Dates, orders, harvest |
| Palm green (`--leaf`) | #4F9A52 | #E2F1DF | #2C6630 | Palms, plants, fresh produce, family share |
| Sky blue (`--sky`) | #4AA3C9 | #DCF0F8 | #1D5F7C | Visits, families, schools |
| Pomegranate red (`--pom`) | #C8443F | #F8E0DE | #9A2C28 | Giving, events, fruit |
| Honey yellow (`--honey`) | #F2B632 | #FDF1D0 | #765200 | Honey, pantry, bees |

Flat line icons stay only in navigation and buttons. Cards, empty states and step visuals use still 3D pictures from `public/images/3d/` (see `docs/ASSETS.md`).

## Typography
- One family for display and interface text: **Plus Jakarta Sans** (variable, weights 200–800), self-hosted through `@fontsource-variable/plus-jakarta-sans` and imported in `src/main.tsx`. No font is loaded from a third-party server. License: SIL Open Font License 1.1.
- Tokens: `--sans` and `--display` in `src/styles/main.css`.
- Headings (`h1`, `h2`, `h3`) are set in capital letters with CSS `text-transform: uppercase` (the markup stays in normal case, so screen readers read words, not letters), weight 800, letter-spacing about 0.015em, line-height 1.05. Short card labels that act as titles (photo tiles, legends, empty states, market steps) follow the same style.
- Sizes are clamped so long headlines fit: no overflow from 320 px, at most four lines on phones.
- Body text, buttons, labels, prices and numbers stay in normal case, 16 px or larger body text, line-height 1.6.
- The brand mark keeps its normal case ("Liwa Roots") in the same family at weight 750, so the logo lockup stays readable and does not read as a heading.

## Guided tour
- `src/components/Tour.tsx` is the reusable tour: dimmed page with a moving cut-out around the current step (transform and size, about 320 ms), a step card with a small animated frame (a floating 3D still, a slow photo zoom or 3D stills appearing one by one), "2 of 7" progress with dots, Back, Next and Skip. The steps and the first-visit offers live in `src/components/tours.tsx`.
- Home: a welcome panel ("New to Liwa Roots?", "Take the tour" / "Skip tour") appears about one second after the 3D hero draws on the first visit; on phones it is a bottom sheet below the headline. Seven steps: the idea, the farm visit film, follow a palm, share the harvest, the marketplace, members and farmers, try it (with "Member demo" and "Farmer demo"). "Take a tour" in the site header (an icon button on small phones) restarts it from any public page.
- Portals: the first time a demo session opens the Member or the Farmer portal, a small offer ("Take a quick tour" / "Skip") leads to five steps on the main sidebar areas; on phones the menu opens and the steps point at it. A "Tour" button in the portal header restarts it.
- Behaviour: `role="dialog"` named after the tour and step, focus moves into the card and stays there, Esc skips, Left and Right arrows go back and next, steps whose target is missing are skipped, the tour closes when the route changes. With reduced motion there is no movement and scrolling is instant.
- Choices are stored per browser in `localStorage`: `liwaroots.tour.home`, `liwaroots.tour.member-portal`, `liwaroots.tour.farmer-portal` (value `done` or `skipped`). Remove these keys to see the offers again.

## Landing page
Keep the original oasis hero. Alternate full-width photo crops, editorial text, split layouts and interactive previews. Use dune-shaped edges on selected sections. The six feature cards link to story sections. Use Intersection Observer for one-time CSS reveals, with reduced motion disabling the reveals and smooth scroll.

Use the reusable `StoryImage` figure for additional local WebP assets. Keep the original oasis image in the hero. Use distinct editorial photographs for the story and separate Family and Education membership cards. Photos are generated illustrations, with prompts and provenance recorded in ASSETS.md. The passport photo illustrates a date crop rather than the selected fictional plant.

## Portals
Shared design system with desktop sidebar, mobile navigation, cards, tables and consistent forms. Prioritize clear labels, keyboard focus, readable typography and meaningful empty/demo states.

## Assets
Use original or appropriately licensed photographs/illustrations. Record source, license and relevant attribution in `docs/ASSETS.md` when assets are introduced. Clearly distinguish illustrative imagery from real farm records.

## Member Portal v2

Use a photographic welcome banner, grouped navigation, a concise summary of available harvest and activity, and image-led project and visit cards. Use project-specific photos and care vocabulary in passports. The landing story retains its existing sections and adds a compact ecosystem introduction.

## Farmer Portal Lite

Use an ivory and sand overview with one farm photograph and four essential figures. Show projects as concise records with one representative farm image. Use product photography where it helps identify harvest requests. Visits and memberships are text-led to keep status and actions easy to scan.
