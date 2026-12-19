/**
 * Small low-poly props for the still 3D pictures in public/images/3d/.
 * Built with the same kit as the home scene (src/three/farm-kit.ts). Not part of the site build:
 * tools/render-3d/index.html renders them once and the site only loads the WebP files.
 */
import * as THREE from 'three'
import { desertBlock, mesh, palmGeometry, person, plantMaterial, scatter, seeded, standard, treeGeometry, tuftGeometry, type Spot } from '../../src/three/farm-kit'

export const colors = {
  date: 0xe08a3c, palm: 0x4f9a52, sky: 0x4aa3c9, pomegranate: 0xc8443f, honey: 0xf2b632,
  sand: 0xe5d2ae, dune: 0xc49a61, clay: 0xa96840, wood: 0x8d6238, cream: 0xfff6e2, oasis: 0x25382c,
}
const wind = { value: 0 }
const plants = plantMaterial(wind)

/** A soft round piece of sand that props stand on. */
function base(radius = 1, color: number = colors.sand) {
  const group = new THREE.Group()
  group.add(mesh(new THREE.CylinderGeometry(radius, radius * 1.04, 0.18, 40), standard(color, { roughness: 1 }), [0, -0.09, 0]))
  group.add(mesh(new THREE.CylinderGeometry(radius * 1.04, radius * 0.98, 0.14, 40), standard(colors.dune, { roughness: 1 }), [0, -0.25, 0]))
  return group
}

function dateBerries(count: number, area: [number, number], y: number, seed: number) {
  const random = seeded(seed)
  const group = new THREE.Group()
  const shades = [0x8c4a24, 0xa8582a, colors.date, 0x6d3a1c]
  for (let i = 0; i < count; i++) {
    const berry = mesh(new THREE.SphereGeometry(0.075, 10, 8), standard(shades[i % shades.length], { roughness: 0.45 }), [
      (random() - 0.5) * area[0], y + random() * 0.06, (random() - 0.5) * area[1],
    ])
    berry.scale.set(1, 0.72, 0.72)
    berry.rotation.set(random() * 3, random() * 3, random() * 3)
    group.add(berry)
  }
  return group
}

function crate(width: number, depth: number, height: number, color = 0xc8935a) {
  const group = new THREE.Group()
  const wood = standard(color)
  const dark = standard(0xa8743f)
  group.add(mesh(new THREE.BoxGeometry(width, 0.06, depth), dark, [0, 0.03, 0]))
  for (const z of [-1, 1]) for (let slat = 0; slat < 3; slat++) group.add(mesh(new THREE.BoxGeometry(width, height / 3.4, 0.05), slat % 2 ? dark : wood, [0, 0.08 + slat * (height / 3), z * (depth / 2 - 0.025)]))
  for (const x of [-1, 1]) for (let slat = 0; slat < 3; slat++) group.add(mesh(new THREE.BoxGeometry(0.05, height / 3.4, depth), slat % 2 ? dark : wood, [x * (width / 2 - 0.025), 0.08 + slat * (height / 3), 0]))
  return group
}

export function palmProp() {
  const group = base(1.05)
  group.add(mesh(palmGeometry({ height: 1.7, fronds: 20, reach: 1.05, dates: 6, seed: 12 }), plants, [0, 0, 0]))
  group.add(scatter(tuftGeometry(3, 0x6fa052, 0.2), plants, [{ x: 0.6, z: 0.45 }, { x: -0.55, z: 0.5, scale: 0.8 }, { x: 0.2, z: -0.7, scale: 0.7 }]))
  return group
}

