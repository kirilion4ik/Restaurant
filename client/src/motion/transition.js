import { gsap, calm, ScrollTrigger } from './index.js'

// Page change: copper glaze runs down over the old page and drains off the new one.
const COLUMNS = 7
let paths = []
let covered = false

export function mountGlaze(els) {
  paths = els
}

const edge = (ys) => {
  const step = 100 / (COLUMNS - 1)
  return ys.slice(1).reduce((d, y, i) => {
    const x0 = i * step
    const mid = x0 + step / 2
    return `${d}C${mid} ${ys[i]} ${mid} ${y} ${x0 + step} ${y}`
  }, '')
}

function pour(draw) {
  const tl = gsap.timeline()
  paths.forEach((path, n) => {
    const ys = Array(COLUMNS).fill(0)
    const order = gsap.utils.shuffle([...ys.keys()])
    tl.to(ys, {
      endArray: Array(COLUMNS).fill(100),
      duration: 0.5,
      ease: 'power2.inOut',
      onUpdate: () => path.setAttribute('d', draw(ys.map((y, i) => gsap.utils.clamp(0, 100, y * 1.45 - order[i] * 7.5)), n))
    }, n * 0.09)
  })
  return tl
}

export async function cover() {
  if (calm() || !paths.length || covered) return
  covered = true
  // A hidden tab pauses animation frames; navigation must not wait for them.
  await Promise.race([pour((ys) => `M0 0V${ys[0]}${edge(ys)}V0Z`), new Promise((r) => setTimeout(r, 900))])
}

export function uncover() {
  if (!covered) return
  covered = false
  paths = [...paths].reverse()
  pour((ys) => `M0 100V${ys[0]}${edge(ys)}V100Z`).eventCallback('onComplete', () => {
    paths = [...paths].reverse()
    ScrollTrigger.refresh()
  })
}
