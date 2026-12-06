<script setup lang="ts">
import type { ArxSiteMenu } from '~/utils/arxModel'

// The site menu, a popover under the address bar's site menu button: two rows of keys
// (one-shot actions, then the page's modes), the profile's extensions, this site's
// settings, and the connection with its own menu. One grid: eight 32-point columns 6
// apart, a key spanning two, in 14 points of padding, which makes it 326 points wide.
const props = defineProps<{ menu: ArxSiteMenu }>()
const extensions = computed(() => props.menu.extensions ?? [{ name: 'Color Picker', color: '#3c7bf6' }, { name: 'Emoji', color: '#e3743c' }, { name: 'Units', color: '#2e9d6a' }])

// A popover centers on its button and points at it; near the window's edge it stays
// inside and only the arrow follows the button.
const WIDTH = 326
const ARROW = 11
const root = ref<HTMLElement>()
const anchor = reactive({ x: 260, y: 71, room: 1280 })
onMounted(() => {
  const frame = root.value?.offsetParent as HTMLElement | null
  const button = frame?.querySelector<HTMLElement>('[data-arx="site-info"]')
  if (!frame || !button) return
  const from = frame.getBoundingClientRect()
  const to = button.getBoundingClientRect()
  const scale = from.width / frame.offsetWidth || 1
  anchor.x = (to.left + to.width / 2 - from.left) / scale
  anchor.y = (to.bottom - from.top) / scale
  anchor.room = frame.offsetWidth
})
const left = computed(() => Math.max(6, Math.min(anchor.room - WIDTH - 6, anchor.x - WIDTH / 2)))
const place = computed(() => ({
  'top': `${anchor.y + ARROW + 1}px`,
  'left': `${left.value}px`,
  '--arrow': `${anchor.x - left.value}px`,
}))
</script>

<template>
  <div ref="root" class="site-menu" :style="place" data-arx="site-menu">
    <i class="site-menu__arrow" />
    <div class="site-menu__keys">
      <span class="key" title="Share"><ArxSymbol name="square.and.arrow.up" /></span>
      <span class="key" title="Capture Area"><ArxSymbol name="camera.viewfinder" /></span>
      <span class="key" title="Capture Page"><ArxSymbol name="arx.textViewfinder" /></span>
      <span class="key" title="Hide Element…"><ArxSymbol name="arx.scope" /></span>
      <span class="key" title="Picture in Picture"><ArxSymbol name="pip.enter" /></span>
      <span class="key" title="Reading Mode"><ArxSymbol name="doc.plaintext" /></span>
      <span class="key" :class="{ 'is-on': menu.webKit }" title="Open in WebKit" data-arx="site-menu:webkit"><i /><ArxSymbol name="safari" /></span>
      <span class="key" :class="{ 'is-on': menu.darkPage }" title="Dark page" data-arx="site-menu:dark-page"><i /><ArxSymbol :name="menu.darkPage ? 'moon.fill' : 'moon'" /></span>
    </div>
    <section class="site-menu__extensions">
      <p class="site-menu__heading">Extensions<span><ArxSymbol name="plus" weight="semibold" /></span></p>
      <div class="site-menu__tiles">
        <span v-for="extension in extensions" :key="extension.name" class="tile" :data-arx="`extension:${extension.name}`">
          <i :style="{ background: extension.color }">{{ extension.name[0] }}</i><u v-if="extension.dot" />
        </span>
      </div>
    </section>
    <div v-if="menu.popup" class="site-menu__popup" data-arx="extension-popup">
      <!-- The extension's own page: its header and its pop-out button are the extension's, not Arx's. -->
      <span><i :style="{ background: menu.popup.color }">{{ menu.popup.name[0] }}</i><b>{{ menu.popup.name }}</b><Icon name="raycast:arrow-ne" data-arx="extension-popup:window" /></span>
      <small>Locked</small>
    </div>
    <section class="site-menu__settings">
      <p class="site-menu__heading">Site Settings</p>
      <div v-if="menu.blocking !== undefined" class="row" data-arx="blocking">
        <span class="row__symbol"><ArxSymbol name="shield.lefthalf.filled" /></span><span class="row__label">Block ads and trackers</span>
        <small v-if="!menu.blocking">Off for this site</small>
        <span class="switch" :class="{ 'is-on': menu.blocking }" data-arx="blocking:switch"><i /></span>
      </div>
      <div v-for="row in menu.permissions" :key="row.label" class="row">
        <span class="row__symbol"><ArxSymbol :name="row.icon" /></span><span class="row__label">{{ row.label }}</span>
        <span class="popup" :data-arx="`permission:${row.label}`"><span>{{ row.value }}</span><ArxSymbol name="chevron.up.chevron.down" weight="semibold" /></span>
      </div>
    </section>
    <div v-if="menu.confirmClear" class="site-menu__confirm">
      <b>Clear cookies for {{ menu.host }}?</b>
      <p>Signs you out of {{ menu.host }} and its subdomains in Personal, and removes the data they store. Other sites and profiles keep theirs.</p>
      <div><span>Cancel</span><span class="is-default" data-arx="confirm-clear">Clear</span></div>
    </div>
    <hr>
    <footer class="site-menu__footer">
      <ArxSymbol name="lock.fill" weight="semibold" /><b>Secure</b><span>{{ menu.host }}</span>
      <span class="site-menu__more" data-arx="site-menu:more"><ArxSymbol name="ellipsis" weight="semibold" /></span>
    </footer>
  </div>
