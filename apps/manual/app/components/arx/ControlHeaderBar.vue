<script setup lang="ts">
// ArxHeaderBar, the bar on top of every sheet and Settings pane: Back if any, a 30 pt
// icon tile, the title (15 bold) over its subtitle (11, secondary), the trailing controls
// 6 apart, and Close last. Its controls are raised tiles 36 high; the bar is 56 high on a
// sheet and 52 on a pane, with 14 at each side and 10 between its parts.
import type { ArxIcon } from '~/utils/arxModel'

withDefaults(defineProps<{
  title: string
  subtitle?: string
  height?: number
  back?: boolean
  close?: boolean
  tint?: 'blue' | 'gray' | 'indigo' | 'cyan' | 'purple' | 'teal' | 'pink' | 'mint' | 'orange' | 'accent'
  symbol?: string
  mark?: boolean
  icon?: ArxIcon
  closeTarget?: string
  backTarget?: string
}>(), { height: 56 })
</script>

<template>
  <header class="bar" :style="{ height: `${height}px` }">
    <ArxControlRaised v-if="back" symbol="chevron.left" :data-arx="backTarget" />
    <ArxControlGlyphTile v-if="tint" :tint="tint" :symbol="symbol" :mark="mark" :size="30" />
    <ArxFavicon v-else-if="icon" :icon="icon" :size="30" />
    <span class="bar__titles"><b>{{ title }}</b><small v-if="subtitle">{{ subtitle }}</small></span>
    <span v-if="$slots.default" class="bar__controls"><slot /></span>
    <ArxControlRaised v-if="close" symbol="xmark" :data-arx="closeTarget" />
  </header>
</template>

<style scoped>
.bar {
  display: flex;
  flex: none;
  align-items: center;
  gap: 10px;
  box-sizing: border-box;
  padding: 0 14px;
}

.bar__titles {
  display: grid;
  flex: 1;
  gap: 1px;
  min-width: 0;
}

.bar__titles b {
  overflow: hidden;
  font-size: 15px;
  font-weight: 700;
  line-height: 19px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.bar__titles small {
  overflow: hidden;
  color: var(--arx-secondary);
  font-size: 11px;
  line-height: 14px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.bar__controls {
  display: flex;
  flex: none;
  align-items: center;
  gap: 6px;
}
</style>
