<script setup lang="ts">
import type { ArxUpdateAlert } from '~/utils/arxModel'

// The window an update opens in: Sparkle's own (SUUpdateAlert), which Arx doesn't restyle.
// A titled window with no title, 532 points wide, centered on the screen a little above
// the middle. From the top: Arx's icon at 64 with the headline and the question beside it,
// the release notes in a box (the feed's Markdown: 13-point text, headings 1.3 times that
// and bold, a bullet and a tab before each item), the checkbox for automatic installs, and
// the three buttons. Targets are `update-alert:<button>`.
defineProps<{ alert: ArxUpdateAlert }>()
</script>

<template>
  <section class="update" data-arx="update-alert">
    <span class="update__lights"><i /><i /><i /></span>
    <header class="update__title">
      <img src="/brand/arx-icon.png" alt="">
      <span>
        <b>A new version of Arx is available!</b>
        <small>Arx {{ alert.version }} is now available—you have {{ alert.installed }}. Would you like to download it now?</small>
      </span>
    </header>
    <div class="update__notes">
      <p>{{ alert.notes.lead }}</p>
      <template v-for="section in alert.notes.sections" :key="section.title">
        <h2>{{ section.title }}</h2>
        <p v-for="item in section.items" :key="item.name" class="update__item"><i>•</i><span><b>{{ item.name }}</b>: {{ item.text }}</span></p>
      </template>
    </div>
    <span class="update__check"><i />Automatically download and install updates in the future</span>
    <footer class="update__buttons">
      <span data-arx="update-alert:Skip This Version">Skip This Version</span>
      <em />
      <span data-arx="update-alert:Remind Me Later">Remind Me Later</span>
      <span class="is-default" data-arx="update-alert:Install Update">Install Update</span>
    </footer>
  </section>
</template>

<style scoped>
/* The system's colors for a window: its background, labels, the separator, the text
   background of the notes and a control's fill. */
.update {
  --label: rgb(0 0 0 / .85);
  --secondary: rgb(0 0 0 / .5);
  --separator: rgb(0 0 0 / .1);
  --text-background: #fff;
  --fill: rgb(0 0 0 / .06);
  --check: #fff;

  position: absolute;
  top: 131px;
  left: 374px;
  z-index: 5;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  width: 532px;
  padding-top: 28px;
  border-radius: 16px;
  background: rgb(236 236 236);
  box-shadow: 0 0 0 .5px rgb(0 0 0 / .22), 0 22px 60px rgb(0 0 0 / .32);
  color: var(--label);
  font-size: 13px;
  line-height: 16px;
  animation: update-in .2s ease-out;
}

:root[data-theme="dark"] .update {
  --label: rgb(255 255 255 / .85);
  --secondary: rgb(255 255 255 / .55);
  --separator: rgb(255 255 255 / .12);
  --text-background: rgb(30 30 30);
  --fill: rgb(255 255 255 / .1);
  --check: rgb(255 255 255 / .1);

  background: rgb(40 40 40);
  box-shadow: inset 0 0 0 .5px rgb(255 255 255 / .14), 0 0 0 .5px rgb(0 0 0 / .6), 0 22px 60px rgb(0 0 0 / .5);
}

.update__lights {
  position: absolute;
  top: 13px;
  left: 13px;
  display: flex;
  gap: 8px;
}

.update__lights i {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #ff5f57;
  box-shadow: inset 0 0 0 .5px rgb(0 0 0 / .12);
}

.update__lights i:nth-child(2) { background: #febc2e; }
.update__lights i:nth-child(3) { background: #28c840; }

/* The icon, 20 in from the side, and the two lines 8 beyond it, 8 apart, centered on it. */
.update__title {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 64px;
  padding: 0 20px;
}

.update__title img {
  flex: none;
  width: 64px;
  height: 64px;
}

.update__title span {
  display: grid;
  gap: 8px;
}

.update__title b {
  font-weight: 700;
}

.update__title small {
  font-size: 11px;
  line-height: 14px;
}

/* The release notes: a text view in a 6-point box, the text 9 in from its sides and 8 from
   its top. A paragraph has half its font size above and below, a heading 0.8 of its own. */
.update__notes {
  box-sizing: border-box;
  height: 216px;
  margin: 12px 20px 0;
  padding: 8px 9px;
  overflow: hidden;
  border: 1px solid var(--separator);
  border-radius: 6px;
  background: var(--text-background);
}

.update__notes p {
  margin: 6.5px 0;
}

.update__notes h2 {
  margin: 13.5px 0;
  font-size: 17px;
  font-weight: 700;
  line-height: 20px;
}

.update__notes .update__item {
  display: flex;
  margin: 0 0 4px;
}

.update__item i {
  flex: none;
  width: 28px;
  font-family: Menlo, ui-monospace, monospace;
  font-style: normal;
}

.update__item b {
  font-weight: 700;
}

.update__check {
  display: flex;
  align-items: center;
  gap: 5px;
  height: 14px;
  margin: 12px 20px 0;
  font-size: 11px;
  line-height: 14px;
}

.update__check i {
  box-sizing: border-box;
  width: 12px;
  height: 12px;
  border-radius: 3.5px;
  background: var(--check);
  box-shadow: inset 0 0 0 .5px rgb(0 0 0 / .2), 0 .5px 1px rgb(0 0 0 / .1);
}

:root[data-theme="dark"] .update__check i {
  box-shadow: inset 0 0 0 .5px rgb(255 255 255 / .2);
}

/* Skip on the leading side, the other two trailing and as wide as each other, 12 apart. */
.update__buttons {
  display: flex;
  gap: 12px;
  padding: 8px 20px 20px;
}

.update__buttons em {
  flex: 1;
}

.update__buttons span {
  display: grid;
  place-items: center;
  box-sizing: border-box;
  min-width: 132px;
  height: 28px;
  padding: 0 14px;
  border-radius: 14px;
  background: var(--fill);
  box-shadow: inset 0 0 0 .5px var(--separator);
  font-weight: 500;
}

.update__buttons .is-default {
  background: var(--arx-accent);
  box-shadow: none;
  color: #fff;
}

@keyframes update-in {
  from { opacity: 0; transform: scale(.97); }
}
</style>
