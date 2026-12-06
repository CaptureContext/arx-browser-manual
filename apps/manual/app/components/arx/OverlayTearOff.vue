<script setup lang="ts">
import type { ArxOverlay, ArxWorld } from '~/utils/arxModel'

// A tab dragged out of Arx's windows (TabTearOffGhost): a small window with the tab's
// title over a picture of its page, 26% of the window it came from, held 36 across and
// 12 down from its corner. It forms out of half its size around the pointer, folds back
// the same way over an Arx window, and, dropped, grows into the Little Arx window's frame.
const props = defineProps<{ world: ArxWorld, item: Extract<ArxOverlay, { kind: 'tearoff' }> }>()

const GRIP = { x: 36, y: 12 }
// The page as its window showed it: the picture fills the small window's width from the top.
const PAGE = { width: 986, height: 784 }

const frame = computed(() => {
  const { x, y, w, h, shown, frame } = props.item
  if (frame) return { left: frame[0] - x, top: frame[1] - y, width: frame[2], height: frame[3] }
  if (shown) return { left: -GRIP.x, top: -GRIP.y, width: w, height: h }
  return { left: -w / 4, top: -h / 4, width: w / 2, height: h / 2 }
})
const box = computed(() => Object.fromEntries(Object.entries(frame.value).map(([key, value]) => [key, `${value}px`])))
const tab = computed(() => props.world.tabs[props.item.tab]!)
</script>

<template>
  <div class="tearoff" :style="{ left: `${item.x}px`, top: `${item.y}px` }">
    <div class="tearoff__window" :class="{ 'is-shown': item.shown || item.frame, 'is-settling': item.frame }" :style="box">
      <span class="tearoff__title">{{ tab.title }}</span>
      <div class="tearoff__picture">
        <div class="tearoff__page" :style="{ width: `${PAGE.width}px`, height: `${PAGE.height}px`, transform: `scale(${(frame.width - 8) / PAGE.width})` }">
          <ArxPage :tab="tab" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.tearoff {
  --tear-material: rgb(246 246 246 / .8);
  --tear-edge: rgb(0 0 0 / .1);
  --tear-label: rgb(0 0 0 / .85);
  --tear-ground: #fff;

  position: absolute;
  width: 0;
  height: 0;
}

:root[data-theme="dark"] .tearoff {
  --tear-material: rgb(40 40 40 / .78);
  --tear-edge: rgb(255 255 255 / .1);
  --tear-label: rgb(255 255 255 / .85);
  --tear-ground: rgb(30 30 30);
}

/* The system's regular material with 10-point corners in a separator hairline, and a small
   window's shadow. Its frame and opacity move on WindowFrameSpring's springs: folding away
   (stiffness 700, no bounce), following (1,400, no bounce) and growing into the new window
   (260, damping 0.8, a little past it and back). */
.tearoff__window {
  --collapse: linear(0, .17, .436, .651, .795, .884, .936, .965, .982, .99, 1);
  --follow: linear(0, .173, .441, .656, .8, .888, .938, .967, .982, .991, 1);
  --settle: linear(0, .095, .291, .498, .676, .81, .903, .961, .993, 1.009, 1.015, 1.015, 1.012, 1.009, 1.006, 1.004, 1.002, 1.001, 1);

  position: absolute;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: 10px;
  background: var(--tear-material);
  box-shadow: inset 0 0 0 .5px var(--tear-edge), 0 0 0 .5px rgb(0 0 0 / .18), 0 12px 28px rgb(0 0 0 / .28);
  backdrop-filter: blur(30px) saturate(1.6);
  color: var(--tear-label);
  opacity: 0;
  transition: left .28s var(--collapse), top .28s var(--collapse), width .28s var(--collapse), height .28s var(--collapse), opacity .28s var(--collapse);
}

.tearoff__window.is-shown {
  opacity: 1;
  transition: left .2s var(--follow), top .2s var(--follow), width .2s var(--follow), height .2s var(--follow), opacity .2s var(--follow);
}

.tearoff__window.is-settling {
  transition: left .62s var(--settle), top .62s var(--settle), width .62s var(--settle), height .62s var(--settle);
}

/* The title strip: 24 points, the tab's title in 11-point semibold, 10 from the sides. */
.tearoff__title {
  flex: none;
  height: 24px;
  padding: 0 10px;
  overflow: hidden;
  font-size: 11px;
  font-weight: 600;
  line-height: 24px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* The page's picture, 4 points in from the sides and the bottom, with 6-point corners. */
.tearoff__picture {
  position: relative;
  flex: 1;
  min-height: 0;
  margin: 0 4px 4px;
  overflow: hidden;
  border-radius: 6px;
  background: var(--tear-ground);
}

.tearoff__page {
  position: absolute;
  top: 0;
  left: 0;
  transform-origin: 0 0;
  transition: transform .28s var(--collapse);
}

.is-shown .tearoff__page {
  transition: transform .2s var(--follow);
}

.is-settling .tearoff__page {
  transition: transform .62s var(--settle);
}
</style>