</template>

<style scoped>
/* The popover's own colors are the system's: label colors, the quaternary fill of its
   pop-ups and tiles, and the accent of a key or a switch that's on. The keys are raised
   glass (ArxRaisedPalette's key). */
.site-menu {
  --primary: rgb(0 0 0 / .85);
  --secondary: rgb(0 0 0 / .5);
  --quaternary: rgb(0 0 0 / .1);
  --system-accent: rgb(0 122 255);
  --key: linear-gradient(rgb(0 0 0 / .03), rgb(0 0 0 / .055)), #fff;
  --key-edge: rgb(0 0 0 / .08);
  --key-rim: #fff;
  --key-lip: rgb(0 0 0 / .1);
  --key-shadow: 0 1px 2px rgb(0 0 0 / .12), 0 2px 8px rgb(0 0 0 / .08);
  --red: rgb(255 59 48);

  position: absolute;
  display: flex;
  flex-direction: column;
  gap: 14px;
  width: 326px;
  padding: 14px;
  border-radius: 16px;
  background: var(--arx-panel);
  box-shadow: var(--arx-panel-shadow);
  backdrop-filter: blur(36px) saturate(1.7);
  color: var(--primary);
  font-size: 12px;
  animation: pop .2s cubic-bezier(.2, .9, .3, 1.1);
  transform-origin: var(--arrow) -11px;
}

:root[data-theme="dark"] .site-menu {
  --primary: rgb(255 255 255 / .85);
  --secondary: rgb(255 255 255 / .55);
  --quaternary: rgb(255 255 255 / .1);
  --system-accent: rgb(10 132 255);
  --key: linear-gradient(rgb(255 255 255 / .11), rgb(255 255 255 / .08));
  --key-edge: rgb(255 255 255 / .06);
  --key-rim: rgb(255 255 255 / .16);
  --key-lip: rgb(0 0 0 / .35);
  --key-shadow: 0 1px 2px rgb(0 0 0 / .45), 0 2px 8px rgb(0 0 0 / .3);
  --red: rgb(255 69 58);
}

@keyframes pop {
  from { opacity: 0; transform: scale(.95); }
}

/* The popover's arrow, at the button. */
.site-menu__arrow {
  position: absolute;
  top: -11px;
  left: var(--arrow);
  width: 28px;
  height: 11px;
  background: var(--arx-panel);
  translate: -50% 0;
  clip-path: path("M0 11 C7 11 9.5 0 14 0 C18.5 0 21 11 28 11 Z");
}

/* Keys, two rows of four: 70 by 40 with the raised controls' corners, three eighths of the
   height. A lighter rim along the top, a darker lip along the bottom, and a tight shadow
   where the key meets the popover. */
.site-menu__keys {
  display: grid;
  grid-template-columns: repeat(4, 70px);
  gap: 6px;
}

.key {
  position: relative;
  display: grid;
  place-items: center;
  height: 40px;
  border-radius: 15px;
  background: var(--key);
  box-shadow: inset 0 0 0 .5px var(--key-edge), var(--key-shadow);
  color: color-mix(in srgb, var(--arx-text) 85%, transparent);
  font-size: 15px;
}

