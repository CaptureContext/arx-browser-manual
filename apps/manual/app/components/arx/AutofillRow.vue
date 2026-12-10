<script setup lang="ts">
import type { ArxAutofillRow } from '~/utils/arxModel'

/*
  One row of the list under a form field (AutofillSuggestionRow): the icon in a 24-point
  column, the title, the second line in the caption's secondary style, then the row's type
  glyph, centred in one column as wide as the widest glyph of the set
  (AutofillTrailingGlyph), so every trailing glyph in a list shares one vertical axis. A
  source ends with a chevron in the same column. The highlight is 28 tall, 40 with a second
  line or in a grouped list's footer; 1 above and below it inside the row, so rows touch.
*/
defineProps<{ row: ArxAutofillRow, on?: boolean, tall?: boolean }>()
</script>

<template>
  <span class="autofill-row" :class="{ 'is-on': on, 'is-tall': row.subtitle || tall }">
    <i class="autofill-row__icon">
      <ArxSignInIcon v-if="row.app" :app="row.app" :size="24" />
      <ArxSymbol v-else-if="row.icon" :name="row.icon" />
    </i>
    <span class="autofill-row__text"><b>{{ row.title }}</b><small v-if="row.subtitle">{{ row.subtitle }}</small></span>
    <i v-if="row.glyph" class="autofill-row__glyph"><ArxSymbol :name="row.glyph" /></i>
    <i v-if="row.opens" class="autofill-row__glyph is-chevron"><ArxSymbol name="chevron.right" weight="semibold" /></i>
  </span>
</template>

<style scoped>
.autofill-row {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 28px;
  margin: 1px 0;
  padding: 0 8px;
  border-radius: 6px;
  font-size: 13px;
}

.autofill-row.is-tall {
  height: 40px;
}

.autofill-row.is-on {
  background: var(--selection);
}

.autofill-row__icon {
  display: grid;
  flex: none;
  place-items: center;
  width: 24px;
  color: var(--sys-secondary);
}

.autofill-row__text {
  display: grid;
  flex: 1;
  gap: 1px;
  min-width: 0;
}

.autofill-row b {
  overflow: hidden;
  font-weight: 400;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.autofill-row small {
  overflow: hidden;
  color: var(--sys-secondary);
  font-size: 10px;
  line-height: 13px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* The widest glyph of the set at the body size, laptopcomputer.and.iphone, rounded up. */
.autofill-row__glyph {
  display: grid;
  flex: none;
  place-items: center;
  width: 22px;
  color: var(--sys-secondary);
  font-size: 13px;
}

.autofill-row__glyph.is-chevron {
  color: var(--sys-secondary);
  opacity: .6;
  font-size: 10px;
}
</style>
