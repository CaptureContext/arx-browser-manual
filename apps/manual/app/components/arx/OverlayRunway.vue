<script setup lang="ts">
import type { ArxOverlay } from '~/utils/arxModel'

// The Runway (Runway.swift): which profile opens a link from another app. The regular one is
// a panel of the window's chrome with the link and Close on top, the search field, the
// profiles in a glass tile and the keys under it. The compact one has no panel: the search
// field with a smaller Close beside it, then the tile. The target is `runway:<profile>`.
defineProps<{ item: Extract<ArxOverlay, { kind: 'runway' }> }>()
</script>

<template>
  <section class="runway" :class="{ 'is-compact': item.compact }" :style="{ left: `${item.x}px`, top: `${item.y}px` }" data-arx="runway">
    <header v-if="!item.compact">
      <span class="runway__title"><b>Open in Profile</b><small>{{ item.link }}</small></span>
      <i class="runway__close glass"><ArxSymbol name="xmark" weight="medium" /></i>
    </header>
    <div class="runway__top">
      <span class="runway__search glass"><ArxSymbol name="magnifyingglass" weight="medium" />Search Profiles…</span>
      <i v-if="item.compact" class="runway__close glass"><ArxSymbol name="xmark" weight="medium" /></i>
    </div>
    <div class="runway__rows glass">
      <span v-for="(row, at) in item.rows" :key="row.profile" class="runway__row" :class="{ 'is-on': item.selected === at }" :data-arx="`runway:${row.profile}`">
        <i><ArxSymbol :name="row.icon" weight="medium" /></i>
        <span><b>{{ row.profile }}</b><small>{{ row.space }}</small></span>
        <kbd>⌘{{ row.incognito ? 0 : at + 1 }}</kbd>
      </span>
    </div>
    <footer v-if="!item.compact"><span><kbd>return</kbd>Open</span><span><kbd>esc</kbd>Drop link</span></footer>
  </section>
</template>

<style scoped>
/* BrowserMetrics.LittleArx.Runway: 300 wide, 8 around and between its parts, controls 36
   tall. The panel's corners are concentric with the controls': 36 × 0.375 + 8. */
.runway {
  /* ArxRaisedPalette, for the glass and the rows on it. */
  --glass: linear-gradient(rgb(255 255 255 / .46), rgb(255 255 255 / .36)), rgb(240 240 240 / .86);
  --glass-edge: rgb(0 0 0 / .08);
  --glass-rim: #fff;
  --glass-shadow: rgb(0 0 0 / .08);
  --row-on: rgb(0 0 0 / .08);
  --row-on-edge: rgb(0 0 0 / .06);
  --label: color-mix(in srgb, var(--arx-text) 85%, transparent);
  --chip: color-mix(in srgb, var(--arx-text) 6%, transparent);
  --system-secondary: rgb(0 0 0 / .5);

  position: absolute;
  isolation: isolate;
  display: grid;
  gap: 8px;
  width: 300px;
  padding: 8px;
  border-radius: 21.5px;
  box-shadow: 0 4px 40px rgb(0 0 0 / .45);
  backdrop-filter: blur(30px) saturate(1.6);
  color: var(--label);
  font-size: 13px;
  animation: runway-in .24s cubic-bezier(.2, .9, .3, 1.1);
}

:root[data-theme="dark"] .runway {
  --glass: linear-gradient(rgb(255 255 255 / .055), rgb(255 255 255 / .0375)), rgb(45 45 46 / .86);
  --glass-edge: rgb(255 255 255 / .06);
  --glass-rim: rgb(255 255 255 / .16);
  --glass-shadow: rgb(0 0 0 / .3);
  --row-on: rgb(0 0 0 / .3);
  --row-on-edge: rgb(0 0 0 / .25);
  --system-secondary: rgb(255 255 255 / .55);
}

/* The window's chrome, see-through to what is behind the Runway, inside a 1-point edge. */
.runway::before,
.runway::after {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  content: '';
  pointer-events: none;
}

