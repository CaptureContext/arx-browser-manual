<script setup lang="ts">
import type { ArxThemeEditor } from '~/utils/arxModel'
import { ACCENTS } from '~/utils/arxModel'

// SpaceThemeEditor, the colors editor a space's Appearance panel, a profile's page and
// Settings → Appearance & Sound share: the color field with its dots, the presets, the
// wave slider for intensity and the texture dial, then Match site and the accent color.
// A panel stacks them 300 wide; Settings (`wide`) puts the field, 232 across, beside the
// presets and sliders, and draws the rows under it as its group's own.
// Targets: `theme:dot:<index>`, `theme:wave`, `theme:match`, `theme:inherit-match`,
// `theme:accent:<name>`, `theme:inherit-accent`.
const props = defineProps<{ editor: ArxThemeEditor, wide?: boolean }>()

const presets = ['#f0ebdf', '#da93b9', '#c093e4', '#dc9292', '#deba92', '#e2df94', '#a2e3a5', '#9bc0e4', '#959de1']
const prompt = computed(() => ({ space: 'Click to pick a color for this space', profile: 'Click to pick a color for this profile', global: 'Click to pick a color for Arx' })[props.editor.level])
const parent = computed(() => ({ space: 'Uses the profile’s colors', profile: 'Uses the browser default’s colors', global: 'Uses Arx’s default colors' })[props.editor.level])
// Six cycles of a sine wave, 256 points wide.
const wave = Array.from({ length: 129 }, (_, index) => `${index ? 'L' : 'M'}${index * 2} ${11 - Math.sin(index / 128 * Math.PI * 12 + 2.4) * 9}`).join(' ')
// The dial's ring: 28 dots round the knob, open at the bottom.
const ring = Array.from({ length: 28 }, (_, index) => {
  const angle = (208 + index * 304 / 27) * Math.PI / 180
  return { x: 32 + Math.sin(angle) * 29, y: 32 - Math.cos(angle) * 29 }
})
// The field shows the chrome its colors make: each dot's color spreads from where it sits.
const ground = computed(() => props.editor.dots.map(dot =>
  `radial-gradient(circle at ${dot.x * 100}% ${dot.y * 100}%, color-mix(in srgb, ${dot.color} ${Math.round(22 + props.editor.intensity * 38)}%, transparent), transparent 75%)`).join(', '))
</script>

<template>
  <div class="editor" :class="{ 'is-wide': wide }">
    <div class="editor__top">
      <div class="editor__field" data-arx="theme:field">
        <i class="editor__ground" :style="{ backgroundImage: ground || undefined }" />
        <span v-if="editor.level !== 'global'" class="editor__modes">
          <i class="is-on"><ArxSymbol name="sparkles" weight="medium" /></i><i><ArxSymbol name="sun.max" weight="medium" /></i><i><ArxSymbol name="moon.stars" weight="medium" /></i>
        </span>
        <span v-if="!editor.dots.length" class="editor__hint"><b>{{ prompt }}</b><small>{{ parent }}</small></span>
        <i
          v-for="(dot, index) in editor.dots"
          :key="index"
          class="editor__dot"
          :class="{ 'is-main': index === 0 }"
          :style="{ left: `${dot.x * 100}%`, top: `${dot.y * 100}%`, background: dot.color }"
          :data-arx="`theme:dot:${index}`"
        />
        <span class="editor__count">
          <i :class="{ 'is-off': !editor.dots.length }"><ArxSymbol name="minus" weight="semibold" /></i><i :class="{ 'is-off': editor.dots.length > 2 }"><ArxSymbol name="plus" weight="semibold" /></i>
        </span>
      </div>
      <div class="editor__side">
        <div class="editor__presets">
          <i class="editor__arrow is-off"><ArxSymbol name="chevron.left" weight="semibold" /></i>
          <span><i v-for="color in presets" :key="color"><b :style="{ background: color }" /></i></span>
          <i class="editor__arrow"><ArxSymbol name="chevron.right" weight="semibold" /></i>
        </div>
        <div class="editor__sliders">
          <span class="editor__wave" data-arx="theme:wave">
            <svg viewBox="0 0 256 22" preserveAspectRatio="none"><path :d="wave" /></svg>
            <svg class="is-lit" viewBox="0 0 256 22" preserveAspectRatio="none" :style="{ clipPath: `inset(-4px ${100 - (4 + editor.intensity * 92)}% -4px 0)` }"><path :d="wave" /></svg>
            <!-- With no color of its own there is nothing to turn up, and no handle. -->
            <b v-show="editor.dots.length" :style="{ left: `${4 + editor.intensity * 92}%` }" data-arx="theme:wave-handle" />
          </span>
          <span class="editor__dial" :class="{ 'is-inherited': editor.level !== 'global' }">
            <svg viewBox="0 0 64 64" aria-hidden="true"><circle v-for="(dot, index) in ring" :key="index" :cx="dot.x" :cy="dot.y" r="1.3" /><circle class="editor__knob" cx="32" cy="32" r="17.5" /></svg>
            <small>Clear</small>
          </span>
        </div>
      </div>
    </div>
    <div v-if="editor.matchSite" class="editor__row">
      <span class="editor__line">
        <span>Match site</span>
        <small v-if="editor.matchSite.inherited === true">Inherited</small>
        <a v-else-if="editor.matchSite.inherited === false" data-arx="theme:inherit-match">Inherit</a>
        <ArxControlSwitch class="editor__end" :on="editor.matchSite.on" data-arx="theme:match" />
      </span>
      <small>The chrome takes the color of the page it shows. Pages without one use the color below.</small>
    </div>
    <div v-if="editor.accent" class="editor__row is-accent">
      <span class="editor__line">
        <span>Accent color</span>
        <small v-if="editor.accent.inherited === true">Inherited</small>
        <a v-else-if="editor.accent.inherited === false" data-arx="theme:inherit-accent">Inherit</a>
        <!-- The system's color well -->
        <span class="editor__well editor__end"><i :style="{ background: editor.accent.selected ? ACCENTS[editor.accent.selected] : ACCENTS.Indigo }" /></span>
      </span>
      <span class="editor__accents">
        <i v-if="editor.level === 'global'" class="is-auto" :class="{ 'is-on': !editor.accent.selected }"><b :style="{ background: ACCENTS.Indigo }"><u>A</u></b></i>
        <i v-for="(color, name) in ACCENTS" :key="name" :class="{ 'is-on': editor.accent.selected === name }" :data-arx="`theme:accent:${name}`"><b :style="{ background: color }" /></i>
      </span>
    </div>
  </div>
