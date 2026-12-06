<script setup lang="ts">
// A system push button, as the approval and sign-in cards use: they set no button style of
// their own, so macOS draws them. `prominent` is the filled default button, `menu` the
// arrow of a button whose menu holds more answers.
defineProps<{ label: string, prominent?: boolean, menu?: boolean }>()
</script>

<template>
  <span class="push" :class="{ 'is-prominent': prominent }">
    {{ label }}<i v-if="menu"><ArxSymbol name="chevron.down" weight="semibold" /></i>
  </span>
</template>

<style scoped>
.push {
  display: inline-flex;
  flex: none;
  gap: 7px;
  align-items: center;
  height: 24px;
  padding: 0 12px;
  border-radius: 7px;
  background: rgb(0 0 0 / .08);
  color: rgb(0 0 0 / .85);
  font-size: 13px;
  white-space: nowrap;
}

:root[data-theme="dark"] .push {
  background: rgb(255 255 255 / .08);
  color: rgb(255 255 255 / .85);
}

.push.is-prominent,
:root[data-theme="dark"] .push.is-prominent {
  background: var(--arx-accent);
  color: #fff;
}

/* The menu's arrow, past a hairline. */
.push i {
  display: grid;
  place-items: center;
  align-self: stretch;
  margin-right: -5px;
  padding-left: 7px;
  box-shadow: inset .5px 0 0 color-mix(in srgb, currentColor 22%, transparent);
  font-size: 8px;
}
</style>
