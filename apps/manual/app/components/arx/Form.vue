<script setup lang="ts">
import type { ArxForm } from '~/utils/arxModel'

// A settings-style surface, as Arx builds its sheets, popovers and assistants: a header
// bar or a heading, sections of rows on cards, and buttons along the bottom.
// Targets are `row:<label>`, `switch:<label>`, `act:<a row's button or link>`,
// `slider:<label>`, `swatch:<label>:<index>`, `tile:<name>`, `form:<button>`, `form-close`.
const props = defineProps<{ form: ArxForm }>()

const chrome = computed(() => props.form.chrome ?? 'sheet')
// An extension's import review opens with a tile and a headline instead of a bar.
const tiled = computed(() => props.form.icon?.kind === 'symbol' && !props.form.close)
// The install review and an extension's details are plain text: a headline, then lines.
const bare = computed(() => !!props.form.aside || (chrome.value === 'sheet' && !!props.form.title && !props.form.close && !props.form.icon))
const barred = computed(() => !!props.form.title && !tiled.value && !bare.value && chrome.value !== 'popover' || (!!props.form.aside && !!props.form.title))
// "Arx only reads Arc. Nothing there changes. · Customize…": a line and the link after it.
const aside = computed(() => props.form.note?.match(/^(.*) · (.*)$/)?.slice(1))
const selected = computed(() => props.form.aside?.find(item => item.selected))
</script>

