<script setup lang="ts">
import type { ArxOverlay } from '~/utils/arxModel'

// The first launch (OnboardingWelcomePage, OnboardingImportSummaryPage) and the import
// sheet Customize… opens. A page has the wordmark, a headline and a line under it, its
// content, and a footer with Back, the pager and the page's buttons; opened later with a
// title of its own, it has no wordmark or pager. Targets are
// `onboarding:import` (Get Started), `onboarding:<browser>`, `onboarding:continue`
// (Customize…) and `onboarding:import-now` (the sheet's Continue).
const props = defineProps<{ item: Extract<ArxOverlay, { kind: 'onboarding' }> }>()

// Other browsers' icons stand in as lettered tiles.
const browsers = [
  { id: 'Arc', icon: 'A', color: '#fb4f4f', status: 'Used most recently' },
  { id: 'Chrome', icon: 'C', color: '#4285f4', status: 'Your default browser' },
  { id: 'Safari', icon: 'S', color: '#1e90ff', status: 'On this Mac' },
  { id: 'Firefox', icon: 'F', color: '#ff7139', status: 'On this Mac' },
]
const source = computed(() => props.item.selected ?? 'Arc')
const found = [
  { symbol: 'star', label: '14 favorites' },
  { symbol: 'pin', label: '48 bookmarks and pinned tabs (folders: 9)' },
  { symbol: 'square.on.square', label: '18 open tabs' },
  { symbol: 'clock.arrow.circlepath', label: '2870 history entries' },
]
const kinds = [
  { label: 'Favorites', on: true },
  { label: 'Bookmarks', on: true },
  { label: 'Open Tabs', on: true },
  { label: 'Extensions', on: false },
  { label: 'Passwords and sign-ins', detail: 'Each profile\'s passwords go where its tabs go.', on: true },
]
</script>

<template>
  <section class="onboarding">
    <!-- Welcome -->
    <div v-if="item.step === 'welcome'" class="onboarding__welcome">
      <img src="/brand/arx-icon.png" alt="">
      <b class="onboarding__wordmark">arx</b>
      <p>A browser that keeps your spaces in order and your agent close.</p>
      <ArxControlButton kind="primary" size="large" hint="↩" data-arx="onboarding:import">Get Started</ArxControlButton>
    </div>

    <!-- Make it yours -->
    <template v-else>
      <div class="onboarding__page">
        <span v-if="!item.title" class="onboarding__brand"><img src="/brand/arx-icon.png" alt=""><b class="onboarding__wordmark">arx</b></span>
        <h2>{{ item.title ?? 'Make it yours.' }}</h2>
        <p>Bring tabs, bookmarks and history from the browser you use now. It all stays on this Mac.</p>
        <div class="onboarding__browsers">
          <span v-for="browser in browsers" :key="browser.id" :class="{ 'is-on': item.selected === browser.id }" :data-arx="`onboarding:${browser.id}`">
            <i><em :style="{ background: browser.color }">{{ browser.icon }}</em></i>
            <b>{{ browser.id }}</b>
            <small>{{ browser.status }}</small>
          </span>
        </div>
        <div v-if="item.step === 'done'" class="onboarding__card">
          <div class="onboarding__row">
            <i class="is-done"><ArxSymbol name="checkmark.circle.fill" /></i>
            <span><span>Everything you chose came over from {{ source }}.</span><small>Items brought over: 2950</small></span>
          </div>
        </div>
        <div v-else-if="item.selected" class="onboarding__card">
          <div v-for="row in found" :key="row.label" class="onboarding__row">
            <i><ArxSymbol :name="row.symbol" /></i>
            <span><span>{{ row.label }}</span></span>
            <ArxControlSwitch on />
          </div>
          <div class="onboarding__row">
            <i><ArxSymbol name="key" /></i>
            <span><span>Passwords and sign-ins</span><small>macOS asks first.</small></span>
            <ArxControlRaised shape="capsule" :height="28">Set Up…</ArxControlRaised>
          </div>
        </div>
        <small v-if="item.step !== 'done' && item.selected" class="onboarding__note">
          Arx only reads {{ source }}. Nothing there changes. · <a data-arx="onboarding:continue">Customize…</a>
        </small>
      </div>
      <footer class="onboarding__footer">
        <ArxControlRaised v-if="!item.title" symbol="chevron.left" />
        <span v-if="!item.title" class="onboarding__pager"><i v-for="at in 12" :key="at" :class="{ 'is-on': at === 2 }" /></span>
        <span class="onboarding__actions">
          <ArxControlButton v-if="item.step === 'done'" kind="primary" size="large" hint="↩">Continue</ArxControlButton>
          <template v-else>
            <ArxControlButton kind="plain" size="large">Start Fresh</ArxControlButton>
            <ArxControlButton kind="primary" size="large" hint="↩" :disabled="!item.selected">Bring from {{ source }}</ArxControlButton>
          </template>
        </span>
      </footer>
    </template>

    <!-- Import Browser Data, the sheet Customize… opens -->
    <div v-if="item.step === 'review'" class="onboarding__dim">
      <div class="onboarding__sheet">
        <ArxControlHeaderBar title="Import Browser Data" :subtitle="source" close>
          <ArxControlRaised shape="capsule">Choose a File…</ArxControlRaised>
        </ArxControlHeaderBar>
        <div class="onboarding__content">
          <div class="onboarding__group">
            <div><span>Source</span><ArxControlPopup size="regular">{{ source }}</ArxControlPopup></div>
          </div>
          <small>Arx only reads the other browser. Nothing there changes.</small>
          <b>Data to Import</b>
          <div class="onboarding__group">
            <div v-for="kind in kinds" :key="kind.label">
              <span><span>{{ kind.label }}</span><small v-if="kind.detail">{{ kind.detail }}</small></span>
              <ArxControlSwitch :on="kind.on" />
            </div>
          </div>
          <ArxControlButton kind="primary" size="large" hint="↩" data-arx="onboarding:import-now">Continue</ArxControlButton>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
