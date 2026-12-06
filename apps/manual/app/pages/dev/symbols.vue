<script setup lang="ts">
// Review only, in development: every symbol the previews can draw, at one size.
//   /dev/symbols?theme=dark&size=32&weight=medium
import { arxSymbols } from '~/utils/arxSymbols'

definePageMeta({ layout: false })
if (!import.meta.dev) throw createError({ statusCode: 404, statusMessage: 'Not found' })

const route = useRoute()
const theme = computed(() => route.query.theme === 'light' ? 'light' : 'dark')
const size = computed(() => Number(route.query.size) || 32)
const weight = computed(() => (route.query.weight as 'regular' | undefined) ?? 'regular')
const only = computed(() => route.query.only === 'drawn')
const names = computed(() => Object.entries(arxSymbols).filter(([, symbol]) => !only.value || 'drawn' in symbol).map(([name]) => name))
</script>

<template>
  <div class="symbols" :class="`is-${theme}`">
    <div v-for="name in names" :key="name" class="symbols__cell">
      <span class="symbols__box" :style="{ fontSize: `${size}px` }"><ArxSymbol :name="name" :weight="weight" /></span>
      <code>{{ name }}</code>
    </div>
  </div>
</template>

<style scoped>
.symbols {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 4px;
  min-height: 100vh;
  padding: 16px;
  background: #fff;
  color: #000;
}

.symbols.is-dark {
  background: #1c1c1e;
  color: #fff;
}

.symbols__cell {
  display: grid;
  justify-items: center;
  gap: 6px;
  padding: 10px 2px;
}

.symbols__box {
  display: grid;
  place-items: center;
  height: 2em;
}

.symbols code {
  font-size: 9px;
  opacity: .6;
  text-align: center;
  overflow-wrap: anywhere;
}
</style>
