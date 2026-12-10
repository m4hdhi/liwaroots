import { farms, plants, type Membership, type Plan } from './demo'

export const categories = ['Date palm', 'Fruit tree', 'Beehive', 'Vegetable plot', 'Herb garden', 'New planting'] as const
type Category = typeof categories[number]
type Care = { date: string; note: string }
type Project = {
  id: string; name: string; category: Category; variety: string; farm: string; location: string
  description: string; photo: string; alt: string; status: string; stage: number
  careLabel: string; care: Care[]; season: string; expected: string; shared: boolean
}

const palmCare = [{ date: 'Feb', note: 'Drip irrigation line inspected.' }, { date: 'Mar', note: 'Spring pollination recorded.' }, { date: 'Jun', note: 'Fruit bunches checked and thinned.' }]
const orchardCare = [{ date: 'Feb', note: 'Mulch refreshed and emitters checked.' }, { date: 'Apr', note: 'Blossom and canopy growth noted.' }]

const dateVarieties = [
  { id: 'DD-041', name: 'Barhi palm', variety: 'Barhi', photo: 'barhi.webp', alt: 'Golden Barhi dates on a palm' },
  { id: 'AS-032', name: 'Dabbas palm', variety: 'Dabbas', photo: 'dabbas.webp', alt: 'Small ripe dates in a dense palm bunch' },
  { id: 'DD-053', name: 'Lulu palm', variety: 'Lulu', photo: 'lulu.webp', alt: 'Dark ripe dates hanging from a palm' },
  { id: 'SO-066', name: 'Khenaizi palm', variety: 'Khenaizi', photo: 'khenaizi.webp', alt: 'Red and burgundy dates hanging from a palm' },
]

function palm(id: string, name: string, variety: string, farm: string, photo: string, alt: string): Project {
  return { id, name, category: 'Date palm', variety, farm, location: 'Oasis grove',
    description: `Follow a ${variety} date palm from pollination through harvest.`,
    photo, alt, status: id === 'DD-017' ? 'Harvest ready' : 'Seasonal care', stage: id === 'DD-017' ? 4 : 3,
    careLabel: 'Care history', care: palmCare, season: 'Spring pollination → summer fruit growth → late-summer or autumn harvest.',
    expected: 'Late summer to autumn, subject to farm production.', shared: true }
}

const originalProjects = plants.map((plant): Project => {
  if (plant.icon === 'palm') return { ...palm(plant.id, plant.name, plant.name.split(' ')[0], plant.farm,
    plant.id === 'DD-017' ? 'plant-passport.webp' : 'medjool.webp',
    plant.id === 'DD-017' ? 'Amber dates growing on a palm' : 'A cluster of brown dates on a palm'), description: plant.detail }
  return { id: plant.id, name: plant.name, category: 'Fruit tree', variety: plant.crop, farm: plant.farm,
    location: 'Orchard rows', description: plant.detail, photo: 'orchard.webp', alt: 'Fruit trees in an oasis orchard',
    status: 'Growing', stage: 2, careLabel: 'Care history', care: orchardCare,
    season: 'Spring blossom → fruit development → seasonal harvest.',
    expected: plant.crop === 'Citrus' ? 'Winter, subject to production.' : 'Late summer or autumn, subject to production.', shared: true }
})

const activityProjects: Project[] = [
  { id: 'AS-H01', name: 'Sidr apiary hive', category: 'Beehive', variety: 'Sidr honey', farm: farms[1], location: 'Shaded apiary',
    description: 'Follow the beekeeper’s colony checks and seasonal honey production.', photo: 'beehive.webp', alt: 'A veiled beekeeper inspecting a honeycomb frame',
    status: 'Colony active', stage: 3, careLabel: 'Colony inspections',
    care: [{ date: 'Oct', note: 'Brood pattern and food stores observed by the beekeeper.' }, { date: 'Nov', note: 'Honey frames inspected after the Sidr bloom.' }],
    season: 'Colony build-up → Sidr bloom and forage → honey ripening → beekeeper extraction.',
    expected: 'Small-batch Sidr honey after the autumn flowering period.', shared: true },
  { id: 'DD-V01', name: 'Greenhouse tomato plot', category: 'Vegetable plot', variety: 'Tomatoes', farm: farms[0], location: 'South greenhouse',
    description: 'Follow a winter tomato crop from transplanting to picking.', photo: 'greenhouse.webp', alt: 'Rows of tomato plants inside a greenhouse',
    status: 'Fruit setting', stage: 3, careLabel: 'Plot care',
    care: [{ date: 'Oct', note: 'Seedlings transplanted into prepared beds.' }, { date: 'Nov', note: 'Plant supports and watering schedule checked.' }],
    season: 'Autumn transplanting → flowering and fruit set → winter picking.',
    expected: 'Winter tomatoes, subject to crop performance.', shared: false },
  { id: 'SO-G01', name: 'Mint and basil bed', category: 'Herb garden', variety: 'Mint and basil', farm: farms[2], location: 'Kitchen garden',
    description: 'Follow a cool-season herb bed and its recurring cuttings.', photo: 'herbs.webp', alt: 'Green herbs in low oasis farm beds',
    status: 'Leaf growth', stage: 2, careLabel: 'Bed care',
    care: [{ date: 'Nov', note: 'Beds mulched and young herbs planted.' }, { date: 'Dec', note: 'New growth and drip flow checked by the grower.' }],
    season: 'Cool-season planting → leaf growth → repeated light harvests.',
    expected: 'Fresh mint and basil when the bed is ready for cutting.', shared: false },
]

export const projects = [
  ...originalProjects,
  ...dateVarieties.map((item, index) => palm(item.id, item.name, item.variety, farms[index % farms.length], item.photo, item.alt)),
  ...activityProjects,
]

export function memberProjects(memberships: Membership[], catalogue: Project[]) {
  return memberships.flatMap(membership => {
    if (membership.gift || membership.programme === 'Education') return []
    if (membership.planting) {
      const { farm, crop } = membership.planting
      const project: Project = catalogue.find(item => item.id === `NP-${membership.id}`) ?? {
        id: `NP-${membership.id}`, name: crop, category: 'New planting', variety: crop, farm, location: 'New planting area',
        description: 'Follow the farm’s next planting from preparation to establishment.',
        photo: 'seedling.webp', alt: 'A grower tending a young palm seedling', status: 'Planting planned', stage: 1,
        careLabel: 'Establishment notes', care: [{ date: 'Plan', note: 'The planting request is recorded in this demo.' }],
        season: 'Site preparation → planting → establishment → future production.',
        expected: 'Future seasons, once the planting is established.', shared: false,
      }
      return [{ project, membership }]
    }
    return catalogue.filter(project => membership.plants.includes(project.id)).map(project => ({ project, membership }))
  })
}

export function projectName(project: Project, membership?: Membership) {
  return membership?.projectNames?.[project.id] || (membership && membership.plants.length < 2 ? membership.name : project.name)
}

export function participationFor(project: Project): Plan[] {
  return project.shared ? ['Full plant', 'Shared plant', 'Multiple plants'] : ['Full plant', 'Multiple plants']
}

export type { Project }