export function seedlingProp() {
  const group = new THREE.Group()
  const pot = mesh(new THREE.CylinderGeometry(0.5, 0.36, 0.62, 28), standard(colors.clay, { roughness: 0.7 }), [0, 0.31, 0])
  const rim = mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.13, 28), standard(0xc0784a, { roughness: 0.7 }), [0, 0.62, 0])
  const soil = mesh(new THREE.CylinderGeometry(0.47, 0.47, 0.05, 28), standard(0x5e3d26, { roughness: 1 }), [0, 0.66, 0])
  const band = mesh(new THREE.CylinderGeometry(0.455, 0.43, 0.1, 28), standard(colors.palm), [0, 0.36, 0])
  const stem = mesh(new THREE.CylinderGeometry(0.025, 0.035, 0.5, 8), standard(0x5b8a3f), [0, 0.92, 0])
  group.add(pot, rim, soil, band, stem)
  const leaf = (angle: number, tilt: number, size: number, y: number) => {
    const shape = new THREE.Shape()
    shape.moveTo(0, 0)
    shape.quadraticCurveTo(size * 0.45, size * 0.35, 0, size)
    shape.quadraticCurveTo(-size * 0.45, size * 0.35, 0, 0)
    const blade = mesh(new THREE.ShapeGeometry(shape, 8), new THREE.MeshStandardMaterial({ color: angle > 2 ? 0x6fb35a : colors.palm, roughness: 0.7, side: THREE.DoubleSide }), [0, y, 0])
    blade.rotation.set(0, angle, 0)
    blade.rotateX(-tilt)
    return blade
  }
  group.add(leaf(0, 0.9, 0.55, 1.12), leaf(Math.PI, 0.95, 0.5, 1.08), leaf(Math.PI / 2, 0.5, 0.42, 1.16), leaf(-Math.PI / 2 + 0.3, 1.1, 0.36, 0.98))
  return group
}

export function datesProp() {
  const group = new THREE.Group()
  group.add(crate(1.5, 1, 0.55))
  group.add(mesh(new THREE.BoxGeometry(1.4, 0.05, 0.9), standard(0x6d3a1c), [0, 0.42, 0]))
  group.add(dateBerries(70, [1.3, 0.8], 0.47, 7))
  const tag = new THREE.Group()
  tag.position.set(0.45, 0.3, 0.53)
  tag.add(mesh(new THREE.BoxGeometry(0.44, 0.26, 0.03), standard(colors.cream), [0, 0, 0]), mesh(new THREE.BoxGeometry(0.3, 0.05, 0.02), standard(colors.palm), [0, 0.04, 0.02], false), mesh(new THREE.BoxGeometry(0.2, 0.04, 0.02), standard(colors.date), [-0.05, -0.05, 0.02], false))
  group.add(tag)
  return group
}

export function honeyProp() {
  const group = new THREE.Group()
  const glass = mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.9, 32), new THREE.MeshStandardMaterial({ color: colors.honey, roughness: 0.25, metalness: 0, emissive: 0x7a4a00, emissiveIntensity: 0.25 }), [0, 0.45, 0])
  const neck = mesh(new THREE.CylinderGeometry(0.33, 0.4, 0.1, 32), standard(0xe9a51f, { roughness: 0.3 }), [0, 0.95, 0])
  const lid = mesh(new THREE.CylinderGeometry(0.37, 0.37, 0.18, 32), standard(colors.pomegranate, { roughness: 0.5 }), [0, 1.08, 0])
  const cloth = mesh(new THREE.CylinderGeometry(0.46, 0.5, 0.1, 10), standard(0xf7f0de), [0, 1.03, 0])
  const label = mesh(new THREE.CylinderGeometry(0.425, 0.425, 0.34, 32, 1, true, -0.9, 1.8), standard(colors.cream, { side: THREE.DoubleSide }), [0, 0.45, 0])
  const stripe = mesh(new THREE.CylinderGeometry(0.43, 0.43, 0.06, 32, 1, true, -0.9, 1.8), standard(colors.palm, { side: THREE.DoubleSide }), [0, 0.52, 0], false)
  group.add(glass, neck, cloth, lid, label, stripe)
  const comb = new THREE.Group()
  comb.position.set(0.75, 0, 0.25)
  for (let i = 0; i < 4; i++) comb.add(mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.12, 6), standard(i % 2 ? colors.honey : 0xe9a51f, { roughness: 0.4 }), [(i % 2) * 0.23 - 0.1, 0.06, Math.floor(i / 2) * 0.2 - 0.1]))
  const dipper = mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.9, 8), standard(colors.wood), [-0.55, 0.42, 0.25])
  dipper.rotation.z = 0.5
  const head = mesh(new THREE.SphereGeometry(0.11, 12, 8), standard(colors.wood), [-0.74, 0.07, 0.25])
  head.scale.y = 1.3
  group.add(comb, dipper, head)
  return group
}

