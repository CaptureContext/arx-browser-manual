<script setup lang="ts">
// A raised Arx control (ArxRaisedButtonStyle on an ArxGlassTile): a glass tile with a
// hairline, a lit top rim and a soft shadow, its radius 0.375 of its height. A header
// bar's are 36 high: a square for a symbol (14 medium), a capsule for a title. A `group`
// holds square `item`s 8 shorter than itself, as ArxIconActionGroup does.
withDefaults(defineProps<{
  shape?: 'square' | 'capsule' | 'group' | 'item'
  height?: number
  symbol?: string
  weight?: 'regular' | 'medium' | 'semibold'
  symbolSize?: number
}>(), { shape: 'square', height: 36, weight: 'medium' })
</script>

<template>
  <span
    class="raised"
    :class="`is-${shape}`"
    :style="{
      '--h': `${shape === 'item' ? height - 8 : height}px`,
      '--r': `${(shape === 'item' ? height - 8 : height) * .375}px`,
      'fontSize': height < 28 ? '11px' : '13px',
    }"
  >
    <ArxSymbol v-if="symbol" :name="symbol" :weight="weight" :style="{ fontSize: `${symbolSize ?? (shape === 'square' ? 14 : 13)}px` }" />
    <slot />
  </span>
</template>

<style scoped>
.raised {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  gap: 6px;
  box-sizing: border-box;
  height: var(--h);
  border-radius: var(--r);
  background: linear-gradient(rgb(255 255 255 / .74), rgb(255 255 255 / .58));
  box-shadow: 0 0 0 .5px rgb(0 0 0 / .08), inset 0 1px 0 rgb(255 255 255 / .9), 0 2px 5px rgb(0 0 0 / .08);
  color: color-mix(in srgb, var(--arx-text) 85%, transparent);
  font-weight: 400;
  white-space: nowrap;
}

:root[data-theme="dark"] .raised {
  background: linear-gradient(rgb(255 255 255 / .11), rgb(255 255 255 / .075));
  box-shadow: 0 0 0 .5px rgb(255 255 255 / .06), inset 0 1px 0 rgb(255 255 255 / .1), 0 2px 5px rgb(0 0 0 / .3);
}

.raised.is-square {
  width: var(--h);
}

/* A capsule's side padding is the larger of 0.85 of the control's and 0.36 of its height. */
.raised.is-capsule {
  padding: 0 max(10.2px, calc(var(--h) * .36));
  border-radius: calc(var(--h) / 2);
}

.raised.is-group {
  gap: 0;
  padding: 0 4px;
}

.raised.is-item,
:root[data-theme="dark"] .raised.is-item {
  width: var(--h);
  background: none;
  box-shadow: none;
}
</style>
