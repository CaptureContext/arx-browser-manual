<script setup lang="ts">
// macOS's own radio button (`.pickerStyle(.radioGroup)`): a 16 pt circle, the accent with a
// white dot when chosen.
defineProps<{ on?: boolean }>()
</script>

<template>
  <i class="radio" :class="{ 'is-on': on }" />
</template>

<style scoped>
.radio {
  position: relative;
  display: block;
  flex: none;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: rgb(0 0 0 / .1);
  transition: background .15s;
}

:root[data-theme="dark"] .radio {
  background: rgb(255 255 255 / .1);
}

.radio.is-on,
:root[data-theme="dark"] .radio.is-on {
  background: var(--arx-accent);
}

.radio::after {
  position: absolute;
  inset: 5px;
  border-radius: 50%;
  background: #fff;
  content: "";
  opacity: 0;
  transition: opacity .12s;
}

.radio.is-on::after {
  opacity: 1;
}
</style>