.key::before,
.key::after {
  position: absolute;
  inset: 0;
  border: 1px solid var(--key-rim);
  border-radius: inherit;
  content: "";
  mask-image: linear-gradient(#000, transparent 50%);
}

.key::after {
  border-color: var(--key-lip);
  mask-image: linear-gradient(transparent 50%, #000);
}

/* A key that's on: an inset squircle in the accent color, and its symbol too. */
.key > i {
  position: absolute;
  inset: 4px;
  border-radius: 11px;
}

.key.is-on {
  color: var(--system-accent);
}

.key.is-on > i {
  background: color-mix(in srgb, var(--system-accent) 20%, transparent);
  box-shadow: inset 0 0 0 .5px color-mix(in srgb, var(--system-accent) 35%, transparent);
}

.key > svg {
  position: relative;
}

section {
  display: flex;
  flex-direction: column;
}

.site-menu__heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 0;
  color: var(--secondary);
  font-size: 11px;
  font-weight: 600;
  line-height: 13px;
}

.site-menu__heading span {
  display: grid;
  place-items: center;
  width: 20px;
  height: 20px;
}

/* Extensions: a quiet 32-point tile with the extension's own icon at 20. */
.site-menu__extensions {
  gap: 8px;
}

.site-menu__tiles {
  display: grid;
  grid-template-columns: repeat(8, 32px);
  gap: 6px;
}

.tile {
  position: relative;
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 8.96px;
  background: var(--quaternary);
}

.tile i {
  display: grid;
  place-items: center;
  width: 20px;
  height: 20px;
  border-radius: 5px;
  color: #fff;
  font-size: 12px;
  font-style: normal;
  font-weight: 700;
}

/* An update waits for review. */
.tile u {
  position: absolute;
  top: -2px;
  right: -2px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: rgb(255 149 0);
}

/* Site Settings: one list of 24-point rows 4 apart, each symbol in an 18-point column. */
.site-menu__settings {
  gap: 4px;
}

.site-menu__settings .site-menu__heading {
  padding-bottom: 4px;
}

.row {
  display: flex;
  align-items: center;
  gap: 6px;
  min-height: 24px;
}

.row__symbol {
  display: grid;
  flex: none;
  place-items: center;
  width: 18px;
}

.row__label {
  flex: 1;
}

.row small {
  color: var(--secondary);
  font-size: 11px;
}

/* A row's pop-up shows the value the site gets. Every one is as wide as the widest option. */
.popup {
  display: flex;
  flex: none;
  align-items: center;
  gap: 4px;
  width: 64px;
  height: 22px;
  padding: 0 6px 0 8px;
  border-radius: 6.16px;
  background: var(--quaternary);
}

.popup span {
  flex: 1;
}

.popup svg {
  color: var(--secondary);
  font-size: 9px;
}

/* The system's mini switch. */
.switch {
  position: relative;
  flex: none;
  width: 36px;
  height: 16px;
  border-radius: 8px;
  background: var(--quaternary);
  transition: background .2s;
}

.switch i {
  position: absolute;
  top: 1.5px;
  left: 1.5px;
  width: 21px;
  height: 13px;
  border-radius: 6.5px;
  background: #fff;
  box-shadow: 0 0 0 .5px rgb(0 0 0 / .06), 0 1px 2px rgb(0 0 0 / .2);
  transition: left .2s;
}

.switch.is-on {
  background: var(--system-accent);
}

.switch.is-on i {
  left: 13.5px;
}

/* Clear Cookies asks first, in the menu. */
.site-menu__confirm {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px;
  border-radius: 8px;
  background: color-mix(in srgb, var(--quaternary) 50%, transparent);
  animation: pop .2s ease-out;
}

.site-menu__confirm b {
  font-weight: 600;
}

.site-menu__confirm p {
  margin: 0;
  color: var(--secondary);
  font-size: 11px;
  line-height: 13px;
}

.site-menu__confirm div {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.site-menu__confirm div span {
  display: grid;
  place-items: center;
  height: 20px;
  padding: 0 9px;
  border-radius: 6px;
  background: var(--quaternary);
  font-size: 11px;
}

.site-menu__confirm .is-default {
  background: var(--red);
  color: #fff;
}

hr {
  width: 100%;
  height: 1px;
  margin: 0;
  border: 0;
  background: var(--quaternary);
}

/* The connection, and the "…" menu. */
.site-menu__footer {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 18px;
}

/* The lock sits in the symbol's own side margins. */
.site-menu__footer > svg {
  margin: 0 2px;
  color: var(--secondary);
  font-size: 11px;
}

.site-menu__footer b {
  font-weight: 500;
}

.site-menu__footer > span:not(.site-menu__more) {
  overflow: hidden;
  color: var(--secondary);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.site-menu__more {
  display: grid;
  flex: none;
  place-items: center;
  width: 22px;
  height: 18px;
  margin-left: auto;
}

/* An extension's own popup, under its tile. */
.site-menu__popup {
  position: absolute;
  top: 180px;
  left: 14px;
  z-index: 2;
  display: grid;
  gap: 8px;
  width: 250px;
  padding: 12px;
  border-radius: 10px;
  background: #fff;
  box-shadow: 0 0 0 .5px rgb(0 0 0 / .2), 0 12px 30px rgb(0 0 0 / .25);
  color: #1d1d1f;
}

.site-menu__popup > span {
  display: flex;
  align-items: center;
  gap: 8px;
}

.site-menu__popup i {
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border-radius: 6px;
  color: #fff;
  font-style: normal;
  font-weight: 700;
}

.site-menu__popup b {
  flex: 1;
  color: inherit;
}

.site-menu__popup :deep(svg) {
  width: 14px;
}

.site-menu__popup small {
  color: #6e6e73;
}
</style>
