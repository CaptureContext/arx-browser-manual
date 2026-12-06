<script setup lang="ts">
// A text field. With a `caption` it is SettingsTextField: the caption (11, secondary)
// over the value, 8 and 12 of padding, on the group's fill in an ArxControlShape, its edge
// a hairline, or the accent 2 wide while editing. Without one it is `.textFieldStyle(.arx)`:
// 28 high, 9 of padding, on the text color at 6%, with an optional leading symbol.
defineProps<{
  caption?: string
  value?: string
  prompt?: string
  focused?: boolean
  symbol?: string
  mono?: boolean
}>()
</script>

<template>
  <span class="field" :class="{ 'is-framed': caption, 'is-focused': focused, 'is-empty': !value, 'is-mono': mono }">
    <small v-if="caption">{{ caption }}</small>
    <span class="field__line">
      <ArxSymbol v-if="symbol" :name="symbol" weight="medium" class="field__symbol" />
      <span class="field__text">{{ value || (focused && caption ? '' : prompt) }}<i v-if="focused" /><em v-if="focused && !value && caption">{{ prompt }}</em></span>
    </span>
  </span>
</template>

<style scoped>
.field {
  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: center;
  box-sizing: border-box;
  min-width: 0;
  min-height: 28px;
  padding: 0 9px;
  border-radius: 7.84px;
  background: color-mix(in srgb, var(--arx-text) 6%, transparent);
  transition: box-shadow .15s;
}

.field.is-framed {
  gap: 3px;
  min-height: 48px;
  padding: 8px 12px;
  border-radius: 13.4px;
  background: var(--arx-group, rgb(255 255 255 / .75));
  box-shadow: inset 0 0 0 .5px var(--arx-group-edge, rgb(0 0 0 / .08));
}

.field.is-focused {
  box-shadow: inset 0 0 0 2px var(--arx-accent);
}

.field small {
  color: var(--arx-secondary);
  font-size: 11px;
  line-height: 13px;
}

.field__line {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  line-height: 16px;
}

.field__symbol {
  color: var(--arx-secondary);
  font-size: 12px;
}

.field__text {
  display: flex;
  align-items: center;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
}

.field.is-empty .field__text,
.field__text em {
  color: var(--arx-tertiary);
  font-style: normal;
}

.field.is-mono .field__text {
  font-family: ui-monospace, "SF Mono", Menlo, monospace;
}

/* The insertion point. */
.field__text i {
  flex: none;
  width: 1.5px;
  height: 15px;
  margin: 0 1px;
  border-radius: 1px;
  background: var(--arx-accent);
  animation: field-caret 1.1s steps(1) infinite;
}

@keyframes field-caret {
  50% { opacity: 0; }
}
</style>