/* The guide's window: 760 by 540 on the modal background, a page 36 from the top and 40
   from the sides (OnboardingPageMetrics). */
.onboarding {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 760px;
  height: 540px;
  color: var(--sys-label);
  font-size: 13px;
  line-height: 16px;
}

.onboarding p {
  margin: 0;
  color: var(--sys-secondary);
}

.onboarding__wordmark {
  font-family: ui-rounded, "SF Pro Rounded", -apple-system, BlinkMacSystemFont, sans-serif;
  font-weight: 700;
  letter-spacing: .01em;
}

.onboarding__welcome {
  display: grid;
  flex: 1;
  place-content: center;
  justify-items: center;
  padding: 32px;
  text-align: center;
}

.onboarding__welcome img {
  width: 96px;
  height: 96px;
  margin-bottom: 28px;
}

.onboarding__welcome .onboarding__wordmark {
  font-size: 64px;
  line-height: 76px;
}

.onboarding__welcome p {
  max-width: 360px;
  margin-top: 8px;
  font-size: 15px;
  line-height: 20px;
}

.onboarding__welcome .button {
  margin-top: 32px;
}

.onboarding__page {
  display: grid;
  flex: 1;
  align-content: start;
  justify-items: center;
  min-height: 0;
  padding: 36px 40px 0;
  text-align: center;
}

.onboarding__brand {
  display: flex;
  align-items: center;
  gap: 6px;
  padding-bottom: 20px;
  font-size: 18px;
  line-height: 22px;
}

.onboarding__brand img {
  width: 22px;
  height: 22px;
}

.onboarding h2 {
  margin: 0;
  color: inherit;
  font-size: 22px;
  font-weight: 600;
  line-height: 26px;
}

.onboarding__page > p {
  margin-top: 6px;
}

/* A browser: its icon 40 in a 48 tile, the name and how Arx found it, 100 wide. */
.onboarding__browsers {
  display: flex;
  padding-top: 24px;
}

.onboarding__browsers > span {
  display: grid;
  justify-items: center;
  gap: 4px;
  width: 100px;
}