export function beehiveProp() {
  const group = base(0.95, 0xd9e8c8)
  const hive = new THREE.Group()
  hive.add(
    mesh(new THREE.BoxGeometry(0.06, 0.28, 0.06), standard(colors.wood), [-0.38, 0.14, -0.3]), mesh(new THREE.BoxGeometry(0.06, 0.28, 0.06), standard(colors.wood), [0.38, 0.14, -0.3]),
    mesh(new THREE.BoxGeometry(0.06, 0.28, 0.06), standard(colors.wood), [-0.38, 0.14, 0.3]), mesh(new THREE.BoxGeometry(0.06, 0.28, 0.06), standard(colors.wood), [0.38, 0.14, 0.3]),
    mesh(new THREE.BoxGeometry(0.9, 0.36, 0.74), standard(colors.honey), [0, 0.46, 0]),
    mesh(new THREE.BoxGeometry(0.9, 0.3, 0.74), standard(0xfffaf0), [0, 0.79, 0]),
    mesh(new THREE.BoxGeometry(0.9, 0.24, 0.74), standard(colors.date), [0, 1.06, 0]),
    mesh(new THREE.BoxGeometry(1.02, 0.09, 0.86), standard(0x7a5a3c), [0, 1.22, 0]),
    mesh(new THREE.BoxGeometry(0.34, 0.05, 0.02), standard(0x3b2c1f), [0, 0.32, 0.375]),
  )
  group.add(hive)
  const random = seeded(4)
  for (let i = 0; i < 7; i++) {
    const bee = new THREE.Group()
    const angle = i * 0.9
    bee.position.set(Math.cos(angle) * (0.62 + random() * 0.2), 0.7 + random() * 0.8, Math.sin(angle) * 0.55 + 0.2)
    const body = mesh(new THREE.SphereGeometry(0.06, 10, 8), standard(colors.honey, { emissive: 0x6b4400, emissiveIntensity: 0.3 }), [0, 0, 0], false)
    body.scale.set(1.35, 1, 1)
    const stripe = mesh(new THREE.CylinderGeometry(0.058, 0.058, 0.03, 10), standard(0x2b2218), [0, 0, 0], false)
    stripe.rotation.z = Math.PI / 2
    const wing = mesh(new THREE.SphereGeometry(0.05, 8, 6), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 }), [0, 0.06, 0], false)
    wing.scale.set(0.6, 0.25, 1.2)
    bee.add(body, stripe, wing)
    bee.rotation.y = random() * 6
    group.add(bee)
  }
  group.add(scatter(tuftGeometry(9, 0x6fa052, 0.2), plants, [{ x: 0.65, z: 0.4 }, { x: -0.62, z: 0.45, scale: 0.8 }]))
  for (const [x, z, color] of [[0.68, 0.42, colors.pomegranate], [-0.6, 0.48, colors.honey], [0.5, 0.62, 0xffffff]] as const) group.add(mesh(new THREE.SphereGeometry(0.05, 8, 6), standard(color), [x, 0.2, z], false))
  return group
}

export function familyProp() {
  const group = base(1.05, 0xf3dfba)
  const father = person({ clothes: 0xfbf7ee, head: 0xffffff, robe: true }, 1.25)
  father.group.position.set(-0.38, 0, 0)
  const mother = person({ clothes: 0x3a3f4a, head: 0x2e313a, robe: true, skin: 0xc18a5e }, 1.15)
  mother.group.position.set(0.36, 0, -0.08)
  const child = person({ clothes: colors.sky, head: 0x3a2a1e, legs: 0x35504c }, 0.75)
  child.group.position.set(0.02, 0, 0.35)
  father.arms[1].rotation.z = 0.7
  mother.arms[0].rotation.z = -0.7
  child.arms[0].rotation.z = -1.1
  child.arms[1].rotation.z = 1.1
  group.add(father.group, mother.group, child.group)
  const basket = new THREE.Group()
  basket.position.set(-0.65, 0, 0.42)
  basket.add(mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.18, 14), standard(0xc89a5c), [0, 0.09, 0]), dateBerries(12, [0.26, 0.26], 0.17, 3))
  group.add(basket)
  group.add(mesh(palmGeometry({ height: 1.2, fronds: 14, reach: 0.7, seed: 5 }), plants, [0.75, 0, -0.55]))
  return group
}

