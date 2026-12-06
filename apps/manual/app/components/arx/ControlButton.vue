<script setup lang="ts">
// A flat Arx button (ArxButtonStyle): the label at the size's font, medium, on a fill in an
// ArxControlShape (radius 0.28 of the height), no stroke and no shadow. Small, regular and
// large are 22, 28 and 34 high with 8, 12 and 16 of padding. Primary is the accent with
// white text (red when its role is destructive); secondary is the text color at 6.5%;
// destructive is that fill with red text; plain has no fill and secondary text. A key
// hint is a small chip after the title: "↩", or "ESC". `native` is macOS's own push button, which
// Settings' sheets keep: 24 high, regular weight.
withDefaults(defineProps<{
  kind?: 'primary' | 'secondary' | 'destructive' | 'plain' | 'native'
  size?: 'small' | 'regular' | 'large'
  role?: 'destructive'
  symbol?: string
  hint?: string
  disabled?: boolean
}>(), { kind: 'secondary', size: 'regular' })
</script>

<template>
  <span class="button" :class="[`is-${kind}`, `is-${size}`, { 'is-off': disabled, 'is-red': role === 'destructive' }]">
    <ArxSymbol v-if="symbol" :name="symbol" weight="semibold" class="button__symbol" />
    <span v-if="$slots.default" class="button__title"><slot /></span>
    <kbd v-if="hint">{{ hint }}</kbd>
  </span>
</template>

<style scoped>
.button {
  display: inline-flex;
  flex: none;
  align-items: center;
  justify-content: center;
  gap: 8px;
  box-sizing: border-box;
  min-width: 28px;
  height: 28px;
  padding: 0 12px;
  border-radius: 7.84px;
  background: color-mix(in srgb, var(--arx-text) 6.5%, transparent);
  color: var(--arx-text);
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  transition: background .15s;
}

.button.is-small {
  gap: 5px;
  min-width: 22px;
  height: 22px;
  padding: 0 8px;
  border-radius: 6.16px;
  font-size: 11px;
}

.button.is-large {
  min-width: 34px;
  height: 34px;
  padding: 0 16px;
  border-radius: 9.52px;
  font-size: 14px;
}

.button__symbol { font-size: 12px; }
.is-small .button__symbol { font-size: 10px; }
.is-large .button__symbol { font-size: 13px; }

.button.is-primary {
  background: var(--arx-accent);
  color: #fff;
}

.button.is-primary.is-red {
  background: var(--arx-red, rgb(235 76 70));
}

.button.is-destructive {
  color: var(--arx-red, rgb(235 76 70));
}

.button.is-plain {
  background: none;
  color: var(--arx-secondary);
}

.button.is-native {
  min-width: 0;
  height: 24px;
  border-radius: 6.5px;
  background: rgb(0 0 0 / .076);
  font-weight: 400;
}

:root[data-theme="dark"] .button.is-native {
  background: rgb(255 255 255 / .09);
}

/* A disabled primary is drawn as a secondary one with secondary text. */
.button.is-off {
  opacity: .45;
}

.button.is-primary.is-off {
  background: color-mix(in srgb, var(--arx-text) 6.5%, transparent);
  color: var(--arx-secondary);
}

.button kbd {
  display: grid;
  place-items: center;
  box-sizing: border-box;
  min-width: 22px;
  height: 18px;
  padding: 0 5px;
  /* A key hint is a plain chip, not the site's keycap. */
  border: 0;
  border-radius: 5.04px;
  background: color-mix(in srgb, var(--arx-text) 8%, transparent);
  box-shadow: none;
  color: var(--arx-secondary);
  font: inherit;
  font-size: 10px;
  font-weight: 600;
  text-transform: uppercase;
}

.is-small kbd {
  min-width: 18px;
  height: 14px;
  border-radius: 3.92px;
  font-size: 8px;
}

.is-large kbd {
  min-width: 24px;
  height: 20px;
  border-radius: 5.6px;
}

.is-primary kbd {
  background: rgb(255 255 255 / .2);
  color: rgb(255 255 255 / .9);
}
</style>