<template>
  <section class="form" :class="[`is-${chrome}`, { 'is-review': tiled, 'is-bare': bare, 'is-welcome': form.hero, 'has-bar': barred }]" :data-arx="`form-box:${form.id}`">
    <span v-if="chrome === 'window'" class="form__lights"><i /><i /><i /></span>
    <ArxControlHeaderBar
      v-if="barred"
      :title="form.title!"
      :subtitle="form.subtitle"
      :icon="form.icon"
      :tint="form.aside ? 'indigo' : undefined"
      :symbol="form.aside ? 'puzzlepiece.extension' : undefined"
      :close="form.close"
      close-target="form-close"
    >
      <ArxControlRaised v-if="form.trailing" shape="capsule" :data-arx="`act:${form.trailing}`">{{ form.trailing }}</ArxControlRaised>
      <ArxControlRaised v-if="form.tools" shape="group">
        <template v-for="tool in form.tools" :key="tool.id">
          <span v-if="tool.spinning" class="form__tool"><span class="form__spinner" /></span>
          <ArxControlRaised v-else shape="item" :symbol="tool.icon" weight="regular" :symbol-size="13" :data-arx="`tool:${tool.id}`" />
        </template>
      </ArxControlRaised>
    </ArxControlHeaderBar>
    <header v-else-if="form.title && tiled" class="form__heading">
      <i><ArxSymbol :name="form.icon!.kind === 'symbol' ? form.icon!.name : ''" weight="medium" /></i>
      <span><b>{{ form.title }}</b><small v-if="form.subtitle">{{ form.subtitle }}</small></span>
    </header>
    <h2 v-else-if="form.title" class="form__title">{{ form.title }}</h2>
    <p v-if="form.lead && form.aside" class="form__lead is-top">{{ form.lead }}</p>
    <div class="form__split" :class="{ 'has-aside': form.aside }">
      <div v-if="form.aside" class="form__aside">
        <div v-for="item in form.aside" :key="item.title" class="form__item" :class="{ 'is-selected': item.selected }" :data-arx="`item:${item.title}`">
          <i><b :style="{ background: item.color }">{{ item.title[0] }}</b></i>
          <span><span>{{ item.title }}</span><small>{{ item.detail }}</small><small v-if="item.warning" class="is-orange">{{ item.warning }}</small></span>
          <ArxSymbol v-if="item.mark" name="arrow.up.circle.fill" class="form__arrow" :data-arx="`mark:${item.title}`" />
        </div>
      </div>
      <div class="form__body">
        <div v-if="form.hero" class="form__hero">
          <span class="form__brand"><i><ArxControlArxMark /></i><b class="arx-wordmark">arx</b></span>
          <h2>{{ form.hero.title }}</h2>
          <p>{{ form.hero.message }}</p>
        </div>
        <div v-if="form.tiles" class="form__tiles" :class="{ 'is-locked': !form.buttons?.some(button => button.label.startsWith('Bring from')) }">
          <span v-for="tile in form.tiles" :key="tile.name" class="form__tile" :class="{ 'is-on': tile.on, 'is-off': tile.disabled }" :data-arx="`tile:${tile.name}`">
            <i><em :style="{ background: tile.color }">{{ tile.name[0] }}</em></i><b>{{ tile.name }}</b><small>{{ tile.status }}</small>
          </span>
        </div>
        <p v-if="form.lead && !form.aside" class="form__lead">{{ form.lead }}</p>
        <section v-for="(section, at) in form.sections" :key="at" class="form__section">
          <h4 v-if="section.header">
            <i v-if="form.aside && selected" class="form__app"><b :style="{ background: selected.color }">{{ selected.title[0] }}</b></i>
            <span>{{ section.header }}</span>
            <ArxControlButton v-if="section.action" :data-arx="`act:${section.action}`">{{ section.action }}</ArxControlButton>
          </h4>
          <p v-if="section.caption" class="form__caption">{{ section.caption }}</p>
          <div v-if="section.editor" class="form__card is-editor"><ArxThemeEditor :editor="section.editor" :wide="chrome !== 'popover'" /></div>
          <div v-if="section.rows.length" class="form__card" :class="{ 'is-disclosure': section.rows[0]!.icon === 'chevron.right' }">
            <div
              v-for="row in section.rows"
              :key="row.label"
              class="form__row"
              :class="{ 'is-dim': row.dim, 'is-selected': row.selected, 'is-new': row.fresh, 'is-compact': row.compact, 'is-plain': !row.value && !row.detail && row.toggle === undefined }"
              :data-arx="`row:${row.label}`"
            >
              <span v-if="row.spinner" class="form__spinner" />
              <ArxControlCheckbox v-if="row.check !== undefined" :on="row.check" />
              <i v-if="row.dot" class="form__icon"><b class="form__dot" :class="`is-${row.dot}`" /></i>
              <ArxSymbol v-if="row.grip" name="line.3.horizontal" class="form__grip" :data-arx="`grip:${row.label}`" />
              <ArxSignInIcon v-if="row.signIn" :app="row.signIn.app" :badge="row.signIn.badge" :size="20" />
              <ArxFavicon v-else-if="row.favicon" :icon="row.favicon" :size="20" />
              <i v-else-if="row.icon" class="form__icon" :class="row.tone ? `is-${row.tone}` : ''"><ArxSymbol :name="row.icon" :weight="row.icon === 'chevron.right' ? 'bold' : 'regular'" /></i>
              <span class="form__text">
                <span :class="{ 'is-mono': row.mono && !bare }">{{ row.label }}</span>
                <small v-if="row.detail">{{ row.detail }}</small>
                <span v-if="row.progress !== undefined" class="form__progress"><i :style="{ width: `${row.progress * 100}%` }" /></span>
              </span>
              <ArxControlField v-if="row.field !== undefined" class="form__field" :value="row.field" :prompt="row.placeholder" :focused="row.focused" :data-arx="`field:${row.label}`" />
              <span v-if="row.swatches" class="form__swatches">
                <i v-for="(swatch, index) in row.swatches" :key="index" :class="{ 'is-on': swatch.on }" :style="{ background: swatch.color }" :data-arx="`swatch:${row.label}:${index}`" />
              </span>
              <span v-if="row.slider !== undefined" class="form__slider" :data-arx="`slider:${row.label}`"><i :style="{ width: `${row.slider * 100}%` }" /><b :style="{ left: `${row.slider * 100}%` }" /></span>
              <span v-if="row.value" class="form__value" :class="[row.tone ? `is-${row.tone}` : '', { 'is-mono': row.mono }]">{{ row.value }}</span>
              <ArxSymbol v-if="row.mark" name="exclamationmark.circle.fill" class="form__mark" :data-arx="`mark:${row.label}`" />
              <span v-if="row.link" class="form__link" :data-arx="`act:${row.link}`">{{ row.link }}</span>
              <ArxControlPopup v-if="row.popup" :native="chrome !== 'window'" :data-arx="`popup:${row.label}`">{{ row.popup }}</ArxControlPopup>
              <ArxControlSegments v-if="row.segments" :options="row.segments.options" :on="row.segments.on" />
              <ArxSymbol v-if="row.done" name="checkmark.circle.fill" class="form__done" />
              <template v-if="row.button">
                <ArxControlButton v-if="form.hero && (row.spinner || row.progress !== undefined)" :hint="row.progress !== undefined ? 'esc' : undefined" :data-arx="`act:${row.button}`">{{ row.button }}</ArxControlButton>
                <ArxControlRaised v-else-if="form.hero" shape="capsule" :height="row.icon ? 22 : 28" :data-arx="`act:${row.button}`">{{ row.button }}</ArxControlRaised>
                <ArxControlButton v-else :data-arx="`act:${row.button}`">{{ row.button }}</ArxControlButton>
              </template>
              <ArxControlSwitch v-if="row.toggle !== undefined" :on="row.toggle" :size="row.mini ? 'mini' : 'small'" :data-arx="`switch:${row.label}`" />
              <!-- A row of a pane that only opens something is a drill-down row. -->
              <ArxSymbol v-if="row.drill || (chrome === 'plain' && row.icon && !row.value && !row.button && !row.popup && row.toggle === undefined)" name="chevron.right" weight="semibold" class="form__chevron" />
            </div>
            <ArxSettingsContextTree v-if="section.tree" :rows="section.tree" class="form__tree" />
          </div>
          <p v-if="section.footer" class="form__footer">{{ section.footer }}</p>
        </section>
        <p v-if="form.note" class="form__note">
          <template v-if="aside">{{ aside[0] }}<i>·</i><a>{{ aside[1] }}</a></template>
          <template v-else>{{ form.note }}</template>
        </p>
      </div>
    </div>
    <footer v-if="form.buttons?.length" class="form__buttons">
      <template v-if="form.hero">
        <ArxControlRaised v-if="form.buttons.some(button => button.plain)" :height="34" symbol="chevron.left" :symbol-size="13" />
        <span class="form__pager"><i v-for="at in 12" :key="at" :class="{ 'is-on': at === 2 }" /></span>
      </template>
      <ArxControlButton
        v-for="button in form.buttons"
        :key="button.label"
        :class="{ 'is-left': button.left }"
        :kind="button.primary || button.danger ? 'primary' : button.plain ? 'plain' : 'secondary'"
        :role="button.danger ? 'destructive' : undefined"
        :size="chrome === 'popover' ? 'regular' : 'large'"
        :hint="button.hint"
        :disabled="button.disabled"
        :data-arx="`form:${button.label}`"
      >{{ button.label }}</ArxControlButton>
    </footer>
  </section>