export function gateProp() {
  const group = base(1.15)
  const wall = standard(0xe9cfa3)
  const trim = standard(0xd2a96e)
  group.add(
    mesh(new THREE.BoxGeometry(0.3, 1.45, 0.3), wall, [-0.7, 0.72, 0]), mesh(new THREE.BoxGeometry(0.3, 1.45, 0.3), wall, [0.7, 0.72, 0]),
    mesh(new THREE.BoxGeometry(0.38, 0.1, 0.38), trim, [-0.7, 1.48, 0]), mesh(new THREE.BoxGeometry(0.38, 0.1, 0.38), trim, [0.7, 1.48, 0]),
    mesh(new THREE.BoxGeometry(1.7, 0.26, 0.22), wall, [0, 1.6, 0]), mesh(new THREE.BoxGeometry(1.0, 0.18, 0.04), standard(colors.palm), [0, 1.6, 0.12], false),
  )
  for (const side of [-1, 1]) {
    const door = new THREE.Group()
    door.position.set(side * 0.55, 0, 0)
    door.rotation.y = side * -0.55
    for (let i = 0; i < 4; i++) door.add(mesh(new THREE.BoxGeometry(0.1, 1.05, 0.05), standard(i % 2 ? 0x2f7a8f : colors.sky), [-side * (0.07 + i * 0.12), 0.58, 0]))
    door.add(mesh(new THREE.BoxGeometry(0.52, 0.07, 0.06), standard(0x2f7a8f), [-side * 0.25, 0.9, 0.01]))
    group.add(door)
  }
  group.add(mesh(new THREE.BoxGeometry(0.8, 0.02, 1.2), standard(0xf3e0bd, { roughness: 1 }), [0, 0.005, 0.55], false))
  group.add(mesh(palmGeometry({ height: 1.5, fronds: 16, reach: 0.85, dates: 4, seed: 9 }), plants, [-1.0, 0, -0.45]))
  group.add(mesh(palmGeometry({ height: 1.3, fronds: 15, reach: 0.8, seed: 3 }), plants, [1.0, 0, -0.5]))
  group.add(scatter(tuftGeometry(11, 0x6fa052, 0.2), plants, [{ x: -0.95, z: 0.55 }, { x: 0.95, z: 0.5, scale: 0.85 }]))
  return group
}

export function calendarProp() {
  const group = new THREE.Group()
  const page = new THREE.Group()
  page.rotation.x = -0.32
  page.position.set(0, 0.62, 0)
  page.add(
    mesh(new THREE.BoxGeometry(1.4, 1.3, 0.14), standard(0xfffaf0), [0, 0, 0]),
    mesh(new THREE.BoxGeometry(1.42, 0.34, 0.16), standard(colors.pomegranate), [0, 0.5, 0.005]),
  )
  for (const x of [-0.38, 0.38]) page.add(mesh(new THREE.TorusGeometry(0.08, 0.025, 8, 16), standard(0x7b8a8f, { metalness: 0.5, roughness: 0.4 }), [x, 0.68, 0]))
  const tones = [colors.palm, colors.honey, colors.sky, colors.date, 0xe8dcc5]
  for (let row = 0; row < 3; row++) for (let col = 0; col < 4; col++) {
    const special = row === 1 && col === 2
    const tone = special ? colors.date : tones[(row * 4 + col) % 5] === colors.date ? 0xe8dcc5 : (row + col) % 3 ? 0xe8dcc5 : tones[(row + col) % 4]
    page.add(mesh(new THREE.BoxGeometry(0.24, 0.2, special ? 0.12 : 0.04), standard(tone), [-0.45 + col * 0.3, 0.12 - row * 0.27, 0.08 + (special ? 0.04 : 0)], false))
  }
  const stand = mesh(new THREE.BoxGeometry(1.2, 0.08, 0.6), standard(colors.wood), [0, 0.04, -0.1])
  group.add(page, stand)
  const ticket = new THREE.Group()
  ticket.position.set(0.72, 0.1, 0.45)
  ticket.rotation.set(-Math.PI / 2 + 0.25, 0, -0.35)
  ticket.add(mesh(new THREE.BoxGeometry(0.62, 0.32, 0.03), standard(colors.honey), [0, 0, 0]), mesh(new THREE.BoxGeometry(0.02, 0.32, 0.035), standard(0xffffff), [0.15, 0, 0], false))
  group.add(ticket)
  return group
}

