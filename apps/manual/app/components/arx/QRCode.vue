<script setup lang="ts">
/*
  The passkey sheet's QR code (QRCodeCard in arx-browser): a code across the card, its
  modules rounded and run together as Iris draws its codes, the three finder squares as
  rounded rings, and the sheet's passkey glyph, a person with a key, in a clear middle. The
  card follows the theme, as the app draws it today (DEV-1503): white with dark modules in
  light mode, near-black with light modules in dark mode.

  The modules are made up: a fixed pattern from a seeded generator, never a real request.
*/
const N = 33
const FINDERS: [number, number][] = [[0, 0], [N - 7, 0], [0, N - 7]]
const MIDDLE = [12, 21] as const

function random(seed: number) {
  return () => {
    seed = (seed + 0x6D2B79F5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const reserved = (x: number, y: number) =>
  FINDERS.some(([fx, fy]) => x >= fx - 1 && x <= fx + 7 && y >= fy - 1 && y <= fy + 7)
  || (x >= MIDDLE[0] && x < MIDDLE[1] && y >= MIDDLE[0] && y < MIDDLE[1])

const path = (() => {
  const next = random(1487)
  const on: boolean[][] = Array.from({ length: N }, (_, y) => Array.from({ length: N }, (_, x) => {
    if (reserved(x, y)) return false
    // The timing lines, then the data.
    if (y === 6 || x === 6) return (x + y) % 2 === 0
    return next() < 0.5
  }))
  // A small alignment square, as larger codes have.
  const ax = N - 9
  for (let y = ax - 2; y <= ax + 2; y++) for (let x = ax - 2; x <= ax + 2; x++)
    on[y]![x] = Math.max(Math.abs(x - ax), Math.abs(y - ax)) !== 1
  const parts: string[] = []
  const r = 0.46
  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      if (!on[y]![x]) continue
      parts.push(`M${x + 0.5 - r} ${y + 0.5}a${r} ${r} 0 1 1 ${r * 2} 0a${r} ${r} 0 1 1 ${-r * 2} 0`)
      // Run into the next module along and below, so neighbours join.
      if (on[y]![x + 1]) parts.push(`M${x + 0.5} ${y + 0.5 - r}h1v${r * 2}h-1z`)
      if (on[y + 1]?.[x]) parts.push(`M${x + 0.5 - r} ${y + 0.5}h${r * 2}v1h${-r * 2}z`)
    }
  }
  return parts.join('')
})()
</script>

<template>
  <div class="qr">
    <svg :viewBox="`-1.5 -1.5 ${N + 3} ${N + 3}`" aria-hidden="true">
      <path :d="path" />
      <g v-for="([x, y], at) in FINDERS" :key="at">
        <rect :x="x + 0.5" :y="y + 0.5" width="6" height="6" rx="1.9" fill="none" stroke-width="1" />
        <rect :x="x + 2" :y="y + 2" width="3" height="3" rx="0.9" />
      </g>
    </svg>
    <i><ArxSymbol name="person.badge.key.fill" /></i>
  </div>
</template>

<style scoped>
.qr {
  position: relative;
  display: grid;
  place-items: center;
  aspect-ratio: 1;
  border-radius: 16px;
  background: #0f0f0f;
  color: #f0f0f0;
}

:root:not([data-theme="dark"]) .qr {
  background: #fff;
  color: #121212;
}

.qr svg {
  display: block;
  width: 100%;
  height: 100%;
  fill: currentColor;
  stroke: currentColor;
}

.qr svg path {
  stroke: none;
}

.qr svg rect:not([fill]) {
  stroke: none;
}

.qr i {
  position: absolute;
  font-size: 30px;
}
</style>
