// Painted plates, drawn as SVG strings so the same art feeds <img> tags and WebGL textures.
// Colours follow Kosiv painted ceramics: white engobe, copper green, ochre, manganese brown.
const GREEN = '#1f7a43'
const OCHRE = '#f2b134'
const UMBER = '#3b2314'
const ENGOBE = '#fffaec'
const BEET = '#9e1b32'
const CREAM = '#fff6e2'
const DILL = '#3f8f3a'
const CRUST = '#c98230'

function rng(seed) {
  let h = 2166136261
  for (const c of String(seed)) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507)
    h = Math.imul(h ^ (h >>> 13), 3266489909)
    return ((h ^= h >>> 16) >>> 0) / 4294967296
  }
}

const f = (n) => n.toFixed(1)
const at = (x, y, deg, body, s = 1) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(deg)}) scale(${s})">${body}</g>`
const polar = (r, deg) => [r * Math.cos((deg * Math.PI) / 180), r * Math.sin((deg * Math.PI) / 180)]
const around = (n, r, fn, offset = 0) =>
  Array.from({ length: n }, (_, i) => {
    const a = (i * 360) / n + offset
    const [x, y] = polar(r, a)
    return at(x, y, a + 90, fn(i))
  }).join('')

// Smooth closed outline that wobbles like a poured or hand-cut shape.
function blob(rand, r, wobble = 0.1, n = 10, sy = 1) {
  const p = Array.from({ length: n }, (_, i) => {
    const [x, y] = polar(r * (1 - wobble + rand() * wobble * 2), (i * 360) / n)
    return [x, y * sy]
  })
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  const start = mid(p[n - 1], p[0])
  return `M${f(start[0])} ${f(start[1])}` + p.map((q, i) => {
    const m = mid(q, p[(i + 1) % n])
    return `Q${f(q[0])} ${f(q[1])} ${f(m[0])} ${f(m[1])}`
  }).join('') + 'Z'
}

const wrap = (body, seed) => `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="-300 -300 600 600">
<filter id="b" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".022" numOctaves="2" seed="${seed % 97}"/><feDisplacementMap in="SourceGraphic" scale="7" xChannelSelector="R" yChannelSelector="G"/></filter>${body}</svg>`

// ---- rim ornaments -------------------------------------------------------

const tulip = (a, b, line) =>
  `<path d="M0 34C0 14 0 8 0 -4" stroke="${line}" stroke-width="5" fill="none"/>
   <path d="M0 24C-16 22 -24 12 -26 0C-12 2 -2 10 0 24ZM0 24C16 22 24 12 26 0C12 2 2 10 0 24Z" fill="${b}" stroke="${line}" stroke-width="3"/>
   <path d="M0 -2C-20 -6 -22 -26 -15 -38C-9 -32 -5 -30 0 -40C5 -30 9 -32 15 -38C22 -26 20 -6 0 -2Z" fill="${a}" stroke="${line}" stroke-width="4"/>`
const leaf = (fill, line) =>
  `<path d="M0 34C-20 14 -16 -14 0 -34C16 -14 20 14 0 34Z" fill="${fill}" stroke="${line}" stroke-width="4"/><path d="M0 28V-18M0 14l-9 -8M0 14l9 -8M0 0l-8 -7M0 0l8 -7" stroke="${line}" stroke-width="3" fill="none"/>`
const daisy = (petal, core, line) =>
  around(8, 19, () => `<ellipse rx="8" ry="13" fill="${petal}" stroke="${line}" stroke-width="3"/>`) + `<circle r="10" fill="${core}" stroke="${line}" stroke-width="3"/>`
const comb = (c) => `<path d="M-12 0v-22M-4 0v-30M4 0v-30M12 0v-22" stroke="${c}" stroke-width="4" stroke-linecap="round"/>`
const dots = (n, r, c, size, off = 0) => around(n, r, () => `<circle r="${size}" fill="${c}"/>`, off)
const ring = (r, c, w) => `<circle r="${r}" fill="none" stroke="${c}" stroke-width="${w}"/>`

function wave(r, amp, n, c, w) {
  const pts = Array.from({ length: n * 12 }, (_, i) => polar(r + amp * Math.sin((i / 12) * Math.PI * 2), (i * 360) / (n * 12)))
  return `<path d="M${pts.map((p) => p.map(f).join(' ')).join('L')}Z" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`
}

