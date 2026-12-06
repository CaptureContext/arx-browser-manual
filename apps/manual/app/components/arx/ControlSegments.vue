<script setup lang="ts">
// A segmented picker, macOS's own, as a SwiftUI `Picker` with the segmented style draws it in
// Settings: 24 high on the pop-up button's ground, its segments equally wide, the chosen one
// filled a step stronger.
defineProps<{ options: string[], on: number }>()
</script>

<template>
  <span class="segments">
    <span v-for="(option, index) in options" :key="option" :class="{ 'is-on': index === on }" :data-arx="`segment:${option}`">{{ option }}</span>
  </span>
</template>

<style scoped>
.segments {
  display: inline-grid;
  flex: none;
  grid-auto-columns: 1fr;
  grid-auto-flow: column;
  height: 24px;
  overflow: hidden;
  border-radius: 6.5px;
  background: rgb(0 0 0 / .076);
  font-size: 13px;
  white-space: nowrap;
}

.segments > span {
  display: grid;
  place-items: center;
  padding: 0 14px;
}

.segments > .is-on {
  border-radius: 6.5px;
  background: rgb(0 0 0 / .14);
}

:root[data-theme="dark"] .segments {
  background: rgb(255 255 255 / .09);
}

:root[data-theme="dark"] .segments > .is-on {
  background: rgb(255 255 255 / .16);
}
</style>
