# Design direction

**Status:** Proposed baseline, pending refinement.

## Identity
Working name: Liwa Roots. Tagline proposal: Grow. Connect. Give back.
Natural, warm, editorial, contemporary. Inspired by Liwa's golden dunes and green date palm groves; no claim of official branding.

## Proposed tokens
| Token | HEX | Role |
|---|---|---|
| Ivory | #F7F3EB | Base surface |
| Sand | #E5D2AE | Secondary surface |
| Dune | #C49A61 | Decorative accent |
| Clay | #A96840 | Secondary accent |
| Palm | #496247 | Primary accent |
| Oasis | #25382C | Dark text and primary surfaces |

Check actual contrast before selecting text/button color pairings. Typography, final logo and asset selection remain open.

## Landing page
Keep the original oasis hero. Alternate full-width photo crops, editorial text, split layouts and interactive previews. Use dune-shaped edges on selected sections. The six feature cards link to story sections. Use Intersection Observer for one-time CSS reveals, with reduced motion disabling the reveals and smooth scroll.

Use the reusable `StoryImage` figure for additional local WebP assets. The existing illustrative oasis photograph is used for the current story views, including the passport demo. Add plant-specific imagery when suitable photographs are supplied, with provenance recorded in ASSETS.md.

## Portals
Shared design system with desktop sidebar, mobile navigation, cards, tables and consistent forms. Prioritize clear labels, keyboard focus, readable typography and meaningful empty/demo states.

## Assets
Use original or appropriately licensed photographs/illustrations. Record source, license and relevant attribution in `docs/ASSETS.md` when assets are introduced. Clearly distinguish illustrative imagery from real farm records.
