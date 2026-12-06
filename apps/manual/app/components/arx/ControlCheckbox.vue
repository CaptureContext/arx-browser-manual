<script setup lang="ts">
// macOS's own checkbox (`.toggleStyle(.checkbox)`): a 16 pt rounded square, the accent
// with a white check when on.
defineProps<{ on?: boolean }>()
</script>

<template>
  <i class="checkbox" :class="{ 'is-on': on }">
    <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.3 8.4 7 11.1l4.8-6.3" /></svg>
  </i>
</template>

<style scoped>
.checkbox {
  display: block;
  flex: none;
  width: 16px;
  height: 16px;
  border-radius: 4.5px;
  background: rgb(0 0 0 / .1);
  transition: background .15s;
}

:root[data-theme="dark"] .checkbox {
  background: rgb(255 255 255 / .1);
}

.checkbox.is-on,
:root[data-theme="dark"] .checkbox.is-on {
  background: var(--arx-accent);
}

.checkbox svg {
  display: block;
  fill: none;
  stroke: #fff;
  stroke-width: 1.9;
  stroke-linecap: round;
  stroke-linejoin: round;
  opacity: 0;
  transition: opacity .12s;
}

.checkbox.is-on svg {
  opacity: 1;
}
</style>
