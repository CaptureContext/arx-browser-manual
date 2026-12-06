<script setup lang="ts">
import type { ArxIcon, ArxWorld } from '~/utils/arxModel'

// The command bar (⌘T, ⌘K) as Arx's palette draws it: 573 points wide, 22% down the
// window. The field and the results are two panels of glass, 8 points apart, each in a
// 4-point bezel with 24-point corners; the results come out from under the field's panel.
// Rows are 52 points with 2 between them, and the highlighted one is the raised group's
// darker squircle, so it keeps its own colors. Actions ⌘K floats over the results' corner.
//
// `launcher` is Little Arx's bar, a window of its own (CommandBarStyle.launcher): 490 wide,
// a 63-point field, rows 46 with 4 between them and no hints, ↩ on the highlighted one, and
// `profile`, the profile picker, at the results' bottom-left corner across from Actions ⌘K.
// With nothing listed the lower panel is only the picker's room.
const props = defineProps<{ bar: NonNullable<ArxWorld['commandBar']>, launcher?: boolean, profile?: string }>()
const actions = computed(() => {
  const query = props.bar.actions?.query.toLowerCase() ?? ''
  return (props.bar.actions?.items ?? []).filter(item => item.title.toLowerCase().includes(query))
})

// The field's icon is the highlighted result's, or the site's while a site search is on;
// the magnifying glass with nothing listed.
const fieldIcon = computed<ArxIcon>(() =>
  props.bar.chip?.icon ?? props.bar.rows[props.bar.highlighted]?.icon ?? { kind: 'symbol', name: 'magnifyingglass' })
const placeholder = computed(() => {
  const scope = props.bar.chip
  return scope ? `Search !${scope.keyword ?? scope.label.toLowerCase()}` : 'Search or Enter URL…'
})

// A subtitle is cut in its middle, as an address is in Arx: both halves give way, the first
// with the ellipsis.
const halves = (text: string) => {
  const middle = Math.ceil(text.length / 2)
  return [text.slice(0, middle), text.slice(middle)] as const
}
</script>

<template>
  <div class="bar" :class="{ 'is-launcher': launcher }" data-arx="command-bar">
    <div class="bar__surface is-field">
      <div class="bar__field">
        <span class="bar__slot is-field">
          <ArxSymbol v-if="fieldIcon.kind === 'symbol'" :name="fieldIcon.name" weight="medium" />
          <ArxFavicon v-else :icon="fieldIcon" :size="16" />
        </span>
        <span class="bar__text">
          <template v-if="!bar.query"><i class="bar__caret" /><span class="bar__placeholder">{{ placeholder }}</span></template>
          <template v-else><span>{{ bar.query }}</span><mark v-if="bar.completion">{{ bar.completion }}</mark><i v-if="!bar.completion" class="bar__caret" /></template>
        </span>
        <span v-if="bar.agent" class="bar__agent">Ask an agent<span class="bar__cap">⇥</span></span>
      </div>
      <i class="bar__bezel" />
    </div>
    <div v-if="bar.rows.length || profile" class="bar__surface is-results">
      <div v-if="!bar.rows.length" class="bar__room" />
      <div v-else class="bar__rows">
        <div v-for="(row, index) in bar.rows" :key="index" class="bar__row" :class="{ 'is-on': index === bar.highlighted }">
          <span class="bar__slot">
            <ArxSymbol v-if="row.icon.kind === 'symbol'" :name="row.icon.name" weight="medium" />
            <ArxFavicon v-else :icon="row.icon" :size="17" />
          </span>
          <span class="bar__titles">
            <b>{{ row.title }}</b>
            <small v-if="row.subtitle"><span>{{ halves(row.subtitle)[0] }}</span><span>{{ halves(row.subtitle)[1] }}</span></small>
          </span>
          <span v-if="launcher && index === bar.highlighted" class="bar__return"><ArxSymbol name="return" weight="medium" /></span>
          <span v-if="row.action && !launcher" class="bar__hint">{{ row.action }}</span>
          <span v-if="!launcher" class="bar__arrow"><ArxSymbol name="arrow.right" weight="medium" /></span>
        </div>
      </div>
      <i class="bar__bezel" />
      <Transition name="actions" mode="out-in">
        <div v-if="bar.actions?.open" class="bar__panel" data-arx="actions-panel">
          <div class="bar__list">
            <span v-for="(item, index) in actions" :key="item.title" class="bar__item" :class="{ 'is-on': index === bar.actions.highlighted, 'is-danger': item.danger }" :data-arx="`action:${item.title}`">
              <span class="bar__tile"><ArxSymbol :name="item.icon" weight="medium" /></span><b>{{ item.title }}</b><span class="bar__key">{{ item.shortcut }}</span>
            </span>
            <span v-if="!actions.length" class="bar__item is-empty">No matching actions</span>
          </div>
          <span class="bar__search"><ArxSymbol name="magnifyingglass" weight="medium" /><template v-if="bar.actions.query">{{ bar.actions.query }}<i class="bar__caret" /></template><em v-else>Search actions…</em></span>
        </div>
        <span v-else-if="bar.rows.length" class="bar__pill" data-arx="actions">Actions<span class="bar__caps"><span class="bar__cap">⌘</span><span class="bar__cap">K</span></span></span>
      </Transition>
      <span v-if="profile && !bar.actions?.open" class="bar__pill is-profile" data-arx="launcher-profile"><ArxSymbol name="person.crop.circle" weight="medium" />{{ profile }}<span class="bar__caps"><span class="bar__cap">⌘</span><span class="bar__cap">I</span></span></span>
    </div>
  </div>