export function giftProp() {
  const group = new THREE.Group()
  group.add(crate(1.2, 0.9, 0.6, 0xd6a468))
  group.add(dateBerries(26, [0.5, 0.7], 0.46, 11).translateX(-0.28))
  const jar = mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.36, 20), standard(colors.honey, { roughness: 0.3, emissive: 0x7a4a00, emissiveIntensity: 0.2 }), [0.27, 0.6, -0.12])
  const lid = mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.08, 20), standard(colors.pomegranate), [0.27, 0.81, -0.12])
  const fruit = mesh(new THREE.IcosahedronGeometry(0.13, 1), standard(colors.pomegranate, { roughness: 0.45 }), [0.3, 0.55, 0.2])
  group.add(jar, lid, fruit)
  const ribbon = standard(colors.pomegranate, { roughness: 0.5 })
  group.add(mesh(new THREE.BoxGeometry(1.24, 0.1, 0.12), ribbon, [0, 0.35, 0.39]), mesh(new THREE.BoxGeometry(0.12, 0.62, 0.94), ribbon, [-0.55, 0.3, 0]))
  for (const side of [-1, 1]) {
    const loop = mesh(new THREE.TorusGeometry(0.13, 0.045, 8, 16), ribbon, [-0.55, 0.72, side * 0.12])
    loop.rotation.y = Math.PI / 2
    loop.rotation.x = side * 0.6
    group.add(loop)
  }
  group.add(mesh(new THREE.SphereGeometry(0.07, 10, 8), ribbon, [-0.55, 0.66, 0]))
  return group
}

export function fruitProp() {
  const group = new THREE.Group()
  const bowl = mesh(new THREE.SphereGeometry(0.75, 32, 16, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), standard(colors.sky, { roughness: 0.5, side: THREE.DoubleSide }), [0, 0.62, 0])
  const foot = mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.1, 24), standard(0x2f7a8f), [0, 0.05, 0])
  const rim = mesh(new THREE.TorusGeometry(0.75, 0.04, 8, 40), standard(0xffffff, { roughness: 0.4 }), [0, 0.62, 0])
  rim.rotation.x = Math.PI / 2
  group.add(bowl, foot, rim)
  const random = seeded(5)
  const spots: [number, number, number, number, number][] = [
    [0, 0.72, 0, colors.pomegranate, 0.26], [0.36, 0.7, 0.15, 0x7a3b5e, 0.2], [-0.35, 0.7, 0.18, colors.date, 0.21],
    [0.1, 0.72, -0.38, colors.palm, 0.19], [-0.28, 0.76, -0.25, colors.pomegranate, 0.22], [0.15, 0.95, 0.12, colors.honey, 0.17], [0.42, 0.72, -0.22, 0x7a3b5e, 0.18],
  ]
  for (const [x, y, z, color, size] of spots) {
    const fruit = mesh(new THREE.IcosahedronGeometry(size, 2), standard(color, { roughness: 0.45 }), [x, y, z])
    fruit.rotation.set(random() * 3, random() * 3, 0)
    group.add(fruit)
  }
  const crown = mesh(new THREE.ConeGeometry(0.07, 0.12, 6), standard(0x8a2f2b), [0, 1.0, 0])
  const leaf = mesh(new THREE.SphereGeometry(0.12, 8, 6), standard(colors.palm), [0.25, 1.1, 0.12])
  leaf.scale.set(1.4, 0.3, 0.6)
  group.add(crown, leaf)
  return group
}

