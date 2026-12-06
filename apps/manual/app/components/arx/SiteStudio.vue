<script setup lang="ts">
import type { ArxTab } from '~/utils/arxModel'

// A stand-in 3D model site that wants you signed in before it makes anything: a prompt,
// Sign in with Google, and a gallery to scroll. Quiet on purpose, like the other pages.
// Once the button is pressed, Google's account chooser opens over it.
defineProps<{ tab: ArxTab }>()

const models = [
  { name: 'Snail teapot', hue: 28 },
  { name: 'Low-poly fox', hue: 12 },
  { name: 'Brass telescope', hue: 44 },
  { name: 'Moss lantern', hue: 140 },
  { name: 'Paper crane', hue: 200 },
  { name: 'Clay robot', hue: 262 },
  { name: 'Glass chess set', hue: 180 },
  { name: 'Wooden sailboat', hue: 24 },
  { name: 'Tiny greenhouse', hue: 96 },
]
</script>

<template>
  <div v-if="tab.page.kind === 'studio'" class="studio">
    <header class="studio__bar"><i>T</i><b>Tripo</b><span>Explore</span><span>Pricing</span><span>Docs</span></header>
    <div class="studio__body" :style="{ transform: `translateY(${-(tab.page.scroll ?? 0)}px)` }">
      <h1>Turn a sentence into a 3D model</h1>
      <div class="studio__prompt"><span>A ceramic teapot shaped like a snail</span><em>Generate</em></div>
      <div class="studio__gate">
        <span>Sign in to generate and download models.</span>
        <b data-arx="studio:google"><Icon name="raycast:brand-google" />Sign in with Google</b>
      </div>
      <h2>Made this week</h2>
      <div class="studio__grid">
        <figure v-for="model in models" :key="model.name">
          <i :style="{ background: `linear-gradient(150deg, hsl(${model.hue} 70% 86%), hsl(${model.hue + 24} 55% 68%))` }"><u :style="{ background: `hsl(${model.hue + 10} 45% 46%)` }" /></i>
          <figcaption>{{ model.name }}</figcaption>
        </figure>
      </div>
    </div>
    <Transition name="chooser">
      <div v-if="tab.page.choosing" class="studio__dim">
        <div class="studio__chooser">
          <Icon name="raycast:brand-google" />
          <b>Choose an account</b>
          <small>to continue to Tripo</small>
          <p><i>M</i><span><b>Max Krouk</b><small>max@capturecontext.dev</small></span></p>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.studio {
  position: absolute;
  inset: 0;
  overflow: hidden;
  background: #fff;
  color: #1d1d1f;
  font-size: 14px;
  line-height: 1.5;
}

.studio :where(b, h1, h2) {
  color: inherit;
}

.studio__bar {
  position: relative;
  z-index: 1;
  display: flex;
  gap: 22px;
  align-items: center;
  height: 52px;
  padding: 0 28px;
  border-bottom: 1px solid #ececf0;
  background: #fff;
  color: #6b6b76;
  font-size: 13px;
}

.studio__bar i {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  margin-right: -14px;
  border-radius: 7px;
  background: #16161d;
  color: #f8d24a;
  font-size: 13px;
  font-style: normal;
  font-weight: 800;
}

.studio__bar b {
  margin-right: 10px;
  color: #16161d;
  font-size: 16px;
  font-weight: 700;
}

.studio__body {
  display: grid;
  gap: 18px;
  max-width: 760px;
  margin: 0 auto;
  padding: 44px 28px 60px;
  transition: transform .5s cubic-bezier(.3, .7, .2, 1);
}

.studio h1 {
  margin: 0;
  font-size: 30px;
  font-weight: 700;
  line-height: 1.15;
  letter-spacing: -.02em;
}

.studio h2 {
  margin: 14px 0 -6px;
  font-size: 17px;
  font-weight: 650;
}

.studio__prompt {
  display: flex;
  gap: 12px;
  align-items: center;
  padding: 8px 8px 8px 16px;
  border: 1px solid #dcdce3;
  border-radius: 14px;
  color: #6b6b76;
}

.studio__prompt span {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.studio__prompt em {
  padding: 7px 14px;
  border-radius: 9px;
  background: #ececf0;
  color: #a0a0aa;
  font-style: normal;
  font-weight: 600;
}

.studio__gate {
  display: flex;
  flex-wrap: wrap;
  gap: 10px 16px;
  align-items: center;
  justify-content: space-between;
  padding: 14px 16px;
  border-radius: 14px;
  background: #f6f6f9;
  color: #4a4a55;
}

.studio__gate b {
  display: inline-flex;
  gap: 8px;
  align-items: center;
  padding: 8px 14px;
  border: 1px solid #dadce0;
  border-radius: 20px;
  background: #fff;
  color: #3c4043;
  font-size: 13.5px;
  font-weight: 500;
  white-space: nowrap;
}

.studio__gate b :deep(svg) {
  color: #4285f4;
  font-size: 15px;
}

.studio__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  gap: 16px;
}

.studio figure {
  display: grid;
  gap: 6px;
  margin: 0;
}

.studio figure i {
  display: grid;
  place-items: center;
  aspect-ratio: 4 / 3;
  border-radius: 12px;
}

/* A model on its turntable: a tilted block. */
.studio figure u {
  width: 34%;
  aspect-ratio: 1;
  border-radius: 22%;
  box-shadow: 10px 12px 0 rgb(0 0 0 / .08);
  rotate: 18deg;
}

.studio figcaption {
  color: #4a4a55;
  font-size: 12.5px;
}

.studio__dim {
  position: absolute;
  z-index: 2;
  inset: 0;
  display: grid;
  place-items: center;
  background: rgb(0 0 0 / .32);
}

.studio__chooser {
  display: grid;
  gap: 4px;
  justify-items: center;
  width: 300px;
  padding: 26px 24px 18px;
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 18px 50px rgb(0 0 0 / .28);
}

.studio__chooser > :deep(svg) {
  margin-bottom: 6px;
  color: #4285f4;
  font-size: 26px;
}

.studio__chooser > b {
  font-size: 19px;
  font-weight: 500;
}

.studio__chooser small {
  color: #5f6368;
  font-size: 13px;
}

.studio__chooser p {
  display: flex;
  gap: 12px;
  align-items: center;
  justify-self: stretch;
  margin: 16px 0 0;
  padding: 12px 4px;
  border-top: 1px solid #e8eaed;
}

.studio__chooser p i {
  display: grid;
  flex: none;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: #7b61ff;
  color: #fff;
  font-size: 14px;
  font-style: normal;
  font-weight: 600;
}

.studio__chooser p span {
  display: grid;
}

.studio__chooser p b {
  font-size: 13.5px;
  font-weight: 500;
}

.chooser-enter-active,
.chooser-leave-active {
  transition: opacity .25s ease-out;
}

.chooser-enter-from,
.chooser-leave-to {
  opacity: 0;
}
</style>