</template>

<style scoped>
/* CommandBarGlassPalette and ArxRaisedPalette, light and dark. */
.bar {
  --bar-ink: var(--arx-text);
  --bar-glass: rgb(247 247 247 / .89);
  --bar-band: rgb(255 255 255 / .78);
  --bar-inner: rgb(0 0 0 / .07);
  --bar-edge: rgb(0 0 0 / .16);
  --bar-rim: #fff;
  --bar-on: rgb(0 0 0 / .08);
  --bar-on-edge: rgb(0 0 0 / .06);
  --bar-raised: rgb(112 105 130 / .05);
  --bar-float: rgb(241 241 241);
  --bar-float-edge: rgb(0 0 0 / .08);
  --bar-float-shadow: rgb(0 0 0 / .08);
  --bar-primary: rgb(0 0 0 / .85);
  --bar-red: rgb(255 59 48);

  position: absolute;
  top: 176px;
  left: 50%;
  display: grid;
  gap: 8px;
  width: 573px;
  translate: -50% 0;
  color: var(--bar-ink);
  font-weight: 500;
  animation: bar-in .11s ease-out;
}

:root[data-theme="dark"] .bar {
  --bar-glass: rgb(18 18 18 / .82);
  --bar-band: rgb(255 255 255 / .15);
  --bar-inner: rgb(0 0 0 / .5);
  --bar-edge: rgb(0 0 0 / .6);
  --bar-rim: rgb(255 255 255 / .16);
  --bar-on: rgb(0 0 0 / .3);
  --bar-on-edge: rgb(0 0 0 / .25);
  --bar-raised: rgb(0 0 0 / .22);
  --bar-float: rgb(37 37 37);
  --bar-float-edge: rgb(255 255 255 / .06);
  --bar-float-shadow: rgb(0 0 0 / .3);
  --bar-primary: rgb(255 255 255 / .85);
  --bar-red: rgb(255 69 58);
}

/* A panel: the window blurred through tinted glass. Each panel is clipped to its shape, so
   it casts no shadow of its own and the floating controls' shadows stop at its edge. */
