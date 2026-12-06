<script setup lang="ts">
import type { ArxOverlay } from '~/utils/arxModel'

// Little Arx's bar before it shows a page (LittleArxPanel, command only): the command bar
// in a borderless window of its own, over whatever app is in front, so its glass blurs the
// desktop behind it. The window is the bar and 8 points around it.
defineProps<{ item: Extract<ArxOverlay, { kind: 'launcher' }> }>()
</script>

<template>
  <div class="launcher" :style="{ left: `${item.x}px`, top: `${item.y}px` }" data-arx="launcher">
    <ArxCommandBar :bar="item.bar" :profile="item.profile" launcher />
  </div>
</template>

<style scoped>
/* Its own layer, so the bar's shadow lies over the app behind it. */
.launcher {
  position: absolute;
  isolation: isolate;
}
</style>
