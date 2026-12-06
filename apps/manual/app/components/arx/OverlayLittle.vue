<script setup lang="ts">
import type { ArxOverlay, ArxWorld } from '~/utils/arxModel'

// Little Arx (LittleWindowHeader, LittleArxView): the window's buttons, the pin, the URL bar
// with the profile in it and its two actions, then "Open in". The page is a card on the
// chrome, a point in from the window's sides and bottom. Targets are `little:pin` and
// `little:open`.
const props = defineProps<{ world: ArxWorld, item: Extract<ArxOverlay, { kind: 'little' }> }>()

// A scene that names no space or profile shows the ones in front.
const front = computed(() => props.world.spaces[Math.round(props.world.space)])
const profile = computed(() => props.item.profile ?? front.value?.profile ?? 'Personal')
const space = computed(() => props.item.space ?? front.value?.name ?? 'Personal')
const floats = computed(() => props.item.floats !== false)
</script>

<template>
  <section
    class="little"
    :class="{ 'is-in-place': item.inPlace }"
    :style="{ left: `${item.x}px`, top: `${item.y}px`, width: `${item.w}px`, height: `${item.h}px` }"
    data-arx="little-arx"
  >
    <header class="little__bar">
      <span class="little__lights"><i /><i /><i /></span>
      <!-- Pinned, Little Arx floats over other apps and the pin sits on the profile's pill;
           unpinned, it's a regular window and the pill goes. -->
      <span class="little__pin" :class="{ 'is-on': floats }" data-arx="little:pin">
        <i><ArxSymbol :name="floats ? 'pin.fill' : 'pin.slash'" weight="semibold" /></i>
      </span>
      <span class="little__address">
        <span class="little__profile"><ArxSymbol name="arx.face" />{{ profile }}</span>
        <span class="little__host">{{ world.tabs[item.tab]!.url.split('/')[0] }}</span>
        <span class="little__actions"><i><ArxSymbol name="arx.siteMenu" /></i><i><ArxSymbol name="arx.link" /></i></span>
      </span>
      <span class="little__open" data-arx="little:open">
        <span>Open in {{ space }}<kbd>⌘O</kbd></span>
        <i><ArxSymbol name="chevron.down" weight="semibold" /></i>
      </span>
    </header>
    <div class="little__page"><ArxPage :tab="world.tabs[item.tab]!" /></div>
    <!-- A sidebar tab dragged over it would move into it on drop (setDropHighlight). -->
    <i v-if="item.dropTarget" class="little__drop" />
  </section>
</template>

<style scoped>
/* BrowserMetrics.LittleArx: corners 16, header 44 with 8 at its sides and 6 between its
   controls, fields 30 tall. */
.little {
  --surface: color-mix(in srgb, var(--arx-text) 5.5%, transparent);
  --surface-edge: inset 0 0 0 .5px color-mix(in srgb, var(--arx-text) 7%, transparent);
  --quiet: color-mix(in srgb, var(--arx-text) 62%, transparent);
  --strong: color-mix(in srgb, var(--arx-text) 85%, transparent);

  position: absolute;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: 16px;
  background: var(--arx-wallpaper), var(--arx-window-base);
  box-shadow: 0 0 0 .5px var(--arx-hairline-strong), 0 40px 100px rgb(20 10 40 / .4);
  color: var(--arx-text);
  animation: little-in .3s cubic-bezier(.2, .9, .3, 1.1);
}

.little__bar {
  display: flex;
  flex: none;
  align-items: center;
  gap: 6px;
  height: 44px;
  padding: 0 8px;
}

/* The window's buttons in a 64-point slot, 7 further in, so the close button's centre is as
   far from the left edge as from the top. */
.little__lights {
  display: flex;
  flex: none;
  gap: 9px;
  width: 64px;
  margin-left: 7px;
}

.little__lights i {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #ff5f57;
  box-shadow: inset 0 0 0 .5px rgb(0 0 0 / .12);
}

.little__lights i:nth-child(2) { background: #febc2e; }
.little__lights i:nth-child(3) { background: #28c840; }

/* The URL bar's flat surface: a tint of the chrome's text and a hairline. A 30-point field
   rounds by the control rule, 30 × 0.28. */
.little__pin,
.little__address,
.little__open {
  height: 30px;
  border-radius: 8.4px;
  background: var(--surface);
  box-shadow: var(--surface-edge);
}

.little__pin {
  display: grid;
  flex: none;
  place-items: center;
  width: 30px;
  color: var(--quiet);
}

/* The pill the profile badge sits on, 3 in from the field: 24 tall, corners 8.4 − 3. */
.little__pin i {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border-radius: 5.4px;
  font-size: 12px;
  transition: background .15s ease-out;
}

.little__pin.is-on i,
.little__profile {
  background: rgb(0 0 0 / .06);
}

.little__address {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 4px;
  min-width: 140px;
  padding: 0 2px 0 3px;
  color: var(--strong);
  font-size: 13px;
  font-weight: 500;
}

.little__profile {
  display: flex;
  flex: none;
  align-items: center;
  gap: 5px;
  max-width: 140px;
  height: 24px;
  padding: 0 9px 0 7px;
  border-radius: 5.4px;
  color: var(--quiet);
  font-weight: 600;
  white-space: nowrap;
}

.little__profile .arx-symbol {
  font-size: 14px;
}

/* Centred in the room between the profile and the actions. */
.little__host {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-align: center;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Site information, then the link: 16-point symbols in 26-point buttons whose frames
   overlap by 2. */
.little__actions {
  display: flex;
  flex: none;
  color: var(--arx-secondary);
}

.little__actions i {
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  font-size: 16px;
}

.little__actions i + i {
  margin-left: -2px;
}

/* ChromeSplitButton: the main part and the ⌄, each 2 in from the surface. */
.little__open {
  display: flex;
  flex: none;
  align-items: center;
  padding: 0 2px;
  color: var(--strong);
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
}

.little__open > span {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 0 8px;
}

.little__open kbd {
  display: grid;
  place-items: center;
  min-height: 18px;
  padding: 0 5px;
  border-radius: 5.04px;
  border: 0;
  background: color-mix(in srgb, var(--arx-text) 6%, transparent);
  box-shadow: none;
  color: var(--arx-secondary);
  font: 500 11px -apple-system, BlinkMacSystemFont, Inter, system-ui, sans-serif;
}

.little__open i {
  display: grid;
  place-items: center;
  width: 22px;
  height: 26px;
  font-size: 10px;
}

/* The page card, concentric with the window's corners. */
.little__page {
  position: relative;
  flex: 1;
  min-height: 0;
  margin: 0 1px 1px;
  overflow: hidden;
  border-radius: 15px;
  background: #fff;
  box-shadow: 0 0 0 .5px var(--arx-page-border), 0 1px 3px rgb(0 0 0 / .12);
}

@keyframes little-in {
  from { opacity: 0; transform: scale(.95); }
}

/* Where its bar or a torn-off tab's window already was, it doesn't open like a new window. */
.little.is-in-place {
  animation: none;
}

/* The drop target's light: the system accent as a 3-point border and a 12% wash over the
   whole window, at its corners. */
.little__drop {
  --system-accent: rgb(0 122 255);

  position: absolute;
  inset: 0;
  border: 3px solid var(--system-accent);
  border-radius: 16px;
  background: color-mix(in srgb, var(--system-accent) 12%, transparent);
}

:root[data-theme="dark"] .little__drop {
  --system-accent: rgb(10 132 255);
}
</style>