.bar__surface {
  position: relative;
  overflow: hidden;
  border-radius: 24px;
  background: var(--bar-glass);
  backdrop-filter: blur(30px) saturate(1.8);
}

/* The field's panel stays on top; the results slide down from under it as they fade in. */
.bar__surface.is-field {
  z-index: 1;
}

.bar__surface.is-results {
  animation: rows-out .26s cubic-bezier(.25, 1.12, .45, 1) .04s backwards;
}

@keyframes rows-out {
  from { opacity: 0; transform: translateY(-76px); }
}

@keyframes bar-in {
  from { opacity: 0; }
}

/* The bezel: a 1-point outer edge, the lighter 4-point band, a darker line where the band
   meets the glass, and the raised glass's rim along the top, gone by the middle. */
.bar__bezel {
  position: absolute;
  inset: 0;
  border: 4px solid var(--bar-band);
  border-radius: 24px;
  outline: 1px solid var(--bar-edge);
  outline-offset: -1px;
  pointer-events: none;
}

.bar__bezel::before,
.bar__bezel::after {
  position: absolute;
  content: "";
}

.bar__bezel::before {
  inset: -1px;
  border: 1px solid var(--bar-inner);
  border-radius: 21px;
}

.bar__bezel::after {
  inset: -3px;
  border: 1px solid var(--bar-rim);
  border-radius: 23px;
  mask-image: linear-gradient(#000, transparent 50%);
}

/* The field, inside the bezel: 60 points, its icon in a 23-point slot over the rows' icon
   column, which starts 2 points before the field's own padding. */
.bar__field {
  display: flex;
  align-items: center;
  gap: 12px;
  height: 60px;
  margin: 4px;
  padding: 0 20px;
  color: color-mix(in srgb, var(--bar-ink) 86%, transparent);
  font-size: 20px;
}

.bar__slot {
  display: grid;
  flex: none;
  place-items: center;
  width: 23px;
  height: 23px;
  color: var(--bar-ink);
  font-size: 15px;
}

.bar__slot.is-field {
  translate: -2px 0;
  color: inherit;
  font-size: 17px;
}

/* The typed text is the system's label color, as the field sets it; the icon and the hint
   keep the bar's. */
.bar__text {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 1px;
  min-width: 0;
  color: var(--bar-primary);
  white-space: pre;
}

.bar__placeholder {
  color: color-mix(in srgb, var(--bar-ink) 22%, transparent);
}

.bar__text mark {
  background: color-mix(in srgb, var(--arx-accent) 28%, transparent);
  color: inherit;
}

.bar__caret {
  flex: none;
  width: 2px;
  height: 22px;
  background: var(--arx-accent);
  animation: blink 1s steps(1) infinite;
}

@keyframes blink {
  50% { opacity: 0; }
}

/* "Ask an agent ⇥": plain text and a key cap outlined in 28% of the hint's own color. */
.bar__agent {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 7px;
  height: 26px;
  padding: 0 5px 0 9px;
  color: color-mix(in srgb, var(--bar-ink) 50%, transparent);
  font-size: 13px;
}

.bar__cap {
  display: grid;
  place-items: center;
  min-width: 18px;
  height: 18px;
  border-radius: 5.04px;
  font-size: 10px;
  font-weight: 600;
}

.bar__agent .bar__cap {
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--bar-ink) 14%, transparent);
}

/* The results: 8 points in from the bezel, and at the end the room Actions ⌘K takes, so
   the last highlight stops above it. */
.bar__rows {
  display: grid;
  gap: 2px;
  margin: 4px;
  padding: 8px 8px 52px;
}

.bar__row {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 52px;
  padding: 0 10px;
  border-radius: 12px;
  color: color-mix(in srgb, var(--bar-ink) 76%, transparent);
}

.bar__row.is-on {
  background: var(--bar-on);
  box-shadow: inset 0 0 0 .5px var(--bar-on-edge);
}

