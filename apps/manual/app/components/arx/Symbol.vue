<script setup lang="ts">
/*
  A symbol as Arx draws it, named as Arx's code names it: an SF Symbol's name
  (`Image(systemName: "sidebar.left")`), or one of Arx's own drawings as `arx.<name>`
  (FigmaSymbol's `arx.link`, `arx.siteMenu`, `arx.scope`, `arx.textViewfinder`, and
  `arx.face`, the face of a profile and of a chat).

  Its font size is the symbol's point size in Arx, so `font-size: 13px` with
  `weight="semibold"` is `.font(.system(size: 13, weight: .semibold))`: the drawing takes
  the room the real symbol takes at that size. Color is the text color.

  The outlines are the system's own, read from macOS by scripts/arx-symbols.swift for the
  names in scripts/arx-symbols/symbols.json. A name that isn't listed draws nothing and
  warns.
*/
import { arxSymbols } from '~/utils/arxSymbols'

const props = withDefaults(defineProps<{
  name: string
  weight?: 'light' | 'regular' | 'medium' | 'semibold' | 'bold'
}>(), { weight: 'regular' })

const shape = computed(() => {
  const symbol = arxSymbols[props.name]
  // Arx draws nothing lighter than regular; its own drawings have one weight.
  return symbol && (symbol[props.weight === 'light' ? 'regular' : props.weight] ?? symbol.regular)
})
watchEffect(() => {
  if (!shape.value) console.warn(`[arx preview] no symbol "${props.name}": add it to scripts/arx-symbols/symbols.json`)
})
</script>

<template>
  <svg
    v-if="shape"
    class="arx-symbol"
    :viewBox="shape.box"
    :style="{ width: `${shape.w}em`, height: `${shape.h}em` }"
    aria-hidden="true"
  >
    <path v-if="shape.d" :d="shape.d" />
    <g v-else v-html="shape.body" />
  </svg>
</template>

<style>
.arx-symbol {
  display: inline-block;
  flex: none;
  overflow: visible;
  fill: currentColor;
}
</style>