</template>

<style scoped>
/* A sheet is ArxModalScaffold: the bar, the content 24 in from the sides, and the buttons
   12 above and below. Its ground is the system's window background; a group on it is
   white at 75% in light and at 6% in dark, with a hairline. */
.form {
  --arx-group: rgb(255 255 255 / .75);
  --arx-group-edge: rgb(0 0 0 / .08);
  --arx-divider: rgb(0 0 0 / .1);
  --arx-red: rgb(235 76 70);
  --arx-sheet: rgb(236 236 236);

  position: relative;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: 20px;
  background: var(--arx-sheet);
  box-shadow: 0 0 0 .5px rgb(0 0 0 / .22), 0 22px 60px rgb(0 0 0 / .32);
  color: var(--arx-text);
  font-size: 13px;
  line-height: 16px;
  animation: form-in .26s cubic-bezier(.2, .9, .3, 1.1);
}

:root[data-theme="dark"] .form {
  --arx-group: rgb(255 255 255 / .06);
  --arx-group-edge: rgb(255 255 255 / .07);
  --arx-divider: rgb(255 255 255 / .1);
  --arx-red: rgb(235 83 78);
  --arx-sheet: rgb(30 30 30);

  box-shadow: inset 0 0 0 .5px rgb(255 255 255 / .14), 0 0 0 .5px rgb(0 0 0 / .6), 0 22px 60px rgb(0 0 0 / .5);
}

/* A popover: the panel's glass, 14 in from its edge. */
.form.is-popover,
:root[data-theme="dark"] .form.is-popover {
  border-radius: 14px;
  background: var(--arx-menu);
  box-shadow: var(--arx-panel-shadow);
  backdrop-filter: blur(30px) saturate(1.6);
}

/* A window of its own keeps its title bar's 28 above the bar. */
.form.is-window {
  padding-top: 28px;
  border-radius: 16px;
}

.form__lights {
  position: absolute;
  top: 13px;
  left: 13px;
  display: flex;
  gap: 8px;
}

