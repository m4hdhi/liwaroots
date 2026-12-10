# Feature scope

All features below are simulated frontend experiences. The MVP includes the core demo and the supporting views listed below.

| Area | Page or feature | Priority |
|---|---|---|
| Public | Landing: mission, membership, marketplace, visits, giving, club, corporate partnerships | P0 |
| Public | Demo login: Member / Farmer role selection and one Login button | P0 |
| Member | Overview, activity and upcoming events | P0 |
| Member | My Memberships and digital plant passports with farm updates | P0 |
| Member | Plant catalog: filter by farm and crop and choose a plant | P0 |
| Member | My Harvest: allocate between delivery and community giving | P0 |
| Member | Marketplace and My Orders | P1 |
| Member | Farm Experiences, Community Club, My Impact | P1 |
| Farmer | Overview, Plants & Palms, Members | P0 |
| Farmer | Farm Updates, Harvest Management | P0 |
| Farmer | Products, Orders, Experiences, Revenue | P1 |

## Primary demo flow
Landing → Login → Member Overview → Plant passports → Khalas palm → My Harvest → choose split → confirm simulated allocation. For the farmer: Login → Farm Overview → Plants & Palms → related harvest and member data.

## Interaction rules
Navigation, tabs, filters, selectors, dialogs and the allocation slider can use mock state. All confirmations explicitly indicate simulation. No real form submission, password collection, payment or donation processing. Use consistent IDs and data across portals; optional browser-only persistence must not imply a shared live database.

## Outside current scope
Production services, verified real partners, operational donation compliance, live harvest tracking, real inventory and logistics. Arabic/RTL and additional roles are future considerations unless approved for the demo.

## Membership options

Choose Monthly or Annual and a full plant, shared plant, multiple plants, new planting or standalone Community Club membership. The catalog covers the demo farms and crops. Memberships support custom labels and gifts and include family access. Gift creation uses fictional labels and collects no recipient details. Members can change the personal use and community giving split for each ready, enrolled harvest.
