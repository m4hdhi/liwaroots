# Feature scope

All features below are simulated frontend experiences. The release candidate includes the core demo and supporting views below.

| Area | Page or feature | Priority |
|---|---|---|
| Public | Landing story: mission, memberships and programmes, farm map, digital passport, harvest split, marketplace, visits, club, impact and demo entry | P0 |
| Public | Public marketplace at `/#/marketplace` with shared catalogue, filtering and simulated checkout without login | P0 |
| Public | Demo login: Member / Farmer role selection and one Login button | P0 |
| Member | Overview, activity and upcoming events | P0 |
| Member | My Membership, My Farm Projects and Digital Farm Passports | P0 |
| Member | Project Catalog with farm, category, crop and variety filters | P0 |
| Member | My Harvest: allocate between family use and community giving, then choose delivery or farm collection | P0 |
| Member | My Orders and harvest fulfilment history | P1 |
| Member | Farm Experiences, Community Club, My Impact | P1 |
| Farmer | Overview, My Farm, Members, Harvest & Giving and Farm Visits | P0 |
| Farmer | Prior operations views retained by direct link | P1 |

## Primary demo flow
Landing ecosystem → map → digital passport → Member → My Harvest → confirm allocation → Farmer → Harvest & Giving → complete family fulfilment and confirm simulated distribution → Member → My Orders and My Impact.

## Interaction rules
Navigation, tabs, filters, selectors, dialogs and the allocation slider can use mock state. All confirmations explicitly indicate simulation. No real form submission, password collection, payment or donation processing. Use consistent IDs and data across portals; optional browser-only persistence must not imply a shared live database.

## Outside current scope
Production services, verified real partners, operational donation compliance, live harvest tracking, real inventory and logistics. Arabic/RTL and additional roles are future considerations unless approved for the demo.

## Membership options

Family Membership serves individuals and families with monthly or annual subscriptions, plant options, personalised passports, included guided family visits by advance booking, and Community Club participation. Plant options are full, shared or multiple plants and new planting. Gift creation remains a simulated Family Membership option.

Education Membership serves students, nurseries, schools, colleges and universities through guided farm visits, agricultural learning, planting and seasonal harvesting. Organised group excursions are available by advance booking in the proposed programme.

## Public interactions

The illustrated isometric map exposes individual plant IDs and updates the selected passport. The passport shows an illustrative date palm image, farm location, health, maintenance, growing cycle and expected harvest. One harvest slider and three presets allocate the full available share between family use and community giving. A proposed flow explains how a farm or platform could coordinate distribution through authorised organisations or sell donated produce to support eligible programmes. Members receive no financial return. The club poll records one fictional choice in memory. Anyone can browse and try a simulated purchase through the public marketplace.

## Member Portal v2

- The personalised overview brings together active memberships, project progress, available harvest, allocated giving, booked visits, recent farm updates and community invitations.
- Family Membership uses monthly or annual subscriptions and project participation. Education Membership centres on activities, learning and group excursions. It carries no automatic harvest entitlement.
- Explore Farms links to a filtered catalogue. Date varieties, fruit trees, beehives, vegetable plots, herb gardens and planned plantings lead to project-specific farm passports. The grove map marks the member’s mapped projects.
- Ready Family project harvests support personal use and community giving. Home delivery and farm collection are simulated. The farm or platform manages the proposed subsequent use of donated produce.
- Separate visit, tasting and voting views cover family and educational activities, supervised demonstrations, and future crop and product votes. Settings controls the fictional greeting for the current session.

## Member Portal v3 harvest flow

- My Harvest displays separate batches for dates, honey, fruit, vegetables and herbs. Filter available, growing or allocated batches. Growing and harvesting weights are estimates.
- Collect a ready batch once, with a family and community split and simulated delivery or farm collection where relevant. My Orders lists the harvest fulfilment history separately from marketplace orders.
- The farmer can edit unallocated batches, add future batches to the same project and advance allocations from Allocated through Processing to Completed. My Impact counts personal receipt and simulated distribution only after completion.
- The Member navigation links to the public marketplace. Legacy member marketplace hashes redirect there, with the shared cart and marketplace orders retained.

## Farmer Portal v2 operations

- Farm-scoped overview and grouped navigation cover project management, household and education programmes, harvest requests, public listings, bookings, donations and reports. Farm profile text and project location notes are fictional.
- Farmer project edits, care notes, listing updates, booking confirmations and order statuses carry across the demo roles in one tab.
- Each allocated batch has independent family fulfilment and donation states. A planned donation can be divided between direct food support and a proposed marketplace channel. Processing and distribution totals advance only through their respective actions.
- Revenue charts show assumed fees and completed simulated sales. No net sale proceeds, payments or donations are transferred.

## Farmer Portal Lite

The submission demo exposes five farmer destinations: Overview, My Farm, Members, Harvest & Giving, and Farm Visits. My Farm groups project records, the map and care updates. Members shows Family and Education together. Farm Visits combines bookings and the selected farm’s calendar.

Harvest & Giving opens on member requests and shows family fulfilment and donation status side by side. Donation coordination and farm-batch preparation are on the same page. Older project, map, update, education, donation and event links redirect into the corresponding Lite view. Commerce, analytics and settings remain available by their existing direct routes.