.form__lights i {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #ff5f57;
  box-shadow: inset 0 0 0 .5px rgb(0 0 0 / .12);
}

.form__lights i:nth-child(2) { background: #febc2e; }
.form__lights i:nth-child(3) { background: #28c840; }

/* A bar's spinner stands where its tool would. */
.form__tool {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
}

/* The import review's heading: a 44 tile in the accent, a headline, and where it's from. */
.form__heading {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 24px 24px 0;
}

.form__heading i {
  display: grid;
  flex: none;
  place-items: center;
  width: 44px;
  height: 44px;
  border-radius: 10px;
  background: var(--arx-accent);
  color: #fff;
  font-size: 20px;
}

.form__heading span {
  display: grid;
  gap: 2px;
}

.form__heading b {
  font-weight: 700;
}

.form__heading small {
  color: var(--arx-secondary);
  font-size: 12px;
  line-height: 15px;
}

/* A review's title (`.title2.bold()`), and a popover's. */
.form__title {
  margin: 0;
  padding: 24px 24px 0;
  color: inherit;
  font-size: 17px;
  font-weight: 700;
  line-height: 22px;
}

.is-popover .form__title {
  padding: 14px 14px 0;
  font-size: 13px;
  font-weight: 600;
  line-height: 16px;
}

.form__split {
  display: flex;
  flex: 1;
  min-height: 0;
}

.form__body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 20px;
  min-width: 0;
  min-height: 0;
  padding: 24px;
  overflow: hidden;
}

.has-bar .form__body {
  padding-top: 4px;
}

.is-review .form__body,
.is-bare .form__body {
  gap: 16px;
  padding-top: 16px;
}

.is-popover .form__body {
  gap: 14px;
  padding: 14px;
}

.is-popover .form__title + .form__split .form__body {
  padding-top: 6px;
}

.form__body:empty {
  display: none;
}

.form__lead,
.form__note {
  margin: 0;
  color: var(--arx-secondary);
}

.is-bare .form__lead,
.is-review .form__note,
.is-popover .form__lead {
  font-size: 12px;
  line-height: 15px;
}

.is-bare .form__lead {
  color: inherit;
}

.form__lead.is-top {
  margin-top: -1px;
  padding: 0 24px;
  color: var(--arx-secondary);
  font-size: 13px;
  line-height: 16px;
}

/* SettingsSection: the header and caption inset 14, the group, the footer; 6 apart. */
.form__section {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

h4 {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin: 0;
  padding: 0 14px 2px;
  color: inherit;
  font-size: 13px;
  font-weight: 600;
  line-height: 16px;
}

h4 + .form__caption {
  margin-top: -5px;
}

.form__caption,
.form__footer {
  margin: 0;
  padding: 0 14px;
  color: var(--arx-secondary);
  font-size: 11px;
  line-height: 14px;
}

.form__card {
  padding: 0 14px;
  border-radius: 10px;
  background: var(--arx-group);
  box-shadow: 0 0 0 .5px var(--arx-group-edge);
}

.form__card.is-editor {
  padding: 0;
}

.is-popover .form__card.is-editor {
  background: none;
  box-shadow: none;
}

/* SettingsRow: at least 52 high with 8 above and below; the dividers stop at the card's
   own 14 of padding. */
.form__row {
  display: flex;
  align-items: center;
  gap: 12px;
  box-sizing: border-box;
  min-height: 52px;
  padding: 8px 0;
  transition: background .2s;
}

.form__row + .form__row {
  border-top: 1px solid var(--arx-divider);
}

.is-popover .form__row {
  min-height: 36px;
}

.form__row.is-dim { opacity: .5; }

.form__row.is-selected {
  margin: 0 -10px;
  padding: 8px 10px;
  border-radius: 6px;
  background: color-mix(in srgb, var(--arx-text) 6%, transparent);
}

.form__row.is-new { animation: form-row .35s ease-out; }

/* A compact row, for a client's long list of access classes: 34 high, 6 above and below. */
.form__row.is-compact {
  min-height: 34px;
  padding: 6px 0;
}

.form__row + .form__tree {
  border-top: 1px solid var(--arx-divider);
}

/* A client's status: an 8 point dot in the symbol's frame. */
.form__dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--arx-secondary);
}