const RIMS = [
  // tulips and leaves on white
  () => [ENGOBE, ring(286, GREEN, 12) + ring(197, UMBER, 5) + around(9, 240, () => tulip(OCHRE, GREEN, UMBER)) + around(9, 240, () => leaf(GREEN, UMBER), 20) + dots(36, 208, UMBER, 3)],
  // wave and daisies on green
  () => [GREEN, ring(287, OCHRE, 9) + ring(196, ENGOBE, 6) + wave(238, 20, 10, ENGOBE, 7) + around(10, 258, () => `<circle r="9" fill="${OCHRE}"/>`, 9 + 18) + around(10, 219, () => daisy(ENGOBE, OCHRE, UMBER).replaceAll('r="10"', 'r="8"'), 9).replaceAll('scale(1)', 'scale(.72)')],
  // combed sun on ochre
  () => [OCHRE, ring(287, UMBER, 8) + ring(197, GREEN, 9) + around(18, 226, (i) => (i % 2 ? comb(UMBER) : `<path d="M-16 8L0 -38L16 8Z" fill="${GREEN}" stroke="${UMBER}" stroke-width="4"/>`)) + dots(18, 268, ENGOBE, 7, 10)],
  // daisies on manganese brown
  () => [UMBER, ring(286, OCHRE, 8) + ring(196, OCHRE, 5) + around(8, 241, () => daisy(ENGOBE, OCHRE, UMBER)) + around(8, 241, () => leaf(GREEN, ENGOBE), 22.5) + dots(48, 208, ENGOBE, 2.5)],
  // double leaf vine on white
  () => [ENGOBE, ring(288, UMBER, 9) + ring(197, GREEN, 9) + wave(240, 10, 14, UMBER, 5) + around(28, 240, (i) => `<g transform="translate(0 ${i % 2 ? 17 : -17}) rotate(${i % 2 ? 150 : 30}) scale(.62)">${leaf(i % 4 < 2 ? GREEN : OCHRE, UMBER)}</g>`)]
]

// The runs of copper glaze that Kosiv plates are known for.
function runs(rand) {
  return Array.from({ length: 7 }, () => {
    const len = 30 + rand() * 60
    const w = 9 + rand() * 10
    const [x, y] = polar(292, rand() * 360)
    const deg = (Math.atan2(y, x) * 180) / Math.PI + 90
    return at(x, y, deg, `<path d="M${f(-w)} 0C${f(-w)} ${f(len * 0.6)} ${f(-w * 0.7)} ${f(len)} 0 ${f(len)}S${f(w)} ${f(len * 0.6)} ${f(w)} 0Z" fill="#3da564" opacity=".34"/>`)
  }).join('')
}

export function rimSvg(seed) {
  const n = Number(seed) || 0
  const rand = rng(`rim${seed}`)
  const [ground, ornament] = RIMS[n % RIMS.length]()
  return wrap(`<circle r="296" fill="${ground}"/><g filter="url(#b)">${runs(rand)}${ornament}</g>
    <circle r="190" fill="${ENGOBE}"/><g filter="url(#b)">${ring(176, n % 2 ? GREEN : OCHRE, 4)}${daisy(GREEN, OCHRE, UMBER)}${dots(12, 46, UMBER, 4)}</g>
    <circle r="187" fill="none" stroke="#3b2314" stroke-opacity=".16" stroke-width="10"/><circle r="293" fill="none" stroke="#3b2314" stroke-opacity=".28" stroke-width="5"/>`, n)
}

// ---- food ----------------------------------------------------------------

const O = `stroke="${UMBER}" stroke-width="4" stroke-linejoin="round"`
const shade = (d, fill, extra = '') => `<path d="${d}" transform="translate(5 9)" fill="#2b1710" opacity=".22"/><path d="${d}" fill="${fill}" ${O}/>${extra}`
const dill = (x, y, deg, s = 1) =>
  at(x, y, deg, `<path d="M0 26V-26M0 12l-14 -12M0 12l14 -12M0 0l-13 -12M0 0l13 -12M0 -12l-9 -10M0 -12l9 -10" stroke="${DILL}" stroke-width="5" stroke-linecap="round" fill="none"/>`, s)
