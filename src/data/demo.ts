export type Role = 'member' | 'farmer'
export type Plan = 'Full plant' | 'Shared plant' | 'Multiple plants' | 'New planting'
export type Membership = {
  id: number
  name: string
  plants: string[]
  projectNames?: Record<string, string>
  plan: Plan | 'Education activities'
  programme?: 'Family' | 'Education'
  cycle: 'Monthly' | 'Annual'
  gift: boolean
  planting?: { farm: string; crop: string }
}
export type Order = { id: number; items: { name: string; quantity: number }[]; total: number; farm: string }
export type FarmUpdate = { farm: string; title: string; message: string }
export type Harvest = { plant: string; kilos: number; status: string }

export const farms = ['Dune & Date Farm', 'Al Safa Growers', 'Sandstone Orchard']
export const crops = ['Date palm', 'Pomegranate', 'Desert fig', 'Sidr', 'Citrus']
export const plants = [
  { id: 'DD-017', name: 'Khalas palm', crop: crops[0], farm: farms[0], detail: 'A classic amber date grown in the heart of the oasis.', year: 2018, icon: 'palm' },
  { id: 'DD-026', name: 'Medjool palm', crop: crops[0], farm: farms[0], detail: 'A large, soft date with a rich caramel finish.', year: 2020, icon: 'palm' },
  { id: 'AS-011', name: 'Ruby pomegranate', crop: crops[1], farm: farms[1], detail: 'A bright autumn crop from the orchard’s western rows.', year: 2021, icon: 'fruit' },
  { id: 'SO-008', name: 'Desert fig', crop: crops[2], farm: farms[2], detail: 'A sweet fig adapted to long, dry summers.', year: 2022, icon: 'leaf' },
  { id: 'AS-021', name: 'Sidr tree', crop: crops[3], farm: farms[1], detail: 'A hardy tree with small edible fruit and fragrant flowers.', year: 2020, icon: 'leaf' },
  { id: 'SO-014', name: 'Sweet lime', crop: crops[4], farm: farms[2], detail: 'A mellow citrus harvested in the cooler months.', year: 2023, icon: 'fruit' },
] as const

export const products = [
  { id: 'dates', name: 'Khalas dates', detail: 'Soft amber dates · 500 g', category: 'Dates', farm: farms[0], price: 35, icon: 'palm' },
  { id: 'syrup', name: 'Small-batch date syrup', detail: 'Slow-reduced · 250 ml', category: 'Pantry', farm: farms[0], price: 28, icon: 'basket' },
  { id: 'figs', name: 'Orchard fig box', detail: 'Seasonal figs · 400 g', category: 'Fresh produce', farm: farms[2], price: 32, icon: 'fruit' },
  { id: 'honey', name: 'Sidr blossom honey', detail: 'Single-orchard honey · 200 g', category: 'Pantry', farm: farms[1], price: 65, icon: 'basket' },
] as const

export const experiences = [
  { id: 'grove', name: 'Golden hour grove walk', date: '19 Dec 2026', detail: 'Walk the palm rows with a grower and taste two date varieties.', farm: farms[0], capacity: 12 },
  { id: 'planting', name: 'Family planting morning', date: '26 Dec 2026', detail: 'Plant a seedling and learn how young trees get established.', farm: farms[1], capacity: 8 },
  { id: 'education', name: 'Oasis classroom excursion', date: '7 Jan 2027', detail: 'A guided group visit exploring crops, soils and greenhouse growing.', farm: farms[0], capacity: 24 },
  { id: 'harvest-visit', name: 'Seasonal orchard harvest', date: '16 Jan 2027', detail: 'Join a grower for a seasonal fruit harvest and sorting demonstration.', farm: farms[2], capacity: 12 },
  { id: 'apiary', name: 'Meet the beekeeper', date: '23 Jan 2027', detail: 'Observe a supervised colony inspection from a designated visitor area.', farm: farms[1], capacity: 8 },
  { id: 'tasting', name: 'Winter orchard tasting', date: '9 Jan 2027', detail: 'Try seasonal fruit and explore the orchard with the team.', farm: farms[2], capacity: 10 },
]

export const initialMemberships: Membership[] = [
  { id: 1, name: 'Sunrise', plants: ['DD-017'], plan: 'Full plant', cycle: 'Annual', gift: false },
  { id: 2, name: 'Golden Hive', plants: ['AS-H01'], plan: 'Shared plant', cycle: 'Monthly', gift: false },
]

export const initialUpdates: FarmUpdate[] = [
  { farm: farms[0], title: 'Khalas harvest weighed', message: 'The first boxes are sorted. Members can now set their harvest allocation.' },
  { farm: farms[1], title: 'Winter planting beds prepared', message: 'The east orchard is ready for new seedlings ahead of the family planting morning.' },
]

export const initialHarvests: Harvest[] = [
  { plant: 'DD-017', kilos: 12, status: 'Ready' },
  { plant: 'DD-026', kilos: 9, status: 'Harvesting' },
  { plant: 'AS-011', kilos: 6, status: 'Growing' },
  { plant: 'AS-H01', kilos: 2, status: 'Ready' },
]

export const initialOrders: Order[] = [
  { id: 101, items: [{ name: 'Khalas dates', quantity: 2 }], total: 70, farm: farms[0] },
]

export const money = (amount: number) => `AED ${amount.toLocaleString('en-AE')}`
