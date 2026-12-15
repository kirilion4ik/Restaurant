// WebGL plate: one lathed ceramic body whose painting and food are swapped while it stands edge-on.
import {
  CanvasTexture, Color, DirectionalLight, DoubleSide, Group, LatheGeometry, MathUtils, Mesh, MeshBasicMaterial,
  MeshPhysicalMaterial, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene, SRGBColorSpace,
  Vector2, WebGLRenderer
} from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { foodUrl, rimUrl } from './art.js'

const SIZE = 1024
const FOOD_LAYERS = 9
const CAMERA_Z = 14
const FOV = 30

const loadImage = (src) =>
  new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })

async function texture(src, round) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = SIZE
  if (src) {
    const ctx = canvas.getContext('2d')
    const img = await loadImage(src)
    if (round) {
      const r = SIZE * 0.31
      const k = (2 * r) / Math.min(img.width, img.height)
      ctx.arc(SIZE / 2, SIZE / 2, r, 0, Math.PI * 2)
      ctx.clip()
      ctx.drawImage(img, (SIZE - img.width * k) / 2, (SIZE - img.height * k) / 2, img.width * k, img.height * k)
    } else ctx.drawImage(img, 0, 0, SIZE, SIZE)
  }
  const tex = new CanvasTexture(canvas)
  tex.colorSpace = SRGBColorSpace
  tex.anisotropy = 8
  return tex
}

function plateGeometry() {
  // radius, height: foot, well, shoulder, flared rim, rolled lip, underside
  const profile = [[0.01, 0], [1.75, 0], [1.9, 0.05], [2.02, 0.16], [2.2, 0.24], [2.8, 0.4], [2.92, 0.43], [2.98, 0.4], [2.97, 0.34], [2.75, 0.26], [2.1, 0.06], [1.9, -0.1], [1.5, -0.14], [0.01, -0.14]]
  const geo = new LatheGeometry(profile.map(([x, y]) => new Vector2(x, y)), 128)
  // Project the painting straight down instead of wrapping it around the lathe.
  const { position, uv } = geo.attributes
  for (let i = 0; i < position.count; i++) uv.setXY(i, 0.5 + position.getX(i) / 6, 0.5 - position.getZ(i) / 6)
  geo.rotateX(Math.PI / 2)
  return geo
}

function shadowTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 256
  const ctx = canvas.getContext('2d')
  const g = ctx.createRadialGradient(128, 128, 60, 128, 128, 128)
  g.addColorStop(0, 'rgba(20,14,6,.5)')
  g.addColorStop(0.55, 'rgba(20,14,6,.28)')
  g.addColorStop(1, 'rgba(20,14,6,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 256, 256)
  return new CanvasTexture(canvas)
}

export async function createPlateScene(canvas, dishes) {
  const skins = await Promise.all(
    dishes.map(async (d) => {
      const photo = d.images?.[0]?.url
      const [rim, food] = await Promise.all([texture(rimUrl(d.id)), texture(photo || foodUrl(d.slug), !!photo)])
      return { rim, food, flat: !!photo }
    })
  )

  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  const scene = new Scene()
  const pmrem = new PMREMGenerator(renderer)
  const room = new RoomEnvironment()
  scene.environment = pmrem.fromScene(room, 0.04).texture
  scene.environmentIntensity = 0.34
  const key = new DirectionalLight(0xfff6e6, 1.75)
  key.position.set(-5, 7, 9)
  scene.add(key)
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 60)
  camera.position.z = CAMERA_Z

  const rig = new Group()
  const tilter = new Group()
  const spinner = new Group()
  rig.add(tilter)
  tilter.add(spinner)
  scene.add(rig)

  const glaze = new MeshPhysicalMaterial({ roughness: 0.6, clearcoat: 0.7, clearcoatRoughness: 0.16, side: DoubleSide })
  spinner.add(new Mesh(plateGeometry(), glaze))

  // Food is the same cut-out stacked in thin layers, which gives flat art a real edge.
  const foodGeo = new PlaneGeometry(6, 6)
  const layers = Array.from({ length: FOOD_LAYERS }, (_, i) => {
    const top = i === FOOD_LAYERS - 1
    const mat = new MeshStandardMaterial({ roughness: 0.5, alphaTest: 0.5, color: new Color().setScalar(top ? 1 : 0.55 + i * 0.03) })
    const mesh = new Mesh(foodGeo, mat)
    mesh.position.z = 0.03 + i * 0.026
    spinner.add(mesh)
    return mesh
  })

  const shadow = new Mesh(new PlaneGeometry(9, 9), new MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false }))
  shadow.position.set(0.25, -0.75, -2.4)
  rig.add(shadow)

  let current = -1
  function wear(i) {
    if (i === current) return
    current = i
    const skin = skins[i]
    glaze.map = skin.rim
    glaze.needsUpdate = true
    layers.forEach((m, n) => {
      m.material.map = skin.food
      m.material.needsUpdate = true
      m.visible = !skin.flat || n === 0
    })
  }
  wear(0)

  let w = 0
  let h = 0
  function resize() {
    const box = canvas.parentElement.getBoundingClientRect()
    if (!box.width || !box.height || (box.width === w && box.height === h)) return
    w = box.width
    h = box.height
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }

  // pose: index (fractional, halves are edge-on), x/y as viewport fractions from the centre, size as plate diameter in px
  function render({ index, x, y, size, spin, tiltX, tiltY }) {
    const i = MathUtils.clamp(Math.round(index), 0, skins.length - 1)
    wear(i)
    const d = index - i
    const t = MathUtils.clamp((Math.abs(d) - 0.26) / 0.24, 0, 1)
    const eased = t * t * (3 - 2 * t)
    const tilt = MathUtils.lerp(tiltX, d > 0 ? -Math.PI / 2 : Math.PI / 2, eased)
    const worldH = 2 * CAMERA_Z * Math.tan(MathUtils.degToRad(FOV / 2))
    const px = worldH / h
    rig.position.set(x * w * px, -y * h * px, 0)
    rig.scale.setScalar((size * px) / 6)
    tilter.rotation.set(tilt, tiltY * (1 - eased), 0)
    spinner.rotation.z = spin
    shadow.material.opacity = 1 - eased * 0.85
    shadow.scale.y = 1 - eased * 0.7
    renderer.render(scene, camera)
  }

  function dispose() {
    skins.forEach((s) => (s.rim.dispose(), s.food.dispose()))
    scene.traverse((o) => {
      o.geometry?.dispose()
      o.material?.map?.dispose()
      o.material?.dispose()
    })
    scene.environment.dispose()
    room.dispose()
    pmrem.dispose()
    renderer.dispose()
  }

  resize()
  return { resize, render, dispose }
}
