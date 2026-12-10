# Design direction

**Status:** Release candidate v1.0.

## Identity
Liwa Roots uses the Oasis mark, a minimalist palm, sun and dunes. The navigation and favicon use the same SVG. Georgia is the display face and system sans-serif is used for interface text.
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