.runway::before {
  z-index: -1;
  background: var(--arx-window-base);
  opacity: .9;
}

.runway::after {
  box-shadow: inset 0 0 0 1px var(--arx-page-border);
}

.runway.is-compact {
  width: 240px;
  padding: 0;
  border-radius: 0;
  box-shadow: none;
  backdrop-filter: none;
}

.runway.is-compact::before,
.runway.is-compact::after {
  content: none;
}

/* Raised glass (ArxGlassTile): the material under half of a light fill, a hairline, a
   lighter rim that fades out from the top edge by the middle, and a soft shadow outside. */
.glass {
  position: relative;
  background: var(--glass);
  box-shadow: inset 0 0 0 .5px var(--glass-edge), 0 2px 10px var(--glass-shadow);
}

.glass::after {
  position: absolute;
  inset: 0;
  padding: 1px;
  border-radius: inherit;
  background: linear-gradient(var(--glass-rim), transparent 50%);
  content: '';
  mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
  pointer-events: none;
}

/* Without a panel, each glass sits on the chrome of its own, with the panel's shadow. */
.runway.is-compact .glass {
  background: var(--glass), var(--arx-window-base);
  box-shadow: inset 0 0 0 .5px var(--glass-edge), 0 4px 40px rgb(0 0 0 / .45);
}

.runway header {
  display: flex;
  align-items: center;
  gap: 8px;
}

.runway__title {
  display: grid;
  flex: 1;
  min-width: 0;
  padding-left: 6px;
  line-height: 16px;
}

.runway__title b {
  font-weight: 500;
}

.runway__title small {
  overflow: hidden;
  color: var(--arx-secondary);
  font-size: 11px;
  line-height: 13px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.runway__top {
  display: flex;
  align-items: center;
  gap: 6px;
}

.runway__search {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 7px;
  height: 36px;
  padding: 0 10px 0 13px;
  border-radius: 13.5px;
  color: var(--system-secondary);
}

.runway__close {
  display: grid;
  flex: none;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 13.5px;
  font-size: 14px;
}

.runway.is-compact .runway__close {
  width: 32px;
  height: 32px;
  border-radius: 12px;
}

/* The tile is as round as a 48-point raised control, and its rows sit 4 in, 2 apart. */
.runway__rows {
  display: grid;
  gap: 2px;
  padding: 4px;
  border-radius: 18px;
}

.runway__row {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 40px;
  padding: 0 11px 0 6px;
  border-radius: 14px;
  transition: background .12s ease-out;
}

.runway__row.is-on {
  background: var(--row-on);
  box-shadow: inset 0 0 0 .5px var(--row-on-edge);
}

.runway__row i {
  display: grid;
  flex: none;
  place-items: center;
  width: 26px;
  height: 26px;
}

.runway__row > span {
  display: grid;
  flex: 1;
  min-width: 0;
  line-height: 16px;
}

.runway__row b {
  overflow: hidden;
  font-weight: 500;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.runway__row small {
  overflow: hidden;
  color: var(--arx-secondary);
  font-size: 11px;
  line-height: 13px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* ChromeKeyHint's chip. A row's is as wide for any digit, and rounds to sit concentric in
   the row's corner. */
.runway kbd {
  display: grid;
  flex: none;
  place-items: center;
  height: 18px;
  padding: 0 5px;
  border: 0;
  border-radius: 5.04px;
  background: var(--chip);
  box-shadow: none;
  color: var(--arx-secondary);
  font: 500 11px -apple-system, BlinkMacSystemFont, Inter, system-ui, sans-serif;
}

.runway__row kbd {
  min-width: 26px;
  border-radius: 4.75px;
  font-variant-numeric: tabular-nums;
}

.runway footer {
  display: flex;
  gap: 12px;
  padding: 0 6px;
  color: var(--arx-secondary);
  font-size: 11px;
}

.runway footer span {
  display: flex;
  align-items: center;
  gap: 5px;
}

@keyframes runway-in {
  from { opacity: 0; transform: scale(.95); }
}
</style>
