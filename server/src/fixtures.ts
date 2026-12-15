// Fictional seed data. Mirrors src/data/{demo,projects,harvest,farm}.ts in the frontend so
// the existing interface and judge walkthrough behave identically on a fresh workspace.

export const farmNames = ['Dune & Date Farm', 'Al Safa Growers', 'Sandstone Orchard'] as const
const [f0, f1, f2] = farmNames

export const farmProfiles: Record<string, { description: string; photo: string; alt: string }> = {
  [f0]: { description: 'A fictional Liwa grove growing date varieties and greenhouse crops along the dune edge.', photo: 'mission-farmer.webp', alt: 'A grower tending a date palm grove' },
  [f1]: { description: 'An illustrative orchard and apiary linking seasonal fruit, beekeeping and guided activities.', photo: 'beehive.webp', alt: 'A beekeeper inspecting a honeycomb frame' },
  [f2]: { description: 'A fictional orchard and garden growing figs, citrus and herbs in sandy beds.', photo: 'orchard.webp', alt: 'Fruit trees in a Liwa-inspired orchard' },
}

export const categories = ['Date palm', 'Fruit tree', 'Beehive', 'Vegetable plot', 'Herb garden', 'New planting'] as const
export type Category = typeof categories[number]
export type Care = { date: string; note: string }
export type ProjectFixture = {
  id: string; name: string; category: Category; variety: string; farm: string; location: string
  description: string; photo: string; alt: string; status: string; stage: number
  careLabel: string; care: Care[]; season: string; expected: string; shared: boolean
}

const crops = ['Date palm', 'Pomegranate', 'Desert fig', 'Sidr', 'Citrus'] as const
const plants = [
  { id: 'DD-017', name: 'Khalas palm', crop: crops[0], farm: f0, detail: 'A classic amber date grown in the heart of the oasis.', icon: 'palm' },
  { id: 'DD-026', name: 'Medjool palm', crop: crops[0], farm: f0, detail: 'A large, soft date with a rich caramel finish.', icon: 'palm' },
  { id: 'AS-011', name: 'Ruby pomegranate', crop: crops[1], farm: f1, detail: 'A bright autumn crop from the orchard’s western rows.', icon: 'fruit' },
  { id: 'SO-008', name: 'Desert fig', crop: crops[2], farm: f2, detail: 'A sweet fig adapted to long, dry summers.', icon: 'leaf' },
  { id: 'AS-021', name: 'Sidr tree', crop: crops[3], farm: f1, detail: 'A hardy tree with small edible fruit and fragrant flowers.', icon: 'leaf' },
  { id: 'SO-014', name: 'Sweet lime', crop: crops[4], farm: f2, detail: 'A mellow citrus harvested in the cooler months.', icon: 'fruit' },
]

const palmCare: Care[] = [{ date: 'Feb', note: 'Drip irrigation line inspected.' }, { date: 'Mar', note: 'Spring pollination recorded.' }, { date: 'Jun', note: 'Fruit bunches checked and thinned.' }]
const orchardCare: Care[] = [{ date: 'Feb', note: 'Mulch refreshed and emitters checked.' }, { date: 'Apr', note: 'Blossom and canopy growth noted.' }]

function palm(id: string, name: string, variety: string, farm: string, photo: string, alt: string): ProjectFixture {
  return { id, name, category: 'Date palm', variety, farm, location: 'Oasis grove',
    description: `Follow a ${variety} date palm from pollination through harvest.`,
    photo, alt, status: id === 'DD-017' ? 'Harvest ready' : 'Seasonal care', stage: id === 'DD-017' ? 4 : 3,
    careLabel: 'Care history', care: palmCare, season: 'Spring pollination → summer fruit growth → late-summer or autumn harvest.',
    expected: 'Late summer to autumn, subject to farm production.', shared: true }
}

