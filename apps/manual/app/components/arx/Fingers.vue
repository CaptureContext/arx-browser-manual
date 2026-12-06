<script setup lang="ts">
// Two fingertips on the trackpad that a scene moves itself (`pointer.fingers`), for gestures the
// window follows frame by frame: a swipe that slows and turns back, a pinch that opens and
// closes. They look as a swipe's do (ArxEffects): side by side across the way they slide, or
// on a diagonal that widens and narrows while they pinch.
const props = defineProps<{
  /** The pointer, on the stage. */
  x: number
  y: number
  fingers: { dx: number, dy: number, spread?: number }
  /** Stage pixels per window point. */
  unit: number
}>()

// At rest the tips are 28 points apart, as a swipe's are. A pinch moves each one along the
// diagonal by more than the fingers' own change, so a tenth of a scale can be seen.
const REST = 14
const tips = computed(() => {
  const { dx, dy, spread } = props.fingers
  const slide = `translate(${dx * props.unit}px, ${dy * props.unit}px)`
  if (spread !== undefined) {
    const reach = 30 * spread * spread * Math.SQRT1_2
    return [`${slide} translate(${-reach}px, ${reach}px)`, `${slide} translate(${reach}px, ${-reach}px)`]
  }
  return Math.abs(dy) > Math.abs(dx)
    ? [`${slide} translate(${-REST}px, 0)`, `${slide} translate(${REST}px, 0)`]
    : [`${slide} translate(0, ${-REST}px)`, `${slide} translate(0, ${REST}px)`]
})
</script>

<template>
  <span class="fingers" :style="{ left: `${x}px`, top: `${y}px` }">
    <i v-for="(tip, index) in tips" :key="index" :style="{ transform: tip }" />
  </span>
</template>

<style scoped>
.fingers {
  position: absolute;
  z-index: 2;
  scale: var(--fx, 1);
  pointer-events: none;
  animation: fingers-in .16s ease-out;
}

.fingers i {
  position: absolute;
  left: -9px;
  top: -9px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: rgb(255 255 255 / .92);
  box-shadow: 0 0 0 1.5px rgb(10 132 255 / .9), 0 2px 8px rgb(0 0 0 / .25);
}

@keyframes fingers-in {
  from { opacity: 0; }
}
</style>