const cream = (rand, x, y, r) =>
  at(x, y, rand() * 360, `<path d="${blob(rand, r, 0.1, 8)}" fill="${CREAM}" stroke="#d9b98a" stroke-width="3"/><path d="M${f(-r * 0.5)} 0C${f(-r * 0.4)} ${f(-r * 0.6)} ${f(r * 0.5)} ${f(-r * 0.5)} ${f(r * 0.45)} ${f(r * 0.1)}S${f(-r * 0.2)} ${f(r * 0.4)} ${f(-r * 0.08)} ${f(-r * 0.02)}" fill="none" stroke="#e3c79b" stroke-width="5" stroke-linecap="round"/>`)
const scatter = (rand, n, rMax, fn, rMin = 0) =>
  Array.from({ length: n }, (_, i) => {
    const [x, y] = polar(rMin + Math.sqrt(rand()) * (rMax - rMin), rand() * 360)
    return at(x, y, rand() * 360, fn(i))
  }).join('')

function soup(rand, base, light, bits) {
  return `<circle r="178" fill="${base}"/><circle r="178" fill="none" stroke="#2b1710" stroke-opacity=".3" stroke-width="9"/>
    <path d="${blob(rand, 140, 0.07)}" fill="${light}" opacity=".45"/>${bits}
    ${scatter(rand, 26, 160, () => `<circle r="${f(3 + rand() * 6)}" fill="${OCHRE}" opacity=".75"/>`)}`
}
const pancake = (rand, r) =>
  shade(blob(rand, r, 0.05, 14), CRUST, `<path d="${blob(rand, r * 0.82, 0.07, 12)}" fill="#eab35b"/>${scatter(rand, 16, r * 0.72, () => `<path d="M-9 0Q0 -6 9 0" stroke="${rand() > 0.5 ? CRUST : '#f7d48c'}" stroke-width="5" fill="none" stroke-linecap="round"/>`)}`)
const dumpling = () =>
  shade('M-66 8C-62 -44 -30 -62 0 -62S62 -44 66 8C40 26 -40 26 -66 8Z', '#f6e3b8',
    `<path d="M-56 -6C-48 -42 -26 -50 0 -50S48 -42 56 -6" fill="none" stroke="#d9b87c" stroke-width="4"/>` +
    [-60, -36, -12, 12, 36, 60].map((a) => `<path d="M0 -61V-48" transform="rotate(${a}) scale(1 .98)" stroke="${UMBER}" stroke-width="3.5" stroke-linecap="round"/>`).join('') +
    `<ellipse cx="-12" cy="-16" rx="22" ry="9" fill="#fff3d2"/>`)
const roll = () =>
  shade('M-72 -26C-40 -40 40 -40 72 -26C82 -8 82 12 70 28C36 40 -36 40 -70 28C-82 12 -82 -8 -72 -26Z', '#b9c65a',
    `<path d="M-70 0C-30 -10 30 -10 72 0M-30 -5L-46 -28M0 -8L-8 -34M30 -5L42 -30M-30 -5L-44 24M4 -8L0 34M34 -4L44 26" fill="none" stroke="#e6e8a0" stroke-width="5" stroke-linecap="round"/>`)
const cherry = (r = 15) => shade(`M${r} 0A${r} ${r} 0 1 1 ${-r} 0A${r} ${r} 0 1 1 ${r} 0Z`, BEET, `<ellipse cx="-5" cy="-5" rx="4" ry="3" fill="#f3a3ae"/>`)
const onion = (c = '#e7a64a') => `<path d="M-14 6C-10 -12 10 -12 14 6" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round"/>`
const egg = `<ellipse rx="34" ry="27" fill="#fffdf6" ${O}/><circle r="15" fill="${OCHRE}"/><circle cx="-4" cy="-4" r="5" fill="#ffd877"/>`
const mushroom = `<path d="M-24 4C-26 -20 26 -20 24 4C14 8 8 6 7 10V24H-7V10C-8 6 -14 8 -24 4Z" fill="#b98a5c" ${O}/><path d="M-12 -4C-8 -9 8 -9 12 -4" stroke="#e7cba2" stroke-width="4" fill="none"/>`

function cup(rand, liquid, bits) {
  return `<circle r="172" fill="${ENGOBE}" ${O}/>${wave(148, 8, 16, GREEN, 6)}
    <path d="M96 -22C160 -44 176 44 96 24" fill="none" stroke="${UMBER}" stroke-width="30"/><path d="M96 -22C160 -44 176 44 96 24" fill="none" stroke="${OCHRE}" stroke-width="20"/>
    <circle cx="5" cy="9" r="118" fill="#2b1710" opacity=".22"/><circle r="116" fill="${OCHRE}" ${O}/><circle r="99" fill="${liquid}" ${O}/>
    <path d="M-72 -34C-54 -66 -20 -80 12 -78" stroke="#fff" stroke-opacity=".55" stroke-width="8" fill="none" stroke-linecap="round"/>${bits}`
}