.form__dot.is-green { background: rgb(52 199 89); }
.form__dot.is-orange { background: rgb(255 149 0); }

.form__text {
  display: grid;
  flex: 1;
  gap: 2px;
  min-width: 0;
}

.form__text small {
  color: var(--arx-secondary);
  font-size: 11px;
  line-height: 14px;
  /* A detail of two facts keeps each on its own line, as "Changes" over "59 min left". */
  white-space: pre-line;
}

.is-mono {
  font-family: ui-monospace, "SF Mono", Menlo, monospace;
  font-size: 12px;
}

/* A sign-in source's handle: three lines in the tertiary colour, in a 16 frame. */
.form__grip {
  width: 16px;
  margin-right: -2px;
  color: var(--arx-tertiary);
}

/* A row's symbol, in a 20 frame. */
.form__icon {
  display: grid;
  flex: none;
  place-items: center;
  width: 20px;
  margin-right: -2px;
  color: var(--arx-secondary);
}

.form__chevron {
  color: var(--arx-tertiary);
  font-size: 11px;
}

.is-orange { color: rgb(240 140 46); }
.is-green { color: rgb(52 199 89); }
.is-red { color: var(--arx-red); }

.form__value {
  flex: none;
  color: var(--arx-secondary);
}

.form__link {
  flex: none;
  color: var(--arx-accent);
}

.form__field {
  flex: none;
  width: 190px;
}

.form__mark {
  flex: none;
  color: rgb(240 140 46);
  font-size: 15px;
}

.form__done {
  flex: none;
  color: rgb(52 199 89);
  font-size: 15px;
}

.form__spinner {
  flex: none;
  box-sizing: border-box;
  width: 14px;
  height: 14px;
  border: 2px solid color-mix(in srgb, var(--arx-text) 18%, transparent);
  border-top-color: var(--arx-secondary);
  border-radius: 50%;
  animation: form-spin .8s linear infinite;
}

.form__progress {
  height: 5px;
  margin-top: 4px;
  overflow: hidden;
  border-radius: 3px;
  background: color-mix(in srgb, var(--arx-text) 12%, transparent);
}

.form__progress i {
  display: block;
  height: 100%;
  border-radius: 3px;
  background: var(--arx-accent);
  transition: width .5s linear;
}

.form__slider {
  position: relative;
  flex: none;
  width: 150px;
  height: 4px;
  border-radius: 2px;
  background: color-mix(in srgb, var(--arx-text) 14%, transparent);
}

.form__slider i {
  position: absolute;
  inset: 0 auto 0 0;
  border-radius: 2px;
  background: var(--arx-accent);
}

.form__slider b {
  position: absolute;
  top: -7px;
  width: 18px;
  height: 18px;
  margin-left: -9px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 0 0 .5px rgb(0 0 0 / .15), 0 1px 3px rgb(0 0 0 / .3);
}

.form__swatches {
  display: flex;
  flex: none;
  gap: 6px;
}

.form__swatches i {
  width: 18px;
  height: 18px;
  border-radius: 50%;
  box-shadow: inset 0 0 0 1px rgb(0 0 0 / .14);
}

.form__swatches i.is-on {
  box-shadow: inset 0 0 0 2px var(--arx-accent);
}

/* The buttons: modal buttons 34 high, 8 apart, at the trailing end. */
.form__buttons {
  display: flex;
  flex: none;
  justify-content: flex-end;
  gap: 8px;
  padding: 12px 24px;
}

.is-review .form__buttons,
.is-bare .form__buttons {
  padding: 0 24px 24px;
}

.is-popover .form__buttons {
  padding: 0 14px 14px;
}

.form__buttons .is-left {
  margin-right: auto;
}

/* The Extensions sheet: the profile's extensions in a column 210 wide, a divider, and the
   chosen one's details. */
.form__split.has-aside {
  gap: 16px;
  padding: 16px 24px 24px;
}

.form__split.has-aside .form__body {
  padding: 0 0 0 16px;
  border-left: 1px solid var(--arx-divider);
}

.form__aside {
  display: flex;
  flex: none;
  flex-direction: column;
  gap: 4px;
  width: 210px;
}

.form__item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  border-radius: 8px;
}

.form__item.is-selected {
  background: color-mix(in srgb, var(--arx-accent) 14%, transparent);
}

