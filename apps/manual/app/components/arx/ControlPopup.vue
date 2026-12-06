<script setup lang="ts">
// A pop-up button. `native` is macOS's own, as a SwiftUI `Picker` draws it in Settings: 24
// high, its two chevrons at the trailing end; it is as wide as its widest option, so a
// short choice can be given the room (`width`). Otherwise it is ArxDropdown: a flat
// secondary Arx button, an optional symbol, the title, and `chevron.up.chevron.down`
// at 9 bold in the secondary color.
withDefaults(defineProps<{
  native?: boolean
  size?: 'small' | 'regular'
  symbol?: string
  width?: number
  disabled?: boolean
}>(), { size: 'regular' })
</script>

<template>
  <span
    class="popup"
    :class="[native ? 'is-native' : `is-${size}`, { 'is-off': disabled }]"
    :style="width ? { width: `${width}px` } : undefined"
  >
    <ArxSymbol v-if="symbol && !native" :name="symbol" weight="medium" class="popup__symbol" />
    <span class="popup__title"><slot /></span>
    <svg v-if="native" class="popup__arrows" viewBox="0 0 8 12" aria-hidden="true"><path d="M1.2 4.3 4 1.6l2.8 2.7M1.2 7.7 4 10.4l2.8-2.7" /></svg>
    <ArxSymbol v-else name="chevron.up.chevron.down" weight="bold" class="popup__chevron" />
  </span>
</template>

<style scoped>
.popup {
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 6px;
  box-sizing: border-box;
  height: 28px;
  padding: 0 12px;
  border-radius: 7.84px;
  background: color-mix(in srgb, var(--arx-text) 6.5%, transparent);
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
}

.popup.is-small {
  gap: 6px;
  height: 22px;
  padding: 0 8px;
  border-radius: 6.16px;
  font-size: 11px;
}

.popup__title {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

.popup__chevron {
  color: var(--arx-secondary);
  font-size: 9px;
}

.popup__symbol {
  font-size: 12px;
}

.is-small .popup__symbol {
  font-size: 10px;
}

.popup.is-native {
  position: relative;
  gap: 0;
  height: 24px;
  padding: 0 29px 0 12px;
  border-radius: 6.5px;
  background: rgb(0 0 0 / .076);
  font-weight: 400;
}

:root[data-theme="dark"] .popup.is-native {
  background: rgb(255 255 255 / .09);
}

.popup__arrows {
  position: absolute;
  top: 50%;
  right: 10px;
  width: 8px;
  height: 12px;
  margin-top: -6px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.popup.is-off {
  opacity: .45;
}
</style>