.bar__titles {
  display: grid;
  flex: 1;
  gap: 2px;
  min-width: 0;
  margin-right: 20px;
}

.bar__titles b {
  overflow: hidden;
  font-size: 14px;
  font-weight: 500;
  line-height: 17px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.bar__titles small {
  display: flex;
  min-width: 0;
  font-size: 11px;
  font-weight: 400;
  line-height: 13px;
  opacity: .5;
  white-space: pre;
}

.bar__titles small span {
  flex: 0 1 auto;
  overflow: hidden;
}

.bar__titles small span:first-child {
  text-overflow: ellipsis;
}

.bar__titles small span:last-child {
  display: flex;
  justify-content: flex-end;
}

/* What Return does, or the command's shortcut, and the → on a raised tile. */
.bar__hint {
  flex: none;
  font-size: 11px;
  opacity: .45;
}

.bar__arrow {
  display: grid;
  flex: none;
  place-items: center;
  width: 23px;
  height: 23px;
  border-radius: 6.44px;
  background: var(--bar-raised);
  color: color-mix(in srgb, var(--bar-ink) 50%, transparent);
  font-size: 14px;
}

/* Actions ⌘K, 12 points in from the results' corner on raised glass, and ⌘K's search field
   in its place with the list above it. */
.bar__pill,
.bar__list,
.bar__search {
  background: var(--bar-float);
  box-shadow: inset 0 0 0 .5px var(--bar-float-edge);
}

.bar__pill::before,
.bar__list::before,
.bar__search::before {
  position: absolute;
  inset: 0;
  border: 1px solid var(--bar-rim);
  border-radius: inherit;
  content: "";
  mask-image: linear-gradient(#000, transparent 50%);
  pointer-events: none;
}

.bar__pill {
  position: absolute;
  right: 12px;
  bottom: 12px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 36px;
  padding: 0 9.4px;
  border-radius: 13.5px;
  box-shadow: inset 0 0 0 .5px var(--bar-float-edge), 0 2px 10px var(--bar-float-shadow), 0 8px 48px rgb(0 0 0 / .25);
  color: color-mix(in srgb, var(--bar-ink) 62%, transparent);
  font-size: 13px;
}

.bar__caps {
  display: flex;
  gap: 3px;
}

.bar__caps .bar__cap {
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--bar-ink) 24%, transparent);
}

/* One shadow for the list and the field, so neither falls on the other. The list never
   reaches past the panel: the actions that don't fit wait under its edge. */
.bar__panel {
  position: absolute;
  right: 12px;
  bottom: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 240px;
  max-height: min(322px, 100% - 24px);
  filter: drop-shadow(0 2px 10px var(--bar-float-shadow)) drop-shadow(0 8px 48px rgb(0 0 0 / .25));
  transform-origin: 100% 100%;
}

.bar__list {
  position: relative;
  display: grid;
  flex: 0 1 auto;
  grid-template-columns: minmax(0, 1fr);
  grid-auto-rows: 40px;
  gap: 2px;
  min-height: 48px;
  padding: 4px;
  overflow: hidden;
  border-radius: 14px;
}

.bar__item {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 40px;
  padding: 0 10px 0 6px;
  border-radius: 10px;
  color: color-mix(in srgb, var(--bar-ink) 85%, transparent);
  font-size: 13px;
}

.bar__item.is-on {
  background: var(--bar-on);
  box-shadow: inset 0 0 0 .5px var(--bar-on-edge);
}

.bar__item.is-danger {
  color: var(--bar-red);
}

.bar__item.is-empty {
  justify-content: center;
  padding: 0;
  color: var(--arx-secondary);
  font-size: 12px;
  font-weight: 400;
}

.bar__tile {
  display: grid;
  flex: none;
  place-items: center;
  width: 26px;
  height: 26px;
}