</template>

<style scoped>
.editor {
  display: flex;
  flex-direction: column;
  gap: 14px;
  width: 300px;
  line-height: 16px;
}

.editor__top {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

/* In Settings the field sits beside the presets and sliders, centered on them, with 14
   above and below; the rows under it are the group's, with its dividers between. */
.editor.is-wide {
  gap: 0;
  width: auto;
  padding: 0 14px;
}

.is-wide .editor__top {
  flex-direction: row;
  align-items: center;
  gap: 20px;
  padding: 14px 0;
}

.editor__side {
  display: flex;
  flex-direction: column;
  gap: 14px;
  min-width: 0;
}

.is-wide .editor__side {
  flex: 1;
  gap: 18px;
  max-width: 340px;
}

/* The field: the chrome its colors make, under a grid of faint dots 8 apart. */
.editor__field {
  position: relative;
  flex: none;
  width: 300px;
  height: 300px;
  overflow: hidden;
  border-radius: 16px;
  background: linear-gradient(to bottom right, var(--arx-window-top), var(--arx-window-bottom));
  box-shadow: inset 0 0 0 .5px var(--arx-page-border);
}

.is-wide .editor__field {
  width: 232px;
  height: 232px;
}

.editor__ground {
  position: absolute;
  inset: 0;
  transition: background-image .3s;
}

.editor__ground::after {
  position: absolute;
  inset: 0;
  background: radial-gradient(circle, color-mix(in srgb, var(--arx-text) 16%, transparent) .6px, transparent .9px) 0 0 / 8px 8px;
  content: "";
}

/* Light or dark, and how many colors: capsules of 30 × 24 buttons, 10 from the edges. */
.editor__modes,
.editor__count {
  position: absolute;
  left: 50%;
  display: flex;
  gap: 6px;
  padding: 3px;
  border-radius: 99px;
  background: rgb(255 255 255 / .4);
  backdrop-filter: blur(12px);
  translate: -50% 0;
}

:root[data-theme="dark"] .editor__modes,
:root[data-theme="dark"] .editor__count {
  background: rgb(255 255 255 / .05);
}

.editor__modes { top: 10px; }

.editor__count {
  bottom: 10px;
  gap: 4px;
}

.editor__modes i,
.editor__count i {
  display: grid;
  place-items: center;
  width: 30px;
  height: 24px;
  border-radius: 12px;
  color: var(--arx-secondary);
  font-size: 13px;
}

.editor__modes .is-on {
  background: color-mix(in srgb, var(--arx-text) 14%, transparent);
  color: var(--arx-text);
}

.editor__count i {
  color: var(--arx-text);
}

.editor__count .is-off,
.editor__arrow.is-off {
  opacity: .35;
}

.editor__hint {
  position: absolute;
  inset: 0;
  display: grid;
  place-content: center;
  gap: 4px;
  padding: 0 24px;
  text-align: center;
}

.editor__hint b {
  font-size: 12px;
  font-weight: 600;
  line-height: 15px;
}

.editor__hint small {
  color: var(--arx-secondary);
  font-size: 10px;
  line-height: 13px;
}

/* A color's dot: the main one 38 across, the others 22, white-rimmed. */
.editor__dot {
  position: absolute;
  width: 22px;
  height: 22px;
  margin: -11px;
  border: 3px solid #fff;
  border-radius: 50%;
  box-shadow: 0 2px 6px rgb(0 0 0 / .3);
}

.editor__dot.is-main {
  width: 38px;
  height: 38px;
  margin: -19px;
  border-width: 4px;
}

/* Presets: nine swatches of 20 in cells of 24, between the arrows that page them. */
.editor__presets {
  display: flex;
  align-items: center;
  gap: 4px;
  height: 24px;
}

.editor__presets span {
  display: flex;
  gap: 6px;
}

.editor__presets span i {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
}

.editor__presets b {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--arx-text) 15%, transparent);
}