const originalProjects = plants.map((plant): ProjectFixture => {
  if (plant.icon === 'palm') return { ...palm(plant.id, plant.name, plant.name.split(' ')[0], plant.farm,
    plant.id === 'DD-017' ? 'plant-passport.webp' : 'medjool.webp',
    plant.id === 'DD-017' ? 'Amber dates growing on a palm' : 'A cluster of brown dates on a palm'), description: plant.detail }
  return { id: plant.id, name: plant.name, category: 'Fruit tree', variety: plant.crop, farm: plant.farm,
    location: 'Orchard rows', description: plant.detail, photo: 'orchard.webp', alt: 'Fruit trees in an oasis orchard',
    status: 'Growing', stage: 2, careLabel: 'Care history', care: orchardCare,
    season: 'Spring blossom → fruit development → seasonal harvest.',
    expected: plant.crop === 'Citrus' ? 'Winter, subject to production.' : 'Late summer or autumn, subject to production.', shared: true }
})

const dateVarieties = [
  { id: 'DD-041', name: 'Barhi palm', variety: 'Barhi', photo: 'barhi.webp', alt: 'Golden Barhi dates on a palm' },
  { id: 'AS-032', name: 'Dabbas palm', variety: 'Dabbas', photo: 'dabbas.webp', alt: 'Small ripe dates in a dense palm bunch' },
  { id: 'DD-053', name: 'Lulu palm', variety: 'Lulu', photo: 'lulu.webp', alt: 'Dark ripe dates hanging from a palm' },
  { id: 'SO-066', name: 'Khenaizi palm', variety: 'Khenaizi', photo: 'khenaizi.webp', alt: 'Red and burgundy dates hanging from a palm' },
]

const activityProjects: ProjectFixture[] = [
  { id: 'AS-H01', name: 'Sidr apiary hive', category: 'Beehive', variety: 'Sidr honey', farm: f1, location: 'Shaded apiary',
    description: 'Follow the beekeeper’s colony checks and seasonal honey production.', photo: 'beehive.webp', alt: 'A veiled beekeeper inspecting a honeycomb frame',
    status: 'Colony active', stage: 3, careLabel: 'Colony inspections',
    care: [{ date: 'Oct', note: 'Brood pattern and food stores observed by the beekeeper.' }, { date: 'Nov', note: 'Honey frames inspected after the Sidr bloom.' }],
    season: 'Colony build-up → Sidr bloom and forage → honey ripening → beekeeper extraction.',
    expected: 'Small-batch Sidr honey after the autumn flowering period.', shared: true },
  { id: 'DD-V01', name: 'Greenhouse tomato plot', category: 'Vegetable plot', variety: 'Tomatoes', farm: f0, location: 'South greenhouse',
    description: 'Follow a winter tomato crop from transplanting to picking.', photo: 'greenhouse.webp', alt: 'Rows of tomato plants inside a greenhouse',
    status: 'Fruit setting', stage: 3, careLabel: 'Plot care',
    care: [{ date: 'Oct', note: 'Seedlings transplanted into prepared beds.' }, { date: 'Nov', note: 'Plant supports and watering schedule checked.' }],
    season: 'Autumn transplanting → flowering and fruit set → winter picking.',
    expected: 'Winter tomatoes, subject to crop performance.', shared: false },
  { id: 'SO-G01', name: 'Mint and basil bed', category: 'Herb garden', variety: 'Mint and basil', farm: f2, location: 'Kitchen garden',
    description: 'Follow a cool-season herb bed and its recurring cuttings.', photo: 'herbs.webp', alt: 'Green herbs in low oasis farm beds',
    status: 'Leaf growth', stage: 2, careLabel: 'Bed care',
    care: [{ date: 'Nov', note: 'Beds mulched and young herbs planted.' }, { date: 'Dec', note: 'New growth and drip flow checked by the grower.' }],
    season: 'Cool-season planting → leaf growth → repeated light harvests.',
    expected: 'Fresh mint and basil when the bed is ready for cutting.', shared: false },
]

export const projects: ProjectFixture[] = [
  ...originalProjects,
  ...dateVarieties.map((item, index) => palm(item.id, item.name, item.variety, farmNames[index % farmNames.length], item.photo, item.alt)),
  ...activityProjects,
]

/** Template used when a farmer creates a project of a given category (mirrors farmer/Projects.tsx). */
export const projectTemplates: Record<Category, string> = {
  'Date palm': 'DD-017', 'Fruit tree': 'AS-011', Beehive: 'AS-H01',
  'Vegetable plot': 'DD-V01', 'Herb garden': 'SO-G01', 'New planting': 'DD-017',
}

