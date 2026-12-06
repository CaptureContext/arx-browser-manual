<script setup lang="ts">
// ArxGlyphTile: a white glyph, or the Arx mark, on a system color's gradient. The tile is
// an ArxControlShape (radius 0.28 of its side), the glyph 0.55 of the side and semibold,
// the mark 0.62 of it wide. Settings' sidebar draws it at 20, a header bar at 30.
withDefaults(defineProps<{
  tint: 'blue' | 'gray' | 'indigo' | 'cyan' | 'purple' | 'teal' | 'pink' | 'mint' | 'orange' | 'accent'
  symbol?: string
  mark?: boolean
  size?: number
}>(), { size: 20 })
</script>

<template>
  <i
    class="tile"
    :class="`is-${tint}`"
    :style="{ width: `${size}px`, height: `${size}px`, borderRadius: `${size * .28}px`, fontSize: `${size * .55}px` }"
  >
    <ArxControlArxMark v-if="mark" :style="{ width: `${size * .62}px` }" />
    <ArxSymbol v-else-if="symbol" :name="symbol" weight="semibold" />
  </i>
</template>

<style scoped>
.tile {
  display: grid;
  flex: none;
  place-items: center;
  background: linear-gradient(var(--from), var(--to));
  color: #fff;
  font-style: normal;
}

/* `Color.<name>.gradient` of the system colors, as macOS draws them in light. */
.is-blue { --from: rgb(82 162 248); --to: rgb(57 131 246); }
.is-gray { --from: rgb(173 173 177); --to: rgb(139 139 144); }
.is-indigo { --from: rgb(130 121 246); --to: rgb(93 83 236); }
.is-cyan { --from: rgb(107 211 243); --to: rgb(85 188 226); }
.is-purple { --from: rgb(212 97 241); --to: rgb(186 64 215); }
.is-teal { --from: rgb(108 213 225); --to: rgb(86 191 204); }
.is-pink { --from: rgb(237 97 124); --to: rgb(234 67 88); }
.is-mint { --from: rgb(110 217 202); --to: rgb(89 196 178); }
.is-orange { --from: rgb(243 173 99); --to: rgb(239 145 65); }
.is-accent { --from: var(--arx-accent); --to: var(--arx-accent); }

/* And in dark. */
:root[data-theme="dark"] .is-blue { --from: rgb(85 169 248); --to: rgb(62 141 247); }
:root[data-theme="dark"] .is-gray { --from: rgb(179 179 183); --to: rgb(151 151 155); }
:root[data-theme="dark"] .is-indigo { --from: rgb(148 157 248); --to: rgb(110 122 246); }
:root[data-theme="dark"] .is-cyan { --from: rgb(133 223 251); --to: rgb(108 207 249); }
:root[data-theme="dark"] .is-purple { --from: rgb(225 99 246); --to: rgb(200 70 234); }
:root[data-theme="dark"] .is-teal { --from: rgb(111 224 236); --to: rgb(94 205 220); }
:root[data-theme="dark"] .is-pink { --from: rgb(238 104 132); --to: rgb(234 73 97); }
:root[data-theme="dark"] .is-mint { --from: rgb(114 230 213); --to: rgb(97 213 194); }
:root[data-theme="dark"] .is-orange { --from: rgb(243 176 105); --to: rgb(240 150 71); }
</style>
