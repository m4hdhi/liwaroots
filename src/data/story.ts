import { plants } from './demo'

export const storyPlants = [
  {
    id: plants[0].id, name: 'Sunrise', crop: plants[0].name, row: 'North grove · Row 2',
    year: plants[0].year, icon: 'palm', x: 172, y: 151, health: 'Healthy',
    season: 'Spring pollination → summer fruit growth → late-summer harvest',
    harvest: 'Late summer · about 12 kg in this example',
    care: ['February · Drip line checked', 'March · Pollination recorded', 'June · Fruit bunches thinned'],
  },
  {
    id: plants[1].id, name: 'Amber', crop: plants[1].name, row: 'North grove · Row 3',
    year: plants[1].year, icon: 'palm', x: 263, y: 185, health: 'Healthy',
    season: 'Spring pollination → summer fruit growth → early-autumn harvest',
    harvest: 'Early autumn · about 9 kg in this example',
    care: ['February · Dry fronds pruned', 'March · Pollination recorded', 'July · Bunches protected'],
  },
  {
    id: 'DD-035', name: 'Ruby', crop: 'Pomegranate', row: 'East orchard · Row 1',
    year: 2021, icon: 'fruit', x: 410, y: 166, health: 'Fruit developing',
    season: 'Spring blossom → summer fruit growth → autumn harvest',
    harvest: 'Autumn · about 6 kg in this example',
    care: ['January · Dormant pruning', 'April · Flowering noted', 'June · Soil moisture checked'],
  },
  {
    id: 'DD-044', name: 'Shade', crop: 'Desert fig', row: 'East orchard · Row 2',
    year: 2022, icon: 'leaf', x: 476, y: 250, health: 'Healthy',
    season: 'Spring leaf growth → summer ripening → late-summer harvest',
    harvest: 'Late summer · about 4 kg in this example',
    care: ['February · Mulch refreshed', 'April · Drip emitters checked', 'July · Fruit checked for ripeness'],
  },
  {
    id: 'DD-052', name: 'Saffron', crop: 'Sweet lime', row: 'South orchard · Row 1',
    year: 2023, icon: 'fruit', x: 309, y: 271, health: 'New growth',
    season: 'Spring blossom → summer fruit growth → winter harvest',
    harvest: 'Winter · about 5 kg in this example',
    care: ['February · Compost added', 'April · Blossom recorded', 'October · Canopy checked'],
  },
] as const

export type StoryPlant = (typeof storyPlants)[number]
