/** Liwa Roots' home scene: a farm and a home on two pieces of desert, joined by the harvest that travels between them. */
import * as THREE from 'three'
import {
  desertBlock, glide, mesh, palmGeometry, person, plantMaterial, scatter, seeded, standard, treeGeometry, tuftGeometry,
  type CameraView, type FarmScene, type Spot,
} from './farm-kit'

const farmX = -5.1
const homeX = 7.2
const palmAt = new THREE.Vector3(farmX - 0.4, 0, 1.35)
const shopAt = new THREE.Vector3(farmX + 3, 0, 1.5)
const doorAt = new THREE.Vector3(homeX - 0.75, 0.1, 1.75)
const tableAt = new THREE.Vector3(homeX + 1.55, 0.62, 1.45)

const wide: CameraView[] = [
  { from: [-5, 20, 45], at: [0.3, 0, 0] },
  { from: [-3.2, 3, 18.6], at: [-4.9, 1.3, 0.9] },
  { from: [4, 19, 43], at: [0.6, 0.3, 0] },
  { from: [8, 20, 44.5], at: [0.3, 0, 0] },
]
/** Phones look along the two islands, so the home stands behind the farm instead of beside it. */
const tall: CameraView[] = [
  { from: [-31, 25, 22], at: [0.2, 0, 0.2] },
  { from: [-8.5, 4.6, 15], at: [-5.3, 0.95, 0.8] },
  { from: [-30, 26, 24], at: [0.6, 0.3, 0.2] },
  { from: [-27, 26, 27], at: [0.2, 0, 0.2] },
]

const farmHeight = (x: number, z: number) => {
  const back = THREE.MathUtils.smoothstep(-z, 1.8, 4)
  const edge = THREE.MathUtils.smoothstep(Math.abs(x), 4.4, 5.6)
  return back * (0.8 + 0.5 * Math.sin(x * 0.7 + 0.4) + 0.2 * Math.sin(x * 1.7 + z)) + edge * (0.16 + 0.1 * Math.sin(z * 1.3))
}
const homeHeight = (x: number, z: number) => THREE.MathUtils.smoothstep(-z, 1.9, 3.2) * (0.5 + 0.35 * Math.sin(x * 1.1 + 1))

/** A path through the air, drawn as a row of dots. */
function route(from: THREE.Vector3, to: THREE.Vector3, lift: number) {
  const curve = new THREE.QuadraticBezierCurve3(from, from.clone().lerp(to, 0.5).setY(lift), to)
  const count = 34
  const dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.055, 10, 8), new THREE.MeshBasicMaterial({ color: 0xb06a3a, toneMapped: false }), count)
  const dummy = new THREE.Object3D()
  const show = (amount: number) => {
    for (let i = 0; i < count; i++) {
      dummy.position.copy(curve.getPoint((i + 0.5) / count))
      dummy.scale.setScalar(i / count < amount ? 1 : 0.0001)
      dummy.updateMatrix()
      dots.setMatrixAt(i, dummy.matrix)
    }
    dots.instanceMatrix.needsUpdate = true
  }
  dots.frustumCulled = false
  show(0)
  return { curve, dots, show }
}

function harvestBox() {
  const box = new THREE.Group()
  const card = standard(0xc8935a)
  box.add(
    mesh(new THREE.BoxGeometry(0.74, 0.46, 0.56), card, [0, 0.23, 0]),
    mesh(new THREE.BoxGeometry(0.8, 0.08, 0.62), standard(0xb27d47), [0, 0.46, 0]),
    mesh(new THREE.BoxGeometry(0.81, 0.085, 0.14), standard(0x496247), [0, 0.461, 0]),
    mesh(new THREE.BoxGeometry(0.75, 0.2, 0.14), standard(0x496247), [0, 0.3, 0.215]),
  )
  return box
}

