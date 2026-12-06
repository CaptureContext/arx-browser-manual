<script setup lang="ts">
import type { ArxOverlay, ArxWorld } from '~/utils/arxModel'

// Another Arx window of the same browser, for scenes with two side by side: it draws the
// same spaces, tabs and assistants as the world it's in, on its own tab and space. What
// every window shows is the same in each (an approval card, the Agents pill, a tab's
// badge); a page's own pill shows only in the window on that page. Targets inside it are
// the window's own, so a scene reaches the second window's by its offset from the first.
const props = defineProps<{ world: ArxWorld, item: Extract<ArxOverlay, { kind: 'window' }> }>()

const scale = computed(() => props.item.scale ?? 1)
const inner = computed<ArxWorld>(() => {
  const selected = props.item.selected ?? props.world.selected
  const agent = props.world.agent
  return {
    ...props.world,
    windowHidden: false,
    overlays: [],
    selected,
    space: props.item.space ?? props.world.space,
    agent: agent?.presence?.tab && agent.presence.tab !== selected ? { ...agent, presence: null } : agent,
  }
})
</script>

<template>
  <div
    class="other-window"
    :class="{ 'is-inactive': item.inactive }"
    :style="{ left: `${item.x}px`, top: `${item.y}px`, width: `${item.w * scale}px`, height: `${item.h * scale}px` }"
    :data-arx="`window:${item.id}`"
  >
    <ArxWindow :world="inner" :style="{ width: `${item.w}px`, height: `${item.h}px`, transform: `scale(${scale})`, transformOrigin: '0 0' }" />
  </div>
</template>

<style scoped>
.other-window {
  position: absolute;
}

/* A window that isn't the key one: macOS grays its buttons and lightens its shadow. */
.other-window.is-inactive :deep(.lights i) {
  background: color-mix(in srgb, var(--arx-text) 18%, transparent);
  box-shadow: none;
}

.other-window.is-inactive > :deep(.window) {
  box-shadow: 0 0 0 .5px rgb(0 0 0 / .25), 0 12px 40px rgb(0 0 0 / .2);
}
</style>