.onboarding__browsers i {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  border-radius: 12px;
  transition: box-shadow .15s, background .15s;
}

.onboarding__browsers em {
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

.onboarding__browsers .is-on i {
  background: var(--sys-fill);
  box-shadow: inset 0 0 0 2px var(--arx-accent);
}

.onboarding__browsers b {
  font-size: 12px;
  font-weight: 400;
  line-height: 15px;
}

.onboarding__browsers b,
.onboarding__browsers small {
  overflow: hidden;
  max-width: 100%;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.onboarding__browsers .is-on b {
  font-weight: 600;
}

.onboarding__browsers small {
  color: var(--sys-secondary);
  font-size: 10px;
  line-height: 13px;
}

/* What it found, on a card: a symbol in an 18-point column, the count, and its switch. */
.onboarding__card {
  width: 418px;
  margin-top: 16px;
  padding: 0 13px;
  box-sizing: border-box;
  border-radius: 12px;
  background: var(--sys-modal);
  box-shadow: 0 0 0 .5px var(--sys-separator), 0 4px 20px rgb(0 0 0 / .08);
  text-align: left;
  animation: onboarding-in .25s ease-out;
}

.onboarding__row {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 40px;
  padding: 8px 0;
  box-sizing: border-box;
}

.onboarding__row + .onboarding__row {
  box-shadow: inset 0 .5px 0 var(--sys-separator);
}

.onboarding__row i {
  display: grid;
  flex: none;
  place-items: center;
  width: 18px;
  color: var(--sys-secondary);
}

.onboarding__row i.is-done {
  color: #34c759;
}

.onboarding__row > span:not(.switch):not(.raised) {
  display: grid;
  flex: 1;
  gap: 2px;
  min-width: 0;
}

.onboarding small {
  color: var(--sys-secondary);
  font-size: 10px;
  line-height: 13px;
}

.onboarding__note {
  margin-top: 10px;
  font-size: 11px;
}

.onboarding__note a {
  color: var(--arx-accent);
}

/* Back and the pager at the leading end, the buttons at the trailing one. */
.onboarding__footer {
  display: flex;
  flex: none;
  align-items: center;
  gap: 12px;
  padding: 16px 20px;
}

.onboarding__pager {
  display: flex;
  gap: 4px;
}

.onboarding__pager i {
  width: 8px;
  height: 4px;
  border-radius: 2px;
  background: var(--sys-tertiary);
  opacity: .5;
}

.onboarding__pager i.is-on {
  width: 18px;
  background: var(--sys-label);
  opacity: 1;
}

.onboarding__actions {
  display: flex;
  gap: 8px;
  margin-left: auto;
}

.onboarding__dim {
  position: absolute;
  inset: -130px -260px;
  display: grid;
  place-items: center;
  background: rgb(0 0 0 / .2);
  animation: onboarding-fade .2s;
}

.onboarding__sheet {
  width: 520px;
  border-radius: 16px;
  background: var(--sys-modal);
  box-shadow: 0 0 0 .5px var(--sys-separator), 0 24px 60px rgb(0 0 0 / .3);
  animation: onboarding-in .26s cubic-bezier(.2, .9, .3, 1.15);
}

.onboarding__content {
  display: grid;
  gap: 10px;
  padding: 4px 24px 24px;
}

.onboarding__content > b {
  margin-top: 8px;
  font-weight: 600;
}

.onboarding__content > .button {
  justify-self: end;
  margin-top: 10px;
}

.onboarding__group {
  border-radius: 10px;
  background: var(--sys-fill);
}

.onboarding__group > div {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  min-height: 40px;
  padding: 6px 12px;
  box-sizing: border-box;
}

.onboarding__group > div + div {
  box-shadow: inset 0 .5px 0 var(--sys-separator);
}

.onboarding__group > div > span:first-child {
  display: grid;
}

@keyframes onboarding-in {
  from { opacity: 0; transform: scale(.96); }
}

@keyframes onboarding-fade {
  from { opacity: 0; }
}
</style>