.editor__arrow {
  display: grid;
  flex: none;
  place-items: center;
  width: 20px;
  height: 24px;
  color: var(--arx-secondary);
  font-size: 13px;
}

.is-wide .editor__presets {
  justify-content: space-between;
}

.is-wide .editor__presets span {
  gap: 4px;
}

.is-wide .editor__arrow {
  width: 16px;
}

.editor__sliders {
  display: flex;
  align-items: center;
  gap: 16px;
}

/* The wave: a track 22 high in a 44 frame, lit as far as the intensity; its handle is
   18 × 40. */
.editor__wave {
  position: relative;
  flex: 1;
  height: 44px;
}

.editor__wave svg {
  position: absolute;
  top: 11px;
  left: 0;
  width: 100%;
  height: 22px;
  overflow: visible;
  border-radius: 11px;
  background: color-mix(in srgb, var(--arx-text) 6%, transparent);
  fill: none;
  stroke: color-mix(in srgb, var(--arx-text) 24%, transparent);
  stroke-width: 3;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.editor__wave svg path {
  vector-effect: non-scaling-stroke;
}

.editor__wave svg.is-lit {
  background: none;
  stroke: color-mix(in srgb, var(--arx-text) 78%, transparent);
}

.editor__wave b {
  position: absolute;
  top: 2px;
  width: 18px;
  height: 40px;
  margin-left: -9px;
  border-radius: 9px;
  background: #fff;
  box-shadow: 0 0 0 .5px rgb(0 0 0 / .12), 0 2px 6px rgb(0 0 0 / .22);
}

/* The texture dial, 64 across, over the texture's name. */
.editor__dial {
  display: grid;
  flex: none;
  justify-items: center;
  gap: 4px;
  color: var(--arx-secondary);
}

.editor__dial.is-inherited small {
  color: var(--arx-tertiary);
}

.editor__dial svg {
  width: 64px;
  height: 64px;
  fill: color-mix(in srgb, var(--arx-text) 20%, transparent);
}

.editor__knob {
  fill: color-mix(in srgb, var(--arx-text) 6%, transparent);
  stroke: color-mix(in srgb, var(--arx-text) 22%, transparent);
  stroke-width: .75;
}

.editor__dial small {
  font-size: 10px;
  line-height: 12px;
}

/* Match site and the accent color. */
.editor__row {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 4px;
  box-sizing: border-box;
  min-height: 36px;
  padding: 8px 0;
}

.editor__row.is-accent {
  gap: 8px;
}

.is-wide .editor__row {
  min-height: 53px;
  border-top: 1px solid var(--arx-divider, var(--arx-hairline-strong));
}

.editor__row > small {
  color: var(--arx-secondary);
  font-size: 10px;
  line-height: 13px;
}

.editor__line {
  display: flex;
  align-items: center;
  gap: 8px;
}

.editor__line small {
  color: var(--arx-secondary);
  font-size: 10px;
}

.editor__line a {
  color: var(--arx-accent);
  font-size: 10px;
}

.editor__end {
  margin-left: auto;
}

.editor__well {
  box-sizing: border-box;
  width: 46px;
  height: 22px;
  padding: 2.5px;
  border-radius: 11px;
  background: color-mix(in srgb, var(--arx-text) 10%, transparent);
}

.editor__well i {
  display: block;
  height: 100%;
  border-radius: 9px;
  box-shadow: inset 0 0 0 1px rgb(0 0 0 / .18);
  transition: background .25s;
}

/* The accents: circles of 18 in cells of 22, 6 apart; the chosen one's edge is the accent,
   2 wide. Automatic carries an A. */
.editor__accents {
  display: flex;
  gap: 6px;
}

.editor__accents i {
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
}

.editor__accents b {
  display: grid;
  place-items: center;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  box-shadow: inset 0 0 0 1px rgb(0 0 0 / .14);
  transition: box-shadow .15s;
}

.editor__accents i.is-on b {
  box-shadow: inset 0 0 0 2px color-mix(in srgb, var(--arx-accent) 55%, rgb(60 130 255));
}

.editor__accents u {
  display: grid;
  place-items: center;
  width: 9px;
  height: 9px;
  border: 1.2px solid #fff;
  border-radius: 50%;
  color: #fff;
  font-size: 7px;
  font-weight: 700;
  line-height: 1;
  text-decoration: none;
}
</style>
