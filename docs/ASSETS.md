# Asset provenance

| Asset | Source | Use |
|---|---|---|
| `public/images/liwa-oasis.webp` | Original image generated for Liwa Roots using the built-in OpenAI image generation tool. Converted to WebP locally. | Illustrative Liwa Oasis panorama for landing hero and story crops, illustrative passport image, login and portal banners. It depicts no verified participating farm. |

## Generation prompt

> Photorealistic editorial travel photograph for an agricultural website, ultrawide landscape panorama of Liwa Oasis in Abu Dhabi. Elevated view across tall dense dark green date palm groves in the lower half, immense layered golden dunes glowing in late afternoon in the middle distance, gentle diffuse warm haze. A small unpaved path among palms. Cinematic and natural with realistic foliage, olive greens, warm ochres and amber light. Deeply shaded grove across bottom and left for overlaying white website text separately. No people, buildings, lettering, borders or logos.

## Landing v3 photographs

All nine photographs were generated with the built-in OpenAI image generation tool and converted to WebP at 1200 pixels wide. They illustrate UAE farm life and depict no verified participating farms, growers or transactions.

| Asset in `public/images/` | Subject requested |
|---|---|
| `mission-farmer.webp` | An Emirati grower in simple light work clothes examining an irrigation line in a date palm grove, candid waist-up portrait, shaded palms and sunlit dune beyond. |
| `membership-palm.webp` | A single majestic mature date palm with amber date clusters, full plant visible among sandy orchard rows, gentle early sunlight. |
| `membership-family.webp` | A family with two adults and a child walking together down a date palm farm row, viewed from behind, relaxed everyday clothes suitable for the UAE, long warm shadows. |
| `membership-education.webp` | Small group of students with a female agricultural educator observing a date palm seedling at an outdoor farm learning table, candid and realistic, shaded orchard background. |
| `plant-passport.webp` | Detailed close-up botanical photograph of a developing amber date cluster on a date palm, crisp botanical textures and subtle blur, sandy orchard light. |
| `marketplace-products.webp` | Still life of fresh figs, Khalas dates and a glass jar of honey on woven palm mats and warm limestone, an unbranded box of orchard produce, soft daylight. |
| `community-giving.webp` | Two farm workers' hands packing ripe dates into plain cardboard produce boxes on a wooden farm table, shaded shelter and dusty warm daylight, no labels, no visible faces. |
| `farm-experience.webp` | A grower leading a small group on a guided walk down a working date palm grove, unpaved path at late afternoon, environmental wide shot. |
| `community-tasting.webp` | Outdoor farm tasting table with a small group of adults talking and sampling dates and fruit, plates and tea beneath palms, warm natural light, documentary shot. |

The common prompt prefix for each subject was:

> Original photorealistic editorial photograph for Liwa Roots, fictional Liwa Oasis inspired farm in the UAE. Warm natural light, golden sand, olive green date palms, realistic details and documentary color grading. Landscape 3:2 editorial framing with a clear central subject. No lettering, logos, watermarks or borders.

## Member Portal v2 photographs

These fictional agricultural illustrations were generated with the built-in OpenAI image generation tool and converted to 1200 × 800 WebP. Crop and date labels describe the illustrative subject.

| Asset in `public/images/` | Subject requested |
|---|---|
| `barhi.webp` | A compact bunch of round golden-yellow Barhi dates hanging from a date palm. |
| `dabbas.webp` | A dense cluster of small amber-brown Dabbas dates on a date palm, field portrait. |
| `lulu.webp` | A date palm bunch with dark ripe Lulu dates, isolated by soft background blur. |
| `khenaizi.webp` | A date palm bunch with deep red and burgundy Khenaizi dates and pale stems. |
| `orchard.webp` | A fig, pomegranate and citrus orchard on a fictional Liwa farm, low trees and visible ripe pomegranates in the foreground. |
| `beehive.webp` | A beekeeper in a full protective veil inspecting a wooden honeycomb frame beside a hive in a shaded UAE farm apiary. |
| `greenhouse.webp` | View down a small UAE farm greenhouse with productive rows of tomatoes and cucumbers. |
| `herbs.webp` | Healthy mint and basil in low sandy raised beds in a UAE oasis farm, drip tubing and palms in the background. |
| `seedling.webp` | A young date palm seedling just planted in sandy soil, a gardener's gloved hands tending the base. |
| `honey.webp` | A small unlabelled jar of amber Sidr honey next to a cut honeycomb on a farm table in a shaded UAE oasis apiary. |
| `medjool.webp` | Long plump glossy brown Medjool dates hanging on their stems on a date palm in a UAE oasis orchard. |

