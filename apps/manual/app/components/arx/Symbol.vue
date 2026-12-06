<script setup lang="ts">
/*
  A symbol as Arx draws it, named as Arx's code names it: an SF Symbol's name
  (`Image(systemName: "sidebar.left")`), or one of Arx's own drawings as `arx.<name>`
  (FigmaSymbol's `arx.link`, `arx.siteMenu`, `arx.scope`, `arx.textViewfinder`, and
  `arx.face`, the face of a profile and of a chat).

  Its font size is the symbol's point size in Arx, so `font-size: 13px` with
  `weight="semibold"` is `.font(.system(size: 13, weight: .semibold))`: the drawing takes
  the room the real symbol takes at that size. Color is the text color.

  The drawings are look-alikes (see scripts/arx-symbols.mjs), listed in
  scripts/arx-symbols/symbols.json. A name that isn't listed draws nothing and warns.
*/
import { arxSymbols } from '~/utils/arxSymbols'
import type { ArxSymbol, ArxSymbolName } from '~/utils/arxSymbols'

const props = withDefaults(defineProps<{
  name: ArxSymbolName | (string & {})
  weight?: 'light' | 'regular' | 'medium' | 'semibold' | 'bold'
}>(), { weight: 'regular' })

const symbol = computed<ArxSymbol | undefined>(() => (arxSymbols as Record<string, ArxSymbol>)[props.name])
watchEffect(() => {
  if (!symbol.value) console.warn(`[arx preview] no symbol "${props.name}": add it to scripts/arx-symbols/symbols.json`)
})

// The icon set's drawings are regular weight. A heavier one is the same outline with a
// stroke as wide as the stems grow by, in em. Our own line drawings are in points at
// 16 pt and take the stem itself.
const growth = { light: 0, regular: 0, medium: .012, semibold: .025, bold: .04 }
const stems = { light: .055, regular: .069, medium: .081, semibold: .094, bold: .109 }
const stroke = computed(() => {
  if (!symbol.value || symbol.value.drawn) return 0
  const width = Number(symbol.value.box.split(' ')[2])
  return growth[props.weight] * width / symbol.value.w
})
const style = computed(() => symbol.value && {
  'width': `${symbol.value.w}em`,
  'height': `${symbol.value.h}em`,
  'strokeWidth': stroke.value || undefined,
  '--arx-stem': symbol.value.drawn ? stems[props.weight] * 16 : undefined,
})
</script>

<template>
  <svg
    v-if="symbol"
    class="arx-symbol"
    :class="{ 'is-drawn': symbol.drawn }"
    :viewBox="symbol.box"
    :style="style"
    aria-hidden="true"
    v-html="symbol.body"
  />
</template>

<style>
.arx-symbol {
  display: inline-block;
  flex: none;
  overflow: visible;
  fill: currentColor;
  stroke: currentColor;
  stroke-width: 0;
  stroke-linejoin: round;
}

/* Our own drawings carry their fills and strokes. */
.arx-symbol.is-drawn {
  fill: none;
  stroke: none;
}
</style>