export type HarvestFixture = { id: string; projectId: string; grams: number; status: 'Growing' | 'Harvesting' | 'Ready to collect' }
export const harvests: HarvestFixture[] = [
  { id: 'DD-017-01', projectId: 'DD-017', grams: 12000, status: 'Ready to collect' },
  { id: 'AS-H01-01', projectId: 'AS-H01', grams: 2000, status: 'Ready to collect' },
  { id: 'DD-026-01', projectId: 'DD-026', grams: 9000, status: 'Harvesting' },
  { id: 'AS-011-01', projectId: 'AS-011', grams: 6000, status: 'Growing' },
  { id: 'DD-V01-01', projectId: 'DD-V01', grams: 4500, status: 'Growing' },
  { id: 'SO-G01-01', projectId: 'SO-G01', grams: 750, status: 'Growing' },
]

export const memberships = [
  { name: 'Sunrise', plants: ['DD-017'], plan: 'Full plant', cycle: 'Annual' },
  { name: 'Golden Hive', plants: ['AS-H01'], plan: 'Shared plant', cycle: 'Monthly' },
  { name: 'Oasis Garden', plants: ['AS-011', 'DD-V01', 'SO-G01'], plan: 'Multiple plants', cycle: 'Annual',
    projectNames: { 'AS-011': 'Ruby Orchard', 'DD-V01': 'Winter Tomatoes', 'SO-G01': 'Kitchen Garden' } as Record<string, string> },
] as const

export const updates = [
  { farm: f0, title: 'Khalas harvest weighed', message: 'The first boxes are sorted. Members can now set their harvest allocation.' },
  { farm: f1, title: 'Winter planting beds prepared', message: 'The east orchard is ready for new seedlings ahead of the family planting morning.' },
]

export const products = [
  { id: 'dates', name: 'Khalas dates', detail: 'Soft amber dates · 500 g', category: 'Dates', farm: f0, price: 35, icon: 'palm' },
  { id: 'syrup', name: 'Small-batch date syrup', detail: 'Slow-reduced · 250 ml', category: 'Pantry', farm: f0, price: 28, icon: 'basket' },
  { id: 'figs', name: 'Orchard fig box', detail: 'Seasonal figs · 400 g', category: 'Fresh produce', farm: f2, price: 32, icon: 'fruit' },
  { id: 'honey', name: 'Sidr blossom honey', detail: 'Single-orchard honey · 200 g', category: 'Pantry', farm: f1, price: 65, icon: 'basket' },
]

export const experiences = [
  { id: 'grove', name: 'Golden hour grove walk', date: '19 Dec 2026', detail: 'Walk the palm rows with a grower and taste two date varieties.', farm: f0, capacity: 12 },
  { id: 'planting', name: 'Family planting morning', date: '26 Dec 2026', detail: 'Plant a seedling and learn how young trees get established.', farm: f1, capacity: 8 },
  { id: 'education', name: 'Oasis classroom excursion', date: '7 Jan 2027', detail: 'A guided group visit exploring crops, soils and greenhouse growing.', farm: f0, capacity: 24 },
  { id: 'harvest-visit', name: 'Seasonal orchard harvest', date: '16 Jan 2027', detail: 'Join a grower for a seasonal fruit harvest and sorting demonstration.', farm: f2, capacity: 12 },
  { id: 'apiary', name: 'Meet the beekeeper', date: '23 Jan 2027', detail: 'Observe a supervised colony inspection from a designated visitor area.', farm: f1, capacity: 8 },
  { id: 'tasting', name: 'Winter orchard tasting', date: '9 Jan 2027', detail: 'Try seasonal fruit and explore the orchard with the team.', farm: f2, capacity: 10 },
]

/** The seeded demo order (#101 in the frontend fixture). */
export const orders = [{ farm: f0, items: [{ listingId: 'dates', name: 'Khalas dates', quantity: 2 }], total: 70 }]

export const ballots = {
  crop: ['Desert fig', 'Sweet lime', 'Pomegranate'],
  product: ['Date and honey gift box', 'Seasonal herb bundle', 'Orchard preserve'],
} as const

export const plantingCrops = [...crops, 'Tomatoes', 'Mint', 'Basil']