/* An extension's own icon, on the tile Arx gives it. */
.form__item i,
.form__app {
  display: grid;
  flex: none;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: 7px;
  background: color-mix(in srgb, var(--arx-text) 8%, transparent);
}

.form__item i b,
.form__app b {
  display: grid;
  place-items: center;
  width: 18px;
  height: 18px;
  border-radius: 4.5px;
  color: #fff;
  font-size: 11px;
  font-weight: 700;
}

.form__app {
  width: 40px;
  height: 40px;
  border-radius: 10px;
}

.form__app b {
  width: 26px;
  height: 26px;
  border-radius: 6px;
  font-size: 15px;
}

.form__item > span {
  display: grid;
  flex: 1;
  gap: 3px;
}

.form__item small {
  color: var(--arx-secondary);
  font-size: 10px;
  line-height: 13px;
}

.form__item small.is-orange { color: rgb(240 140 46); }

.form__arrow {
  flex: none;
  color: rgb(240 140 46);
  font-size: 15px;
}

/* Plain text, as the install review and an extension's details are: a headline, then a
   line for each fact, its value beside its name; 12 apart. */
.is-bare .form__section {
  gap: 12px;
}

.is-bare h4 {
  justify-content: flex-start;
  padding: 0;
  font-weight: 700;
}

.is-bare .form__card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 0;
  background: none;
  box-shadow: none;
}

.is-bare .form__row {
  gap: 8px;
  min-height: 0;
  padding: 0;
  border: 0;
}

.is-bare .form__row.is-plain {
  font-weight: 500;
}

.is-bare .form__text {
  flex: 0 1 auto;
}

.is-bare .form__text:has(small) {
  flex: 1;
}

.is-bare .form__value {
  color: inherit;
}

.is-bare .form__value.is-mono {
  font-family: inherit;
  font-size: 10px;
}

.is-bare .form__row:has(.form__value.is-mono) {
  font-size: 10px;
  line-height: 13px;
}

/* The import review: what the extension can do on a soft ground, then Details, closed. */
.is-review h4 {
  padding: 0;
  color: var(--arx-secondary);
  font-size: 12px;
  font-weight: 400;
}

.is-review .form__card {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 12px;
  background: color-mix(in srgb, var(--arx-text) 4%, transparent);
  box-shadow: none;
}

.is-review .form__row {
  gap: 8px;
  min-height: 0;
  padding: 0;
  border: 0;
}

.is-review .form__card.is-disclosure {
  padding: 0;
  background: none;
  color: var(--arx-secondary);
  font-size: 12px;
}

.is-disclosure .form__icon {
  width: 10px;
  margin: 0 -2px 0 0;
  font-size: 9px;
}

/* The welcome window's "Make it yours" page (OnboardingScrollingPageLayout): the logo and
   wordmark 36 under the title bar, the headline, a line, the browsers, and what comes over
   on a card 420 wide. The card scrolls under the footer, which veils it. */
.is-welcome .form__body {
  align-items: center;
  gap: 0;
  padding: 36px 40px 0;
}

.form__hero {
  display: grid;
  justify-items: center;
  text-align: center;
}

/* OnboardingAppLogo at 22: the mark 0.56 of a tile on the window's ground. */
.form__brand {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 22px;
  margin-bottom: 20px;
}

.form__brand i {
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border-radius: 5px;
  background: #fff;
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--arx-text) 8%, transparent), 0 1px 1.8px rgb(0 0 0 / .18);
}

:root[data-theme="dark"] .form__brand i {
  background: rgb(30 30 30);
}

.form__brand .mark {
  width: 12.3px;
}

.form__brand b {
  font-size: 18px;
  font-weight: 1000;
  line-height: 22px;
}

.form__hero h2 {
  margin: 0;
  color: inherit;
  font-size: 22px;
  font-weight: 600;
  line-height: 26px;
}

.form__hero p {
  margin: 6px 0 0;
  color: var(--arx-secondary);
}

/* The browsers: 86 high, 24 under the line, each 100 wide with its icon 40 in a 48 tile. */
.form__tiles {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 86px;
  margin: 24px 0 22px;
}

.form__tile {
  display: grid;
  justify-items: center;
  width: 100px;
  font-size: 12px;
  line-height: 15px;
}

.form__tile i {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  margin-bottom: 4px;
  border-radius: 12px;
}

.form__tile em {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 9px;
  color: #fff;
  font-size: 18px;
  font-style: normal;
  font-weight: 700;
}