export function createRootsFarm(currentStep: () => number, portrait: () => boolean): FarmScene {
  const root = new THREE.Group()
  const wind = { value: 0 }
  const plants = plantMaterial(wind)
  const random = seeded(21)
  const layers = [{ depth: 0.3, color: 0xdcaa6c }, { depth: 0.36, color: 0xc08450 }, { depth: 0.42, color: 0x9a6340 }]
  const farm = desertBlock({ width: 12.4, depth: 9, height: farmHeight, layers })
  farm.position.x = farmX
  const home = desertBlock({ width: 7.6, depth: 7, height: homeHeight, layers })
  home.position.x = homeX
  root.add(farm, home)

  // Farm: palms at the back, the member's palm in a clearing, an orchard, herbs, hives and the farm shop.
  const palms: Spot[] = []
  const datePalms: Spot[] = []
  for (let row = 0; row < 2; row++) for (let i = 0; i < 6; i++) {
    const spot = { x: farmX - 4.6 + i * 1.72 + (random() - 0.5) * 0.3, z: -1.2 - row * 1.35 + (random() - 0.5) * 0.3, scale: 0.92 + random() * 0.25, turn: random() * 6, y: 0 }
    spot.y = farmHeight(spot.x - farmX, spot.z) - 0.04
    ;(i % 2 ? palms : datePalms).push(spot)
  }
  datePalms.push({ x: farmX - 4.9, z: 0.35, scale: 1, turn: 2 }, { x: homeX - 2.75, z: 0.2, scale: 0.95, turn: 1 }, { x: homeX + 2.9, z: -1.1, scale: 1.05, turn: 4 })
  const orchard: Spot[] = []
  for (let i = 0; i < 5; i++) orchard.push({ x: farmX - 5 + (i % 3) * 1.02 + (i > 2 ? 0.45 : 0), z: i > 2 ? 1.75 : 2.75, scale: 0.9 + random() * 0.18, turn: random() * 6 })
  const herbs: Spot[] = []
  for (let line = 0; line < 2; line++) {
    const bed = mesh(new THREE.BoxGeometry(2.4, 0.12, 0.34), standard(0x7b5535, { roughness: 1 }), [farmX + 1.35, 0.04, 2.95 + line * 0.52], false)
    bed.receiveShadow = true
    root.add(bed)
    for (let i = 0; i < 9; i++) herbs.push({ x: farmX + 0.3 + i * 0.26, z: 2.95 + line * 0.52, y: 0.09, scale: 0.75 + random() * 0.3, turn: random() * 6 })
  }
  root.add(
    scatter(palmGeometry({ height: 1.75, fronds: 19, reach: 1.05, seed: 4 }), plants, palms),
    scatter(palmGeometry({ height: 1.9, fronds: 20, reach: 1.08, dates: 5, seed: 12 }), plants, datePalms),
    scatter(treeGeometry(5, 0x668d4b, 12), plants, orchard),
    scatter(tuftGeometry(8, 0x7fa65a, 0.2), plants, herbs),
  )
  for (const [index, color] of [0xf1d27a, 0xf7f0de, 0xd98e57].entries()) {
    const hive = new THREE.Group()
    hive.position.set(farmX + 3.5 + index * 0.66, farmHeight(3.5 + index * 0.66, -0.75), -0.75 + index * 0.1)
    hive.add(
      mesh(new THREE.BoxGeometry(0.46, 0.3, 0.42), standard(color), [0, 0.28, 0]), mesh(new THREE.BoxGeometry(0.46, 0.26, 0.42), standard(0xfffaf0), [0, 0.57, 0]),
      mesh(new THREE.BoxGeometry(0.54, 0.07, 0.5), standard(0x7a5a3c), [0, 0.74, 0]), mesh(new THREE.BoxGeometry(0.2, 0.04, 0.02), standard(0x3b2c1f), [0, 0.2, 0.215]),
    )
    root.add(hive)
  }
  const bees = Array.from({ length: 12 }, (_, index) => {
    const bee = mesh(new THREE.SphereGeometry(0.028, 8, 6), standard(0xe0a020, { emissive: 0x6b4400 }), [0, 0, 0], false)
    root.add(bee)
    return { bee, phase: index * 0.9, reach: 0.4 + random() * 0.9 }
  })

  const wood = standard(0x8d6238)
  const shop = new THREE.Group()
  shop.position.copy(shopAt)
  for (const x of [-1, 1]) for (const z of [-0.5, 0.5]) shop.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, z > 0 ? 1.35 : 1.65, 8), wood, [x, z > 0 ? 0.67 : 0.82, z]))
  const awning = new THREE.Group()
  awning.position.set(0, 1.52, 0)
  awning.rotation.x = 0.27
  for (let stripe = 0; stripe < 9; stripe++) awning.add(mesh(new THREE.BoxGeometry(0.262, 0.05, 1.4), standard(stripe % 2 ? 0xfff6e2 : 0xb05c38), [-1.04 + stripe * 0.26, 0, 0.03]))
  shop.add(awning, mesh(new THREE.BoxGeometry(2.1, 0.5, 0.6), standard(0xa5763f), [0, 0.25, 0.35]), mesh(new THREE.BoxGeometry(2.2, 0.06, 0.72), wood, [0, 0.53, 0.35]))
  for (const [index, color] of [0x8c4a24, 0xd18a2e, 0xb93f30, 0x7f9c48].entries()) {
    const x = -0.78 + index * 0.52
    shop.add(mesh(new THREE.BoxGeometry(0.42, 0.14, 0.44), standard(0xd9b27c), [x, 0.63, 0.35]))
    const fruit = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.06, 1), standard(color, { roughness: 0.5 }), 14)
    const dummy = new THREE.Object3D()
    for (let i = 0; i < 14; i++) {
      dummy.position.set(x - 0.14 + (i % 4) * 0.093 + random() * 0.02, 0.71 + (i > 11 ? 0.05 : 0), 0.22 + Math.floor(i / 4) * 0.09)
      dummy.updateMatrix()
      fruit.setMatrixAt(i, dummy.matrix)
    }
    fruit.castShadow = true
    shop.add(fruit)
  }
  root.add(shop)

  // The member's own palm: a stone ring, a name sign, and dates that ripen while its step is shown.
  const ring = mesh(new THREE.TorusGeometry(0.72, 0.07, 8, 48).rotateX(Math.PI / 2), standard(0xf4e6c8), [palmAt.x, 0.04, palmAt.z])
  const glow = mesh(new THREE.RingGeometry(0.93, 1, 64).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0xc4602c, transparent: true, side: THREE.DoubleSide, depthWrite: false, toneMapped: false }), [palmAt.x, 0.06, palmAt.z], false)
  const ownPalm = scatter(palmGeometry({ height: 1.62, fronds: 22, reach: 1.12, seed: 33 }), plants, [{ x: palmAt.x, z: palmAt.z, turn: 0.6 }])
  const sign = new THREE.Group()
  sign.position.set(palmAt.x + 0.72, 0, palmAt.z + 0.42)
  sign.rotation.y = -0.1
  sign.add(mesh(new THREE.BoxGeometry(0.05, 0.5, 0.05), wood, [0, 0.25, 0]), mesh(new THREE.BoxGeometry(0.52, 0.3, 0.05), standard(0xfff6e2), [0, 0.6, 0]), mesh(new THREE.BoxGeometry(0.34, 0.035, 0.02), standard(0x496247), [0, 0.65, 0.03], false), mesh(new THREE.BoxGeometry(0.22, 0.03, 0.02), standard(0xb05c38), [-0.06, 0.56, 0.03], false))
  const fruitColor = standard(0x9aa84a, { roughness: 0.45 })
  const clusters = Array.from({ length: 6 }, (_, index) => {
    const angle = index * 1.05 + 0.35
    const cluster = new THREE.Group()
    cluster.position.set(palmAt.x + Math.cos(angle) * 0.3, 1.5, palmAt.z + Math.sin(angle) * 0.3)
    const dates = new THREE.InstancedMesh(new THREE.SphereGeometry(0.045, 8, 6).scale(0.8, 1.2, 0.8), fruitColor, 18)
    const dummy = new THREE.Object3D()
    for (let i = 0; i < 18; i++) {
      const down = i / 18
      const turn = i * 2.4
      const spread = 0.12 * Math.sin(Math.PI * (0.2 + down * 0.72))
      dummy.position.set(Math.cos(turn) * spread, -down * 0.42, Math.sin(turn) * spread)
      dummy.updateMatrix()
      dates.setMatrixAt(i, dummy.matrix)
    }
    dates.castShadow = true
    cluster.add(dates)
    root.add(cluster)
    return cluster
  })
  root.add(ring, glow, ownPalm, sign)

  // Home: a sand-coloured house with a wind tower, and a shaded community table beside it.
  const wall = standard(0xf1dcb6)
  const trim = standard(0xfff5df)
  const door = standard(0x3f6150)
  const lit = new THREE.MeshStandardMaterial({ color: 0xffd58a, emissive: 0xffa83d, emissiveIntensity: 0.7, roughness: 0.4 })
  const house = new THREE.Group()
  house.position.set(homeX - 1.15, 0, -0.1)
  house.add(
    mesh(new THREE.BoxGeometry(2.5, 1.5, 2), wall, [0, 0.75, 0]), mesh(new THREE.BoxGeometry(2.66, 0.12, 2.16), trim, [0, 1.52, 0]),
    mesh(new THREE.BoxGeometry(1.3, 0.75, 1.4), wall, [0.45, 1.9, -0.15]), mesh(new THREE.BoxGeometry(1.44, 0.1, 1.54), trim, [0.45, 2.3, -0.15]),
    mesh(new THREE.BoxGeometry(0.62, 2.5, 0.62), wall, [-0.82, 1.6, -0.5]), mesh(new THREE.BoxGeometry(0.76, 0.1, 0.76), trim, [-0.82, 2.88, -0.5]),
    mesh(new THREE.BoxGeometry(0.46, 0.72, 0.06), door, [0, 0.36, 1.01]), mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.06, 24, 1, false, 0, Math.PI).rotateX(Math.PI / 2).rotateZ(Math.PI / 2), door, [0, 0.72, 1.01]),
    mesh(new THREE.BoxGeometry(0.9, 0.07, 0.5), trim, [0, 0.035, 1.25]),
  )
  for (const x of [-0.76, 0.76]) house.add(mesh(new THREE.BoxGeometry(0.34, 0.5, 0.05), lit, [x, 0.86, 1.005], false), mesh(new THREE.BoxGeometry(0.44, 0.05, 0.1), trim, [x, 0.58, 1.02]))
  for (const x of [0.2, 0.7]) house.add(mesh(new THREE.BoxGeometry(0.22, 0.36, 0.05), lit, [x, 1.94, 0.56], false))
  for (const x of [-0.15, 0, 0.15]) house.add(mesh(new THREE.BoxGeometry(0.07, 0.6, 0.04), standard(0x7a5a3c), [-0.82 + x, 2.42, -0.175]))
  root.add(house)

  const shade = new THREE.PlaneGeometry(2.5, 2.1, 12, 12).rotateX(-Math.PI / 2)
  const cloth = shade.getAttribute('position')
  for (let i = 0; i < cloth.count; i++) cloth.setY(i, -0.3 * Math.cos((cloth.getX(i) / 2.5) * Math.PI) * Math.cos((cloth.getZ(i) / 2.1) * Math.PI))
  shade.computeVertexNormals()
  root.add(mesh(shade, standard(0xb9663f, { side: THREE.DoubleSide }), [tableAt.x, 1.85, tableAt.z - 0.1]))
  for (const x of [-1.2, 1.2]) for (const z of [-1.1, 0.9]) root.add(mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.85, 8), wood, [tableAt.x + x, 0.92, tableAt.z + z]))
  root.add(mesh(new THREE.BoxGeometry(1.7, 0.07, 0.72), standard(0xd9b27c), [tableAt.x, 0.55, tableAt.z]), mesh(new THREE.BoxGeometry(1.3, 0.5, 0.4), wood, [tableAt.x, 0.27, tableAt.z]))
  for (const x of [-0.55, 0.55]) root.add(mesh(new THREE.CylinderGeometry(0.17, 0.12, 0.07, 20), standard(0xfff6e2), [tableAt.x + x, 0.62, tableAt.z]), mesh(new THREE.SphereGeometry(0.12, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), standard(0x8c4a24), [tableAt.x + x, 0.64, tableAt.z]))

  // People: a grower, the visiting family, and neighbours at the table.
  const place = (figure: ReturnType<typeof person>, x: number, z: number, turn: number) => {
    figure.group.position.set(x, 0, z)
    figure.group.rotation.y = turn
    root.add(figure.group)
    return figure
  }
  const grower = place(person({ clothes: 0xfffaf0, robe: true }, 1.02), palmAt.x - 0.95, palmAt.z + 0.75, 0.9)
  const family = [
    place(person({ clothes: 0x2f3d45, robe: true, head: 0x2f3d45 }, 0.96), 0, 0, 0),
    place(person({ clothes: 0xf5f0e4, robe: true, head: 0xc96a48 }, 1.02), 0, 0, 0),
    place(person({ clothes: 0xe0a13c, legs: 0x50705a, head: 0x3b2a1e }, 0.66), 0, 0, 0),
  ]
  const neighbours = [
    place(person({ clothes: 0x5c8a86, robe: true, head: 0x5c8a86 }, 0.94), tableAt.x - 0.75, tableAt.z - 0.68, 0.2),
    place(person({ clothes: 0xfffaf0, robe: true }, 1), tableAt.x + 0.1, tableAt.z - 0.72, 0),
    place(person({ clothes: 0xd07c4c, legs: 0x3f5566, head: 0x3b2a1e }, 0.7), tableAt.x + 1.1, tableAt.z + 0.25, -1.5),
  ]

  const packed = new THREE.Vector3(shopAt.x + 1.3, 0.6, shopAt.z + 0.5)
  const toHome = route(packed, doorAt.clone().setZ(doorAt.z + 0.15), 4.3)
  const toTable = route(packed, tableAt.clone(), 5.1)
  const boxes = [harvestBox(), harvestBox()]
  root.add(toHome.dots, toTable.dots, ...boxes)

  let step = -1
  let since = 0
  let ripe = 0
  let path = 0
  const unripe = new THREE.Color(0x9fb255)
  const golden = new THREE.Color(0xe8a52c)
  const amber = new THREE.Color(0xc4661f)
  const anchors = {
    farm: new THREE.Vector3(farmX - 2.4, 3.1, -1.2),
    family: new THREE.Vector3(palmAt.x + 1.6, 1.25, palmAt.z + 1.1),
    palm: new THREE.Vector3(palmAt.x, 2.75, palmAt.z),
    harvest: new THREE.Vector3(palmAt.x + 0.95, 1.15, palmAt.z + 0.42),
    home: new THREE.Vector3(homeX - 1.3, 3.25, -0.2),
    community: new THREE.Vector3(tableAt.x + 0.2, 2.15, tableAt.z),
    shop: new THREE.Vector3(shopAt.x, 2, shopAt.z),
  }

  return {
    root, anchors,
    view: () => (portrait() ? tall : wide)[currentStep()] ?? wide[0],
    update: ({ time, delta, still }) => {
      if (step !== currentStep()) { step = currentStep(); since = 0 }
      since += delta
      const settle = (now: number, wanted: number, speed: number) => still ? wanted : glide(now, wanted, delta, speed)
      wind.value = time
      anchors.home.y = portrait() ? 5 : 3.25

      ripe = step === 0 ? settle(ripe, 0.1, 5) : step === 1 ? settle(ripe, 1, 0.75) : settle(ripe, 1, 4)
      fruitColor.color.copy(unripe).lerp(golden, Math.min(1, ripe * 1.6)).lerp(amber, THREE.MathUtils.clamp(ripe * 2.2 - 1.5, 0, 0.7))
      clusters.forEach((cluster, index) => {
        cluster.scale.setScalar(0.5 + ripe * 1.25)
        cluster.rotation.z = Math.sin(time * 1.4 + index) * 0.04
      })
      const pulse = still ? 0.5 : (time * 0.5) % 1
      glow.scale.setScalar(0.8 + pulse * 0.75)
      ;(glow.material as THREE.MeshBasicMaterial).opacity = step < 2 ? (1 - pulse) * 0.85 : 0

      // Boxes fly from the farm shop: one home and one to the community table, then a repeat order.
      path = settle(path, step >= 2 ? 1 : 0, step >= 2 ? 1.5 : 5)
      toHome.show(path)
      toTable.show(step === 2 ? path : 0)
      boxes.forEach((box, index) => {
        const line = index ? toTable : toHome
        const moving = step === 2 || (step === 3 && !index)
        const progress = still ? 0.55 : THREE.MathUtils.clamp(((since - 0.9 - index * 0.5) % 5.2) / 3, 0, 1)
        const eased = progress * progress * (3 - 2 * progress)
        box.visible = moving
        box.position.copy(line.curve.getPoint(eased))
        box.rotation.y = eased * Math.PI * 2
        box.rotation.z = Math.sin(eased * Math.PI) * 0.12
        box.scale.setScalar(1 + Math.sin(eased * Math.PI) * 0.75)
      })

      // The family walks in, then stops at its palm; later it waits at home for the box, and returns at the end.
      const groups: Record<number, [number, number]> = { 0: [palmAt.x + 1.65, palmAt.z + 1.1], 1: [palmAt.x + 1.45, palmAt.z + 0.75], 2: [homeX - 1.95, 2.5], 3: [farmX + 1.7, 2.1] }
      const [x, z] = groups[step] ?? groups[0]
      family.forEach((figure, index) => {
        const wantedX = x + [0, 0.52, 0.22][index]
        const wantedZ = z + [0, -0.12, 0.42][index]
        const entering = (step === 0 || step === 3) && !still ? Math.max(0, 1 - since / 3.4) : 0
        const startX = step === 3 ? 2.2 : 2.6
        figure.group.position.set(wantedX + entering * startX, 0, wantedZ + entering * 0.7)
        const stride = entering > 0.02 ? Math.sin(time * 9 + index) : 0
        figure.group.position.y = Math.abs(stride) * 0.04
        figure.group.rotation.y = entering > 0.02 ? -1.75 : step === 2 ? 0.5 + index * 0.1 : -1.5 + index * 0.25
        figure.group.rotation.z = stride * 0.03
        figure.legs.forEach((leg, side) => { leg.rotation.x = stride * (side ? -0.5 : 0.5) })
        figure.arms[1].rotation.x = step === 2 ? -0.9 : step === 1 && index === 2 ? -2.4 + Math.sin(time * 3) * 0.2 : stride * 0.4
        figure.arms[0].rotation.x = step === 2 ? -0.9 : -stride * 0.4
      })
      grower.arms[1].rotation.z = step === 0 || step === 3 ? 2.3 + Math.sin(time * 5) * 0.35 : step === 1 ? 2.5 : 0.16
      neighbours.forEach((figure, index) => { figure.group.position.y = step === 2 ? Math.abs(Math.sin(time * 3.4 + index)) * 0.06 : 0 })
      bees.forEach(({ bee, phase, reach }) => bee.position.set(farmX + 4.1 + Math.cos(time * 1.3 + phase) * reach, 1.05 + Math.sin(time * 2.1 + phase * 2) * 0.28, -0.5 + Math.sin(time * 1.1 + phase) * reach * 0.6))
    },
  }
}
