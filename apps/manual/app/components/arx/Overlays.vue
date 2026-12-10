<script setup lang="ts">
import type { ArxOverlay, ArxWorld } from '~/utils/arxModel'

// Everything that floats over the Arx window. Arx's own parts are components of their own
// (ArxOverlay…): dialogs, prompt cards, Little Arx, the Runway, device capture and the
// first launch. Drawn here are the autofill list, picture in picture, and what belongs to
// macOS or another app: Terminal, Messages, Calendar, Finder, an open panel, Touch ID and
// a plain app window. Targets here are `message-link`, `meet-link`, `file:<name>`,
// `panel:<item>`, `panel:<action>`, `autofill:<n>`, `pip` and `banner:action`.
defineProps<{ world: ArxWorld, overlays: ArxOverlay[] }>()

const box = (x: number, y: number, w: number, h: number) => ({ left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` })
</script>

<template>
  <div class="overlays">
    <template v-for="(item, index) in overlays" :key="index">
      <!-- Arx's dialogs, prompts and sheets -->
      <div v-if="item.kind === 'dialog'" class="dialog-layer" :class="{ 'is-dim': item.dim }">
        <ArxOverlayDialog :world="world" :item="item" />
      </div>

      <!-- Terminal -->
      <section v-else-if="item.kind === 'terminal'" class="app is-terminal" :style="box(item.x, item.y, item.w, item.h)">
        <header class="app__bar"><span class="lights"><i /><i /><i /></span><b>Terminal — zsh</b></header>
        <pre class="terminal"><template v-for="(line, at) in item.lines" :key="at">{{ line }}
</template><span class="terminal__prompt">~ % </span>{{ item.typing }}<i class="terminal__caret" /></pre>
      </section>

      <!-- Messages -->
      <section v-else-if="item.kind === 'messages'" class="app is-messages" :style="box(item.x, item.y, item.w, item.h)">
        <header class="app__bar"><span class="lights"><i /><i /><i /></span><b>Anna Petrova</b></header>
        <div class="messages">
          <p class="bubble is-them">Have you seen the new release notes?</p>
          <p class="bubble is-them is-link" data-arx="message-link"><b>Arx 0.9 release notes</b><small>capturecontext.dev</small></p>
          <p class="bubble is-me">Not yet, reading now</p>
        </div>
      </section>

      <!-- Calendar -->
      <section v-else-if="item.kind === 'calendar'" class="app is-calendar" :style="box(item.x, item.y, item.w, item.h)">
        <header class="app__bar"><span class="lights"><i /><i /><i /></span><b>Calendar</b></header>
        <div class="calendar">
          <div v-for="hour in ['9 AM', '10 AM', '11 AM', 'Noon', '1 PM']" :key="hour" class="calendar__hour"><small>{{ hour }}</small><i /></div>
          <div class="calendar__event" data-arx="calendar-event"><b>Design review</b><small>10:00 – 10:45 · Google Meet</small></div>
          <div v-if="item.popover" class="calendar__popover">
            <b>Design review</b><small>Today, 10:00 – 10:45</small>
            <span class="calendar__join" data-arx="meet-link"><ArxSymbol name="video" weight="medium" />Join Google Meet</span>
            <small>meet.google.com/abc-defg-hij</small>
          </div>
        </div>
      </section>

      <!-- Finder -->
      <section v-else-if="item.kind === 'finder'" class="app is-finder" :style="box(item.x, item.y, item.w, item.h)">
        <header class="app__bar"><span class="lights"><i /><i /><i /></span><b>Desktop</b></header>
        <div class="finder">
          <span v-for="file in item.files" :key="file.name" class="finder__file" :class="{ 'is-lifted': item.lifted === file.name }" :data-arx="`file:${file.name}`">
            <i :class="`is-${file.kind}`">{{ file.kind === 'image' ? '' : file.kind.toUpperCase() }}</i><small>{{ file.name }}</small>
          </span>
        </div>
      </section>

      <!-- An open or import panel, as a sheet from the top of the window -->
      <section v-else-if="item.kind === 'panel'" class="panel">
        <b>{{ item.title }}</b>
        <div class="panel__list">
          <span v-for="(entry, at) in item.items" :key="entry" :class="{ 'is-on': at === item.selected }" :data-arx="`panel:${entry}`"><i><ArxSymbol :name="entry.includes('.') ? 'doc' : 'folder.fill'" /></i>{{ entry }}</span>
        </div>
        <footer><span>Cancel</span><span class="is-primary" :data-arx="`panel:${item.action}`">{{ item.action }}</span></footer>
      </section>

      <!-- Touch ID -->
      <div v-else-if="item.kind === 'touchid'" class="dialog-layer is-dim">
        <section class="touchid">
          <span class="touchid__print"><ArxSymbol name="touchid" /></span>
          <b>Arx</b>
          <p>{{ item.reason }}</p>
          <small>Touch ID or enter your password to allow this.</small>
          <footer><span>Use Password…</span><span>Cancel</span></footer>
        </section>
      </div>

      <ArxOverlayLittle v-else-if="item.kind === 'little'" :world="world" :item="item" />
      <ArxOverlayLauncher v-else-if="item.kind === 'launcher'" :item="item" />
      <ArxOverlayTearOff v-else-if="item.kind === 'tearoff'" :world="world" :item="item" />

      <!-- Picture in picture -->
      <section v-else-if="item.kind === 'pip'" class="pip" :style="box(item.x, item.y, item.w, item.h)" data-arx="pip">
        <div class="pip__video"><Icon name="raycast:brand-swift" /></div>
        <span class="pip__close"><ArxSymbol name="xmark" weight="semibold" /></span>
        <span class="pip__controls"><ArxSymbol name="arrow.counterclockwise" weight="semibold" /><ArxSymbol name="pause.fill" /><ArxSymbol name="arrow.clockwise" weight="semibold" /></span>
        <span class="pip__progress" />
      </section>

      <!-- The assistants' privacy lock across the top of the page -->
      <div v-else-if="item.kind === 'banner'" class="banner">
        <span>{{ item.text }}</span><ArxControlButton size="small" data-arx="banner:action">{{ item.action }}</ArxControlButton>
      </div>

      <!-- The first launch and the migration assistant -->
      <div v-else-if="item.kind === 'onboarding'" class="dialog-layer is-solid">
        <ArxOverlayOnboarding :item="item" />
      </div>

      <!-- A sheet, popover or assistant window built from sections -->
      <div v-else-if="item.kind === 'form'" class="dialog-layer" :class="{ 'is-dim': item.dim }">
        <ArxForm
          :form="item.form"
          :class="{ 'is-placed': item.at }"
          :style="{ width: `${item.width}px`, ...(item.height ? { height: `${item.height}px` } : {}), ...(item.at ? { position: 'absolute', left: `${item.at[0]}px`, top: `${item.at[1]}px` } : {}) }"
        />
      </div>

      <!-- Suggestions under a form field: rows, then the footer that ends the list -->
      <div v-else-if="item.kind === 'autofill'" class="autofill" :class="{ 'has-header': item.header }" :style="{ left: `${item.x}px`, top: `${item.y}px`, width: `${Math.min(Math.max(item.w, 240), 420)}px` }">
        <span v-if="item.header" class="autofill__header" data-arx="autofill:header">{{ item.header }}</span>
        <div class="autofill__rows">
          <template v-for="(row, at) in item.rows" :key="`${at}:${row.title}`">
            <hr v-if="row.divider" class="autofill__divider">
            <ArxAutofillRow :row="row" :on="item.selected === at" :data-arx="`autofill:${at}`" />
          </template>
        </div>
        <template v-if="item.footer?.length">
          <hr class="autofill__footer-line">
          <div class="autofill__footer">
            <ArxAutofillRow
              v-for="(row, at) in item.footer"
              :key="row.title"
              :row="row"
              :tall="item.grouped"
              :on="item.selected === item.rows.length + at"
              :data-arx="`autofill:${item.rows.length + at}`"
            />
          </div>
        </template>
      </div>

      <!-- A prompt card as a sheet on its window: a permission request, or a link for another app -->
      <div v-else-if="item.kind === 'prompt'" class="dialog-layer is-dim">
        <ArxOverlayPrompt :item="item" />
      </div>

      <ArxOverlayRunway v-else-if="item.kind === 'runway'" :item="item" />

      <!-- Another app's window -->
      <section v-else-if="item.kind === 'app'" class="app is-plain" :style="box(item.x, item.y, item.w, item.h)" :data-arx="`app:${item.id}`">
        <header class="app__bar"><span class="lights"><i /><i /><i /></span><b>{{ item.title }}</b></header>
        <div class="plain">
          <h3 v-if="item.heading">{{ item.heading }}</h3>
          <div v-for="line in item.lines" :key="line.text" class="plain__line" :class="{ 'is-link': line.link, 'is-row': line.toggle !== undefined || line.value || line.button || line.icon }" :data-arx="`line:${line.text}`">
            <Icon v-if="line.icon" :name="`raycast:${line.icon}`" />
            <span class="plain__text"><span>{{ line.text }}</span><small v-if="line.detail">{{ line.detail }}</small></span>
            <em v-if="line.value" :class="{ 'is-green': line.tone === 'green' }">{{ line.value }}</em>
            <span v-if="line.button" class="plain__button" :data-arx="`line-button:${line.text}`">{{ line.button }}</span>
            <ArxControlSwitch v-if="line.toggle !== undefined" :on="line.toggle" :data-arx="`line-toggle:${line.text}`" />
          </div>
        </div>
      </section>

      <ArxOverlayDeviceCapture v-else-if="item.kind === 'devicecapture'" :item="item" />

      <!-- Another Arx window -->
      <ArxOverlayWindow v-else-if="item.kind === 'window'" :world="world" :item="item" />

    </template>
  </div>
</template>

<style scoped>
/* Sheets, cards and alerts are drawn in the system's colors, not the chrome's: the label
   colors, the separator, and the window background a modal sits on (ArxModalMetrics). */
.overlays {
  --sys-label: rgb(0 0 0 / .85);
  --sys-secondary: rgb(0 0 0 / .5);
  --sys-tertiary: rgb(0 0 0 / .26);
  --sys-separator: rgb(0 0 0 / .1);
  --sys-fill: rgb(0 0 0 / .055);
  --sys-modal: #fff;

  position: absolute;
  inset: 0;
  z-index: 5;
  pointer-events: none;
  color: var(--arx-text);
  font-size: 13px;
}

:root[data-theme="dark"] .overlays {
  --sys-label: rgb(255 255 255 / .85);
  --sys-secondary: rgb(255 255 255 / .55);
  --sys-tertiary: rgb(255 255 255 / .25);
  --sys-separator: rgb(255 255 255 / .1);
  --sys-fill: rgb(255 255 255 / .06);
  --sys-modal: rgb(30 30 30);
}

.lights {
  display: flex;
  gap: 7px;
}

.lights i {
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: #ff5f57;
}

.lights i:nth-child(2) { background: #febc2e; }
.lights i:nth-child(3) { background: #28c840; }

.dialog-layer {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
}

.dialog-layer.is-dim {
  background: rgb(0 0 0 / .14);
  animation: fade .2s;
}

.dialog-layer.is-solid {
  background: var(--sys-modal);
}

/* The list under a form field (AutofillSuggestionList): the regular material in a hairline,
   corners 10. Its rows scroll 4 in from its edges; a line runs edge to edge above the footer,
   9 high with the line in the middle. A source the list opened into keeps its name at the top,
   11 semibold on a thin material, as much room below it as above. */
.autofill {
  --selection: rgb(0 0 0 / .1);

  position: absolute;
  display: grid;
  box-sizing: border-box;
  overflow: hidden;
  border-radius: 10px;
  background: var(--arx-menu);
  box-shadow: 0 0 0 .5px var(--sys-separator), 0 10px 30px rgb(0 0 0 / .2);
  backdrop-filter: blur(30px) saturate(1.6);
  color: var(--sys-label);
  line-height: 16px;
  animation: fade .15s;
}

:root[data-theme="dark"] .autofill {
  --selection: rgb(255 255 255 / .14);
}

.autofill__rows {
  display: grid;
  padding: 4px 4px 0;
}

.autofill:not(:has(.autofill__footer)) .autofill__rows {
  padding-bottom: 4px;
}

.autofill.has-header .autofill__rows {
  padding-top: 0;
}

.autofill__header {
  padding: 5px 12px;
  background: rgb(255 255 255 / .35);
  font-size: 11px;
  font-weight: 600;
  line-height: 13px;
}

:root[data-theme="dark"] .autofill__header {
  background: rgb(255 255 255 / .06);
}

.autofill__footer {
  display: grid;
  padding: 0 4px 4px;
}

.autofill hr {
  height: 1px;
  margin: 4px 0;
  border: 0;
  background: var(--sys-separator);
}

.autofill__divider {
  margin: 4px 8px !important;
}

/* A plain app window: a heading and a few lines */
.plain {
  display: grid;
  align-content: start;
  gap: 8px;
  padding: 18px 22px;
  font-size: 13px;
}

.plain h3 {
  margin: 0 0 4px;
  color: inherit;
  font-size: 17px;
}

.plain__line {
  display: flex;
  align-items: center;
  gap: 10px;
  line-height: 1.45;
}

.plain__line.is-row {
  min-height: 42px;
  padding: 6px 12px;
  border-radius: 10px;
  background: #fff;
  box-shadow: 0 0 0 .5px rgb(0 0 0 / .12);
}

.plain__line :deep(svg) {
  width: 16px;
  color: #6e6e73;
}

.plain__text {
  display: grid;
  flex: 1;
}

.plain__line small,
.plain__line em {
  color: #6e6e73;
  font-size: 12px;
  font-style: normal;
}

.plain__line em.is-green {
  color: #248a3d;
  font-weight: 600;
}

.plain__line.is-link .plain__text > span {
  color: #0a63e0;
  text-decoration: underline;
}

.plain__button {
  padding: 4px 12px;
  border-radius: 7px;
  background: #0a63e0;
  color: #fff;
  font-weight: 500;
}

/* Other apps */
.app {
  position: absolute;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: 12px;
  background: #fbfbfd;
  box-shadow: 0 0 0 .5px rgb(0 0 0 / .25), 0 24px 70px rgb(0 0 0 / .3);
  color: #1d1d1f;
  animation: pop .3s cubic-bezier(.2, .9, .3, 1.1);
}

.app__bar {
  display: flex;
  flex: none;
  align-items: center;
  gap: 14px;
  height: 36px;
  padding: 0 12px;
  background: #ececee;
  border-bottom: 1px solid #dcdcdf;
  font-size: 13px;
}

.app__bar b {
  flex: 1;
  margin-right: 50px;
  font-weight: 600;
  text-align: center;
}

.is-terminal {
  background: #1e1e1e;
  color: #e6e6e6;
}

.is-terminal .app__bar {
  background: #2c2c2e;
  border-color: #111;
  color: #c7c7cc;
}

.terminal {
  flex: 1;
  margin: 0;
  padding: 12px 14px;
  overflow: hidden;
  font: 13px/1.55 ui-monospace, "SF Mono", Menlo, monospace;
  white-space: pre-wrap;
}

.terminal__prompt {
  color: #63d471;
}

.terminal__caret {
  display: inline-block;
  width: 8px;
  height: 15px;
  vertical-align: -3px;
  background: #e6e6e6;
  animation: blink 1s steps(1) infinite;
}

.messages {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 8px;
  padding: 18px 16px;
}

.bubble {
  max-width: 70%;
  margin: 0;
  padding: 8px 12px;
  border-radius: 18px;
  font-size: 14px;
}

.bubble.is-them {
  align-self: flex-start;
  background: #e9e9eb;
}

.bubble.is-me {
  align-self: flex-end;
  background: #0a84ff;
  color: #fff;
}

.bubble.is-link {
  display: grid;
  padding: 10px 14px;
  border: 1px solid #d8d8dc;
  background: #fff;
}

.bubble.is-link b {
  color: #0a63e0;
}

.bubble.is-link small {
  color: #8e8e93;
}

.calendar {
  position: relative;
  flex: 1;
  padding: 10px 14px;
}

.calendar__hour {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 58px;
  color: #8e8e93;
  font-size: 11px;
}

.calendar__hour i {
  flex: 1;
  height: 1px;
  background: #e5e5ea;
}

.calendar__event {
  position: absolute;
  top: 70px;
  right: 18px;
  left: 70px;
  display: grid;
  padding: 8px 10px;
  border-left: 3px solid #0a84ff;
  border-radius: 6px;
  background: #e4efff;
  font-size: 13px;
}

.calendar__event small {
  color: #4a6fa5;
}

.calendar__popover {
  position: absolute;
  top: 128px;
  left: 120px;
  display: grid;
  gap: 6px;
  width: 260px;
  padding: 14px;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 0 0 .5px rgb(0 0 0 / .15), 0 12px 32px rgb(0 0 0 / .2);
  animation: pop .22s ease-out;
}

.calendar__popover small {
  color: #8e8e93;
}

.calendar__join {
  display: inline-flex;
  align-items: center;
  justify-self: start;
  gap: 8px;
  padding: 6px 12px;
  border-radius: 8px;
  background: #0a84ff;
  color: #fff;
  font-weight: 600;
}

.calendar__join .arx-symbol {
  font-size: 12px;
}

.finder {
  display: flex;
  flex-wrap: wrap;
  align-content: flex-start;
  gap: 18px;
  padding: 20px;
}

.finder__file {
  display: grid;
  justify-items: center;
  gap: 6px;
  width: 84px;
  font-size: 12px;
  text-align: center;
  transition: opacity .2s;
}

.finder__file.is-lifted {
  opacity: .35;
}

.finder__file i {
  display: grid;
  place-items: center;
  width: 54px;
  height: 64px;
  border-radius: 6px;
  background: #fff;
  box-shadow: 0 0 0 1px #d6d6db, 0 2px 4px rgb(0 0 0 / .1);
  color: #8e8e93;
  font-size: 10px;
  font-style: normal;
  font-weight: 700;
}

.finder__file i.is-image {
  background: linear-gradient(160deg, #8ec5fc, #e0c3fc);
}

/* macOS panels */
.panel {
  position: absolute;
  top: 0;
  left: 50%;
  display: grid;
  gap: 12px;
  width: 420px;
  margin-left: -210px;
  padding: 16px 18px;
  border-radius: 0 0 14px 14px;
  background: var(--arx-command);
  box-shadow: 0 0 0 .5px var(--arx-hairline-strong), 0 16px 40px rgb(0 0 0 / .25);
  animation: sheet .3s cubic-bezier(.2, .9, .3, 1);
}

.panel__list {
  display: grid;
  padding: 4px;
  border-radius: 8px;
  box-shadow: inset 0 0 0 1px var(--arx-hairline-strong);
}

.panel__list > span {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 26px;
  padding: 0 8px;
  border-radius: 5px;
}

.panel__list > span.is-on {
  background: #0a63e0;
  color: #fff;
}

.panel__list i {
  display: grid;
  flex: none;
  place-items: center;
  width: 16px;
  color: #3d8bf2;
}

.panel__list span.is-on i {
  color: #fff;
}

.panel footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.panel footer span {
  padding: 4px 14px;
  border-radius: 7px;
  box-shadow: 0 0 0 .5px var(--arx-hairline-strong);
}

.panel footer .is-primary {
  background: #0a63e0;
  color: #fff;
}

.touchid {
  display: grid;
  justify-items: center;
  gap: 8px;
  width: 300px;
  padding: 22px 20px 16px;
  border-radius: 16px;
  background: rgb(246 246 248 / .97);
  box-shadow: 0 0 0 .5px rgb(0 0 0 / .2), 0 24px 60px rgb(0 0 0 / .3);
  color: #1d1d1f;
  text-align: center;
  animation: pop .25s cubic-bezier(.2, .9, .3, 1.15);
}

.touchid__print {
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: #fff0f2;
  color: #ff3b5c;
  font-size: 30px;
}

.touchid p {
  margin: 0;
  font-size: 13px;
}

.touchid small {
  color: #6e6e73;
}

.touchid footer {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  width: 100%;
  margin-top: 6px;
}

.touchid footer span {
  padding: 5px;
  border-radius: 7px;
  background: #e5e5ea;
}

.pip {
  position: absolute;
  overflow: hidden;
  border-radius: 12px;
  background: #111;
  box-shadow: 0 18px 50px rgb(0 0 0 / .4);
  color: #fff;
  transition: left .5s cubic-bezier(.3, .7, .2, 1), top .5s cubic-bezier(.3, .7, .2, 1), width .3s, height .3s;
  animation: pop .35s cubic-bezier(.2, .9, .3, 1.1);
}

.pip__video {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  background: radial-gradient(circle at 30% 30%, #f05138, #7a1f12 70%);
}

.pip__video :deep(svg) {
  width: 30%;
  height: 30%;
  opacity: .9;
}

/* The controls over a light dim that darkens towards the top and bottom edges */
.pip::after {
  position: absolute;
  inset: 0;
  background: linear-gradient(rgb(0 0 0 / .5), rgb(0 0 0 / .12) 30%, rgb(0 0 0 / .12) 60%, rgb(0 0 0 / .6));
  content: '';
}

.pip__close,
.pip__controls,
.pip__progress {
  position: absolute;
  z-index: 1;
}

.pip__close {
  top: 8px;
  left: 9px;
}

.pip__close {
  font-size: 11px;
}

.pip__controls {
  top: 50%;
  left: 50%;
  display: flex;
  align-items: center;
  gap: 18px;
  translate: -50% -50%;
}

.pip__controls {
  font-size: 15px;
}

.pip__controls .arx-symbol:nth-child(2) {
  font-size: 24px;
}

.pip__progress {
  right: 10px;
  bottom: 9px;
  left: 10px;
  height: 2px;
  border-radius: 1px;
  background: linear-gradient(90deg, #fff 30%, rgb(255 255 255 / .3) 30%);
}

.banner {
  position: absolute;
  top: 14px;
  left: 50%;
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 40px;
  padding: 0 9px 0 14px;
  translate: -50% 0;
  border-radius: 12px;
  background: var(--sys-modal);
  box-shadow: 0 0 0 .5px var(--sys-separator), 0 6px 32px rgb(0 0 0 / .2);
  color: var(--sys-label);
  font-size: 13px;
  white-space: nowrap;
  animation: pop .3s ease-out;
}

@keyframes pop {
  from { opacity: 0; transform: scale(.95); }
}

@keyframes sheet {
  from { transform: translateY(-100%); }
}

@keyframes fade {
  from { opacity: 0; }
}

@keyframes blink {
  50% { opacity: 0; }
}

.plain__line :deep(.iconify) { flex: none; font-size: 16px; }

</style>
