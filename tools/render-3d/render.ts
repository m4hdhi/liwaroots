/**
 * Renders one prop to a transparent canvas: index.html?prop=palm&w=640&h=640.
 * A headless browser screenshots the canvas, then cwebp turns it into public/images/3d/<prop>.webp.
 */
import * as THREE from 'three'
import { farmProp, props } from './props'

const query = new URLSearchParams(location.search)
const name = query.get('prop') ?? 'palm'
const width = Number(query.get('w') ?? 640)
const height = Number(query.get('h') ?? 640)
const canvas = document.getElementById('stage') as HTMLCanvasElement
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true })
renderer.setPixelRatio(1)
renderer.setSize(width, height)
renderer.toneMapping = THREE.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.12
renderer.shadowMap.enabled = true
renderer.shadowMap.type = THREE.PCFShadowMap
renderer.setClearAlpha(0)

const world = new THREE.Scene()
world.add(new THREE.HemisphereLight(0xfff6e4, 0xd9b27c, 1.55))
const farm = name === 'farm' ? farmProp() : undefined
const model = farm?.root ?? props[name]()
world.add(model)

const box = new THREE.Box3().setFromObject(model)
const sphere = box.getBoundingSphere(new THREE.Sphere())
const sun = new THREE.DirectionalLight(0xffe2b4, 3.3)
sun.position.copy(sphere.center).add(new THREE.Vector3(-3, 10, 4).normalize().multiplyScalar(sphere.radius * 4))
sun.target.position.copy(sphere.center)
sun.castShadow = true
sun.shadow.mapSize.setScalar(2048)
sun.shadow.radius = 4
sun.shadow.normalBias = 0.03
sun.shadow.bias = -0.0006
Object.assign(sun.shadow.camera, { left: -sphere.radius * 1.4, right: sphere.radius * 1.4, top: sphere.radius * 1.4, bottom: -sphere.radius * 1.4, near: 0.1, far: sphere.radius * 10 })
world.add(sun, sun.target)
const fill = new THREE.DirectionalLight(0xdcf0f8, 0.6)
fill.position.set(6, 4, 5)
world.add(fill)

const floor = new THREE.Mesh(new THREE.PlaneGeometry(sphere.radius * 6, sphere.radius * 6), new THREE.ShadowMaterial({ opacity: 0.16 }))
floor.rotation.x = -Math.PI / 2
floor.position.y = box.min.y + 0.001
floor.receiveShadow = true
world.add(floor)

const fov = 24
const camera = new THREE.PerspectiveCamera(fov, width / height, 0.1, 200)
const direction = name === 'farm' ? new THREE.Vector3(0.7, 1.05, 1.25) : new THREE.Vector3(0.62, 0.62, 1.0)
const fit = Number(query.get('fit') ?? (name === 'farm' ? 0.8 : 1.06))
const vertical = THREE.MathUtils.degToRad(fov / 2)
const horizontal = Math.atan(Math.tan(vertical) * camera.aspect)
const distance = (sphere.radius * fit) / Math.sin(Math.min(vertical, horizontal))
camera.position.copy(sphere.center).add(direction.normalize().multiplyScalar(distance))
camera.lookAt(sphere.center)
camera.updateProjectionMatrix()
renderer.render(world, camera)

const out: Record<string, [number, number]> = {}
for (const [key, point] of Object.entries(farm?.anchors ?? {})) {
  const p = point.clone().project(camera)
  out[key] = [Math.round(((p.x + 1) / 2) * 1000) / 10, Math.round(((1 - p.y) / 2) * 1000) / 10]
}
document.getElementById('out')!.textContent = JSON.stringify({ done: true, anchors: out })