.bar__item b {
  flex: 1;
  min-width: 0;
  margin-right: 2px;
  overflow: hidden;
  color: inherit;
  font-weight: 500;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.bar__key {
  display: grid;
  flex: none;
  place-items: center;
  min-width: 20px;
  height: 20px;
  padding: 0 6px;
  border-radius: 5.6px;
  background: color-mix(in srgb, var(--bar-ink) 6%, transparent);
  color: color-mix(in srgb, var(--bar-ink) 62%, transparent);
  font-size: 11px;
  font-weight: 500;
}

.bar__search {
  position: relative;
  display: flex;
  flex: none;
  align-items: center;
  gap: 7px;
  height: 36px;
  padding: 0 10px 0 13px;
  border-radius: 13.5px;
  color: var(--bar-primary);
  font-size: 13px;
  font-weight: 400;
}

.bar__search > svg {
  color: var(--arx-secondary);
}

.bar__search em {
  color: var(--arx-secondary);
  font-style: normal;
}

.bar__search .bar__caret {
  height: 15px;
  margin-left: -6px;
}

.actions-enter-active {
  transition: opacity .22s, transform .22s cubic-bezier(.25, 1.12, .45, 1);
}

.actions-leave-active {
  transition: opacity .1s;
}

.actions-enter-from.bar__panel {
  transform: scale(.9);
}

.actions-enter-from,
.actions-leave-to {
  opacity: 0;
}

/* Little Arx's bar: its window places it. The field is 63 points, its icon straight over
   the rows' icon column; the results come out from 79 points up, under the field's panel. */
.bar.is-launcher {
  position: relative;
  top: auto;
  left: auto;
  width: 490px;
  translate: none;
}

/* Its window's shadow follows the two panels' shapes: one behind each, cut out where the
   other panel lies so neither falls under the other's glass. */
.bar.is-launcher::before,
.bar.is-launcher:has(> .is-results)::after {
  position: absolute;
  right: 0;
  left: 0;
  z-index: -1;
  border-radius: 24px;
  box-shadow: 0 14px 34px rgb(0 0 0 / .3), 0 2px 6px rgb(0 0 0 / .12);
  content: "";
}

.bar.is-launcher::before {
  top: 0;
  height: 71px;
  clip-path: path(evenodd, "M-80 -80H570V900H-80Z M0 103A24 24 0 0 1 24 79H466A24 24 0 0 1 490 103V900H0Z");
}

.bar.is-launcher:has(> .is-results)::after {
  top: 79px;
  bottom: 0;
  clip-path: path(evenodd, "M-80 -200H570V2000H-80Z M24 -79H466A24 24 0 0 1 490 -55V-32A24 24 0 0 1 466 -8H24A24 24 0 0 1 0 -32V-55A24 24 0 0 1 24 -79Z");
  animation: bar-in .26s ease-out .04s backwards;
}

.is-launcher .bar__field {
  height: 63px;
}

.is-launcher .bar__slot.is-field {
  translate: none;
}

.is-launcher .bar__surface.is-results {
  animation-name: launcher-rows-out;
}

@keyframes launcher-rows-out {
  from { opacity: 0; transform: translateY(-79px); }
}

/* Rows 46 tall, 4 apart and 10 in, their corners concentric with the panel's. The list shows
   five and scrolls: a fifth row ends under the floating controls. */
.is-launcher .bar__rows {
  box-sizing: border-box;
  gap: 4px;
  max-height: 266px;
  padding: 10px 10px 52px;
  overflow: hidden;
}

.is-launcher .bar__row {
  height: 46px;
  border-radius: 10px;
}

.bar__return {
  display: grid;
  flex: none;
  place-items: center;
  font-size: 12px;
}

/* With nothing listed, the lower panel is the profile picker's room: its 36 points and the
   12 around it, inside the bezel. */
.bar__room {
  height: 52px;
  margin: 4px;
}

.bar__pill.is-profile {
  right: auto;
  left: 12px;
}
</style>