/** The farm map: one block of desert with palms, an orchard, beds, hives and a farmhouse. Returns plant points for the HTML buttons. */
export function farmProp() {
  const root = new THREE.Group()
  const height = (x: number, z: number) => THREE.MathUtils.smoothstep(-z, 2.6, 3.6) * (0.35 + 0.2 * Math.sin(x * 0.9))
  const layers = [{ depth: 0.25, color: 0xdcaa6c }, { depth: 0.3, color: 0xc08450 }, { depth: 0.36, color: 0x9a6340 }]
  root.add(desertBlock({ width: 9, depth: 6.4, height, layers, power: 5 }))
  const random = seeded(31)
  const field = (x: number, z: number, w: number, d: number, color: number) => {
    const patch = mesh(new THREE.BoxGeometry(w, 0.05, d), standard(color, { roughness: 1 }), [x, 0.02, z], false)
    patch.receiveShadow = true
    root.add(patch)
  }
  // Paths
  field(0, 0.15, 7.4, 0.42, 0xf3dcb4)
  field(-0.6, 0, 0.42, 5.0, 0xf3dcb4)
  // Grove, orchard, greenhouse beds
  field(-2.5, -1.35, 3.1, 2.0, 0xa9b46e)
  field(2.0, -1.35, 4.2, 2.0, 0xb7bd76)
  field(-2.5, 1.65, 3.1, 2.1, 0xc9b98a)
  field(2.0, 1.65, 4.2, 2.1, 0xd8c493)
  const palmSpots: Spot[] = []
  for (let i = 0; i < 6; i++) palmSpots.push({ x: -3.9 + (i % 3) * 1.25 + (random() - 0.5) * 0.2, z: -2 + Math.floor(i / 3) * 1.15, scale: 0.8 + random() * 0.15, turn: random() * 6 })
  root.add(scatter(palmGeometry({ height: 1.6, fronds: 18, reach: 0.95, dates: 5, seed: 12 }), plants, palmSpots))
  const orchard: Spot[] = []
  for (let i = 0; i < 4; i++) orchard.push({ x: 0.75 + i * 0.95, z: -1.75 + (i % 2) * 0.35, scale: 0.75 + random() * 0.15, turn: random() * 6 })
  root.add(scatter(treeGeometry(5, 0x668d4b, 12), plants, orchard))
  const herbs: Spot[] = []
  for (let line = 0; line < 3; line++) {
    root.add(mesh(new THREE.BoxGeometry(2.6, 0.12, 0.34), standard(0x7b5535, { roughness: 1 }), [-2.6, 0.06, 1.0 + line * 0.6], false))
    for (let i = 0; i < 8; i++) herbs.push({ x: -3.7 + i * 0.32, z: 1.0 + line * 0.6, y: 0.1, scale: 0.7 + random() * 0.3, turn: random() * 6 })
  }
  root.add(scatter(tuftGeometry(8, 0x7fa65a, 0.2), plants, herbs))
  // Young palms by the house
  root.add(scatter(palmGeometry({ height: 0.7, fronds: 12, reach: 0.55, seed: 3 }), plants, [{ x: 3.6, z: 2.5 }, { x: 2.9, z: 2.7, scale: 0.85 }, { x: 3.9, z: 1.8, scale: 0.9 }]))
  // Farmhouse
  const wall = standard(0xe9cfa3)
  const trim = standard(0xd2a96e)
  const house = new THREE.Group()
  house.position.set(1.7, 0, 1.3)
  house.add(
    mesh(new THREE.BoxGeometry(1.5, 0.9, 1.1), wall, [0, 0.45, 0]), mesh(new THREE.BoxGeometry(1.62, 0.09, 1.22), trim, [0, 0.92, 0]),
    mesh(new THREE.BoxGeometry(0.4, 1.5, 0.4), wall, [-0.5, 0.75, -0.25]), mesh(new THREE.BoxGeometry(0.5, 0.08, 0.5), trim, [-0.5, 1.52, -0.25]),
    mesh(new THREE.BoxGeometry(0.32, 0.5, 0.05), standard(0x2f7a8f), [0.2, 0.25, 0.56]),
  )
  root.add(house)
  for (const [index, color] of [colors.honey, 0xf7f0de, colors.date].entries()) {
    const hive = new THREE.Group()
    hive.position.set(3.4 + (index % 2) * 0.5, 0, 0.75 + index * 0.05)
    hive.position.x = 3.1 + index * 0.45
    hive.add(mesh(new THREE.BoxGeometry(0.32, 0.22, 0.3), standard(color), [0, 0.13, 0]), mesh(new THREE.BoxGeometry(0.38, 0.05, 0.36), standard(0x7a5a3c), [0, 0.27, 0]))
    root.add(hive)
  }
  root.add(scatter(treeGeometry(14, 0x7a9a4b, 0), plants, [{ x: 0.5, z: 2.0, scale: 0.6 }, { x: -0.05, z: 2.55, scale: 0.5 }]))
  const anchors = {
    'DD-017': new THREE.Vector3(-3.9, 1.35, -2),
    'DD-026': new THREE.Vector3(-1.4, 1.35, -0.85),
    'DD-035': new THREE.Vector3(1.7, 1.0, -1.4),
    'DD-044': new THREE.Vector3(3.6, 1.0, -1.4),
    'DD-052': new THREE.Vector3(0.5, 0.75, 2.0),
  }
  return { root, anchors }
}

export const props: Record<string, () => THREE.Group> = {
  palm: palmProp, seedling: seedlingProp, dates: datesProp, honey: honeyProp, beehive: beehiveProp,
  family: familyProp, gate: gateProp, calendar: calendarProp, gift: giftProp, fruit: fruitProp,
}