const FOOD = {
  'borshch-z-pampushkamy': (r) =>
    soup(r, '#8a1730', '#b7304a',
      scatter(r, 22, 150, () => `<path d="M-20 0Q0 -9 20 0" stroke="${r() > 0.35 ? '#5e0d1f' : '#e7b98c'}" stroke-width="9" fill="none" stroke-linecap="round"/>`) +
      scatter(r, 9, 140, () => `<ellipse rx="13" ry="8" fill="#d8a06a" ${O}/>`)) +
    cream(r, 14, -6, 56) + dill(2, -18, 30, 1.1) + dill(40, 14, 100, 0.8) +
    [[-112, 58, 0], [-54, 114, 60]].map(([x, y, a]) => at(x, y, a, shade(blob(r, 50, 0.04, 9), '#e0a04a', `<path d="${blob(r, 34, 0.08, 8)}" transform="translate(-6 -8)" fill="#f3c67a"/>${scatter(r, 7, 34, () => `<path d="M-5 0H5" stroke="${DILL}" stroke-width="5" stroke-linecap="round"/>`)}`))).join(''),
  'zelenyi-borshch': (r) =>
    soup(r, '#6d8f35', '#93b04c',
      scatter(r, 22, 150, () => `<path d="M0 22C-13 8 -11 -10 0 -22C11 -10 13 8 0 22Z" fill="#2f6b2e"/>`) +
      scatter(r, 8, 135, () => `<rect x="-14" y="-12" width="28" height="24" rx="4" fill="#f3d98f" ${O}/>`)) +
    at(-62, -44, 20, egg, 1.25) + at(50, 62, -30, egg, 1.25) + cream(r, 44, -44, 40) + dill(40, -50, 40),
  'varenyky-z-kartopleiu': (r) =>
    `<path d="${blob(r, 150, 0.06)}" fill="#f7d98e" opacity=".7"/>` +
    around(7, 108, () => dumpling()) + cream(r, 0, 0, 46) +
    scatter(r, 18, 150, () => onion(r() > 0.5 ? '#b5651d' : '#e7a64a'), 40) + dill(0, -4, 20),
  deruny: (r) =>
    [[-66, -58], [66, -48], [58, 72], [-62, 66]].map(([x, y]) => at(x, y, r() * 360, pancake(r, 82))).join('') +
    at(0, 4, 40, pancake(r, 78)) + cream(r, 0, 0, 46) + dill(4, -8, 15) + dill(-96, 10, 80, 0.8) + dill(90, 14, 10, 0.8),
  'kotleta-po-kyivsky': (r) =>
    `<path d="${blob(r, 120, 0.08)}" transform="translate(40 60) scale(1 .75)" fill="#ffdf7a" opacity=".85"/>` +
    at(66, -66, 0, shade(blob(r, 84, 0.09, 11), '#f8e5a8', `<path d="M-50 8C-40 -44 50 -46 46 4S-22 44 -18 4S14 -18 12 4" fill="none" stroke="#e3c16d" stroke-width="8" stroke-linecap="round"/>`)) +
    at(-34, 46, -28, shade('M-124 4C-118 -54 -30 -70 40 -58C96 -48 130 -22 128 6C124 44 60 62 -20 60C-86 58 -122 40 -124 4Z', '#d18a33',
      scatter(r, 46, 96, () => `<path d="M-5 0H5" stroke="${r() > 0.5 ? '#f3c46f' : '#9a5a1b'}" stroke-width="6" stroke-linecap="round"/>`).replace(/^/, '<g transform="scale(1.1 .5)">') + '</g>' +
      `<ellipse cx="96" cy="2" rx="25" ry="36" fill="#fff0cf" ${O}/><ellipse cx="97" cy="4" rx="11" ry="17" fill="#8fbf4d"/>`)) +
    dill(-110, -60, -20, 1.2) + dill(-84, -84, 30) + dill(84, -80, 20, 0.9),
  holubtsi: (r) =>
    `<path d="${blob(r, 160, 0.06)}" fill="#c8402a" stroke="#8a2417" stroke-width="5"/>` +
    scatter(r, 14, 140, () => `<circle r="8" fill="${OCHRE}" opacity=".7"/>`) +
    at(-8, -78, -8, roll()) + at(6, 2, 6, roll()) + at(-6, 82, -4, roll()) + cream(r, 24, 4, 36) + dill(26, -2, 20),
  banosh: (r) =>
    shade(blob(r, 150, 0.06, 12), '#f3c443', `<path d="${blob(r, 112, 0.1)}" fill="#f9da76"/><path d="M-84 30C-60 -70 70 -80 76 0S-30 70 -24 6" fill="none" stroke="#e2ab26" stroke-width="9" stroke-linecap="round"/>`) +
    scatter(r, 24, 92, () => { const s = 11 + r() * 9; return `<path d="M${-s} ${-s * 0.7}L${s * 0.8} ${-s}L${s} ${s * 0.7}L${-s * 0.7} ${s}Z" fill="#fffdf4" stroke="#cdb88c" stroke-width="3"/>` }) +
    around(6, 104, () => mushroom, 12) + dill(-6, -10, 30) + dill(34, 30, 100, 0.8),
  syrnyky: (r) =>
    `<path d="${blob(r, 146, 0.12, 9)}" fill="${BEET}" opacity=".92"/>` +
    [[-58, -46], [64, -34], [0, 64]].map(([x, y]) => at(x, y, r() * 360, shade(blob(r, 72, 0.03, 12), '#d48f3a', `<path d="${blob(r, 58, 0.05, 11)}" fill="#f0c071"/><path d="${blob(r, 38, 0.1, 9)}" fill="#d99a48" opacity=".6"/>`))).join('') +
    cream(r, 4, -8, 38) + [[-4, -14], [20, 4], [-104, 44], [112, 34], [60, 112], [-70, 108], [-8, -118]].map(([x, y]) => at(x, y, r() * 360, cherry())).join(''),
  medivnyk: (r) =>
    at(0, 0, -24, shade('M-128 -66H120L128 62H-124Z', '#fff3d8', [0, 1, 2, 3, 4].map((i) => `<rect x="-125" y="${-60 + i * 25}" width="250" height="13" rx="3" fill="${i % 2 ? '#a85f22' : '#bd7430'}"/>`).join('') + scatter(r, 22, 100, () => `<circle r="4" fill="#8c4a17"/>`).replace(/^/, '<g transform="scale(1.1 .5)">') + '</g>')) +
    `<path d="M-120 100C-60 150 40 150 96 104" fill="none" stroke="${OCHRE}" stroke-width="11" stroke-linecap="round"/>` + dots(5, 138, '#bd7430', 7, 12),
  'salo-na-hrinkakh': (r) =>
    [[-76, -20, -14], [0, 12, 4], [78, -8, 16]].map(([x, y, a]) => at(x, y, a, shade('M-36 -104C-16 -114 20 -114 38 -102C44 -40 44 50 36 102C12 112 -18 112 -38 100C-46 40 -44 -50 -36 -104Z', '#7a4522',
      scatter(r, 12, 30, () => `<circle r="4" fill="#a4683a"/>`) +
      `<path d="M-28 -78C-10 -92 10 -66 28 -80C36 -40 24 -10 32 30C32 60 18 76 26 80C8 92 -10 70 -28 82C-36 40 -22 10 -32 -24C-32 -50 -24 -60 -28 -78Z" fill="#fbe6dc" ${O}/><path d="M-20 -50C0 -60 10 -40 22 -50M-22 0C-4 -10 8 10 24 0M-22 46C-4 36 8 56 24 46" stroke="#e9a3a0" stroke-width="7" fill="none" stroke-linecap="round"/>`))).join('') +
    scatter(r, 13, 130, () => `<circle r="9" fill="none" stroke="${DILL}" stroke-width="6"/>`) + at(-132, 84, 20, `<path d="M0 -24C-20 -8 -18 20 0 20S20 -8 0 -24Z" fill="${ENGOBE}" ${O}/>`) + dill(126, 92, 40),
  'oseledets-z-buriakom': (r) =>
    `<g>${scatter(r, 24, 145, () => `<rect x="-15" y="-15" width="30" height="30" rx="5" fill="${r() > 0.4 ? BEET : '#c23a55'}" ${O}/>`, 40)}</g>` +
    [0, 1, 2, 3, 4].map((i) => at(-92 + i * 46, 40 - i * 20, 16, shade('M-22 -62C-6 -72 14 -70 22 -60C28 -20 28 24 20 60C4 70 -12 68 -22 58C-28 20 -28 -24 -22 -62Z', '#c9d2d3', `<path d="M-10 -58C-16 -20 -16 20 -10 56" stroke="#5d7480" stroke-width="9" fill="none"/><path d="M8 -54C12 -20 12 20 8 52" stroke="#e8b9ad" stroke-width="8" fill="none"/>`))).join('') +
    [[-50, 2], [40, -30], [96, -60]].map(([x, y]) => at(x, y, 0, `<ellipse rx="26" ry="21" fill="none" stroke="#b768a0" stroke-width="7"/><ellipse rx="15" ry="11" fill="none" stroke="#f3d9ea" stroke-width="5"/>`)).join('') +
    cream(r, -70, 104, 32) + dill(4, 4, 60) + dill(-66, 98, 20, 0.8),
  solinnia: (r) =>
    `<g>${scatter(r, 34, 130, () => `<path d="M-30 0C-14 -20 14 16 30 -4" stroke="${r() > 0.5 ? '#f1edc0' : '#d8dd9a'}" stroke-width="8" fill="none" stroke-linecap="round"/>`)}</g>` +
    [[-84, -50, 20], [-62, 10, 14], [-74, 70, 30]].map(([x, y, a]) => at(x, y, a, shade('M-70 0C-66 -26 -30 -30 0 -28S66 -26 72 0C66 24 30 28 0 28S-66 26 -70 0Z', '#5d8a2f', scatter(r, 12, 20, () => `<circle r="3.5" fill="#a9c962"/>`).replace(/^/, '<g transform="scale(2.6 1)">') + '</g>'))).join('') +
    [[70, -70, 44], [92, 24, 40], [30, 88, 44]].map(([x, y, s]) => at(x, y, r() * 360, shade(blob(r, s, 0.03, 10), '#d8452c', `<ellipse cx="-12" cy="-12" rx="12" ry="8" fill="#f69a7d"/><path d="M0 6l-9 -6M0 6l9 -6M0 6v11" stroke="${GREEN}" stroke-width="5" stroke-linecap="round"/>`))).join('') +
    dill(10, -20, 10, 1.3) + dill(24, 18, 70) + at(0, -112, 10, `<path d="M0 -22C-18 -8 -16 18 0 18S18 -8 0 -22Z" fill="${ENGOBE}" ${O}/>`),
  uzvar: (r) => cup(r, '#9c4a1c', at(-20, 14, 0, `<circle r="36" fill="#ecc583" ${O}/>${around(5, 13, () => `<path d="M0 -8C-6 0 -5 7 0 8S6 0 0 -8Z" fill="${UMBER}"/>`)}`) + at(42, -26, 20, cherry(20)) + at(34, 40, 0, cherry(16))),
  kvas: (r) => cup(r, '#5a2c10', `<path d="${blob(r, 80, 0.07, 12)}" fill="#e9c48c"/>${scatter(r, 34, 72, () => `<circle r="${f(3 + r() * 6)}" fill="#fff0d0" stroke="#c99b5c" stroke-width="2"/>`)}`),
  'karpatskyi-chai': (r) => cup(r, '#c98a1e', at(-18, 10, -30, leaf(GREEN, UMBER), 1) + at(34, -20, 50, leaf(GREEN, UMBER), 0.8) + scatter(r, 8, 70, () => `<circle r="6" fill="#fff0b8" stroke="${UMBER}" stroke-width="2"/>`))
}

export const hasFood = (slug) => slug in FOOD

export function foodSvg(slug) {
  return wrap(`<g filter="url(#b)">${FOOD[slug](rng(slug))}</g>`, slug.length)
}

const cache = new Map()
export function svgUrl(key, make) {
  if (!cache.has(key)) cache.set(key, `data:image/svg+xml,${encodeURIComponent(make())}`)
  return cache.get(key)
}
export const rimUrl = (id) => svgUrl(`rim:${id % RIMS.length}:${id % 2}`, () => rimSvg(id))
export const foodUrl = (slug) => (hasFood(slug) ? svgUrl(`food:${slug}`, () => foodSvg(slug)) : null)