.form__tile.is-on i {
  background: color-mix(in srgb, var(--arx-text) 9%, transparent);
  box-shadow: inset 0 0 0 2px var(--arx-accent);
}

.form__tile b {
  overflow: hidden;
  max-width: 100%;
  font-weight: 400;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.form__tile.is-on b { font-weight: 600; }

.form__tile small {
  overflow: hidden;
  max-width: 100%;
  margin-top: 4px;
  color: var(--arx-secondary);
  font-size: 10px;
  line-height: 13px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.form__tile.is-off { opacity: .45; }

/* Once an import runs, the browser can't be changed. */
.form__tiles.is-locked { opacity: .5; }

.is-welcome .form__section {
  flex: none;
  width: 420px;
}

.is-welcome .form__section + .form__section {
  margin-top: 10px;
}

.is-welcome .form__card {
  padding: 4px 14px;
  border-radius: 12px;
  box-shadow: 0 0 0 1px color-mix(in srgb, var(--arx-text) 8%, transparent), 0 4px 10px rgb(0 0 0 / .08);
}

.is-welcome .form__row {
  flex-wrap: wrap;
  gap: 10px;
  min-height: 40px;
}

.is-welcome .form__icon {
  width: 18px;
  margin: 0;
}

.is-welcome .form__text small {
  font-size: 10px;
  line-height: 13px;
}

/* How an import went: the mark beside the first line, the count under it in callout. */
.is-welcome .form__row:has(.is-green, .is-orange) {
  align-items: flex-start;
}

.is-welcome .form__row:has(.is-green, .is-orange) small {
  margin-top: 2px;
  font-size: 12px;
  line-height: 15px;
}

/* A running import: what it brings, the bar, and Cancel under them at the trailing end. */
.is-welcome .form__text:has(.form__progress) {
  flex: 1 0 100%;
}

.is-welcome .form__progress {
  margin-top: 10px;
}

.is-welcome .form__row > .button,
.is-welcome .form__row > .raised {
  margin-left: auto;
}

/* The line under the card and Customize…, in callout. */
.is-welcome .form__note {
  flex: none;
  width: 420px;
  margin-top: 10px;
  font-size: 12px;
  line-height: 15px;
  text-align: center;
}

.form__note i {
  margin: 0 6px;
  color: var(--arx-tertiary);
  font-style: normal;
}

.form__note a {
  color: var(--arx-accent);
}

/* The guide's footer (OnboardingFooter): Back and the pager, then the buttons, 16 around
   them, over a soft edge 76 high that veils what scrolls under. */
.is-welcome .form__buttons {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  align-items: center;
  gap: 8px;
  padding: 16px 20px;
  isolation: isolate;
}

/* ArxProgressiveEdge with a 14 ramp: a 2 blur under a veil of the window's ground, 0.7 at
   the bottom and 0.3 where the ramp begins. */
.is-welcome .form__buttons::before {
  content: "";
  position: absolute;
  inset: auto 0 0;
  z-index: -1;
  height: 76px;
  background: linear-gradient(to top, color-mix(in srgb, var(--arx-sheet) 70%, transparent), color-mix(in srgb, var(--arx-sheet) 30%, transparent) 62px, transparent);
  backdrop-filter: blur(2px);
  mask-image: linear-gradient(to top, #000 62px, transparent);
}

.form__pager {
  display: flex;
  gap: 4px;
  margin: 0 auto 0 4px;
}

.form__pager:first-child {
  margin-left: 0;
}

.form__pager i {
  width: 8px;
  height: 4px;
  border-radius: 2px;
  background: color-mix(in srgb, var(--arx-text) 10%, transparent);
}

.form__pager i.is-on {
  width: 18px;
  background: var(--arx-text);
}

@keyframes form-in {
  from { opacity: 0; transform: scale(.96); }
}

@keyframes form-row {
  from { opacity: 0; transform: translateY(-6px); }
}

@keyframes form-spin {
  to { transform: rotate(360deg); }
}

/* Inside the Settings window: the pane's own column, with no surface of its own. */
.form.is-plain,
:root[data-theme="dark"] .form.is-plain {
  overflow: visible;
  border-radius: 0;
  background: none;
  box-shadow: none;
  animation: none;
}

.form.is-plain .form__body {
  gap: 22px;
  padding: 0;
  overflow: visible;
}
</style>