Common prompt prefix:

> Photorealistic editorial landscape photograph, 3:2 crop, warm natural daylight, golden sand and olive greens, fictional Liwa Oasis UAE farm. No lettering, branding or watermarks.

## Logo, banner and film

Added 16 December 2026. The team generated the picture, logo and film with AI tools, from prompts written for this project. They show a fictional farm and no real people or place.

| Asset | Source | Use |
|---|---|---|
| `public/oasis-mark.svg`, `public/oasis-mark-light.svg`, `public/favicon.svg` | AI-generated logo, traced to vector curves for this project. It replaces the earlier palm and dunes mark. | A date palm whose roots become people. The light version is for dark backgrounds, and the browser icon switches between both. |
| `public/images/farm-visit.webp` | AI-generated picture, cropped to 16:9 | Still picture of the film. |
| `public/video/farm-visit.mp4` | AI-generated film made from the same picture, 8 seconds, no sound | Plays once on the home page, labelled "AI-generated film". |
| `public/images/share.jpg` | The same picture with the logo and headline | Preview picture for shared links. |

## README screenshots

The eight WebP files in `docs/screenshots/` were captured from the working app in Chromium at 1440 × 940 and optimised for the README (`cwebp -q 82`). The Harvest & Giving screenshot records an allocation created in the demo browser session. All eight were retaken on 2026-12-19 after the switch to Plus Jakarta Sans and capital-letter headings.

## Font

Plus Jakarta Sans (variable), © 2020 The Plus Jakarta Sans Project Authors (https://github.com/tokotype/PlusJakartaSans), licensed under the SIL Open Font License 1.1. It is bundled from the npm package `@fontsource-variable/plus-jakarta-sans` and served with the site; the license text ships in that package.

## 3D scene on the home page

| Asset | Source | Use |
|---|---|---|
| `src/three/roots-farm.ts`, `src/three/farm-kit.ts` | Original low-poly geometry built in code for Liwa Roots. No external model files are used. | Animated first screen showing a visit, a followed palm, a shared harvest and a return visit. The farm and people are fictional. |
| `three` 0.187 | Bundled dependency under the MIT licence. | Draws the 3D scene. |

## 3D pictures (stills)

Added 19 December 2026. All files in `public/images/3d/` are still renders of original low-poly models built in code for Liwa Roots with the same kit as the home scene (`src/three/farm-kit.ts`). No external model files, textures or AI image tools were used. They show a fictional farm.

| Asset in `public/images/3d/` | Model | Use |
|---|---|---|
| `farm.webp` | One block of desert with a palm grove, an orchard, herb beds, beehives and a farmhouse | Tap-a-plant farm map (home, Member projects, Farmer farm map). The plant buttons sit on the projected positions of the modelled plants. |
| `palm.webp` | Date palm with date clusters on a round sand base | Palm projects, plant details, login role, "More details" |
| `seedling.webp` | Terracotta pot with a young plant | Leaf/seedling projects, community crop vote |
| `dates.webp` | Wooden crate of dates with a label | Orders, harvest, empty states |
| `honey.webp` | Honey jar with honeycomb and dipper | Community vote on the next farm product |
| `beehive.webp` | Three-box beehive with bees | Beehive projects, "Who could benefit" |
| `family.webp` | A visiting family with a basket of dates | Visits, family fulfilment, marketplace step 3, login role |
| `gate.webp` | Farm gate between two palms | Education/school tiles, marketplace collection, closing call to action |
| `calendar.webp` | Desk calendar with a visit ticket | Visits and events, empty booking states |
| `gift.webp` | Gift crate with dates, honey and a ribbon | Giving, donations, marketplace step 2 |
| `fruit.webp` | Bowl of pomegranates, figs and citrus | Fruit projects, community vote |

Each model has a full version (640 × 640, or 1384 × 1042 for the farm) and a `-sm` version (192 × 192) for icon tiles. To render them again: run the dev server, open `tools/render-3d/index.html?prop=<name>&w=640&h=640` (or `prop=farm&w=2000&h=1250`) in a browser, screenshot the canvas with a transparent background, crop to the visible model and convert with `cwebp -q 80 -alpha_q 85`. The tool folder is not part of the production build. The page prints the farm's plant positions, which are stored as percentages in `src/data/story.ts`.
