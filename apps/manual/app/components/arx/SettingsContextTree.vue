<script setup lang="ts">
import type { ArxContextRow } from '~/utils/arxModel'

// A client's Permitted context (AgentContextTree): each profile, then its Favorites and
// spaces, then their tabs. One row of the card for the whole tree, so no line divides the
// profiles: their rows and indentation group them. A row with rows under it has an arrow;
// one without keeps the arrow's room, so the labels at a level line up.
defineProps<{ rows: ArxContextRow[] }>()
</script>

<template>
  <div class="tree">
    <div
      v-for="(row, index) in rows"
      :key="index"
      class="tree__row"
      :class="{ 'is-profile': row.level === 0 && index > 0, 'is-tab': row.level === 2 }"
      :style="{ paddingLeft: `${row.level * 20}px` }"
      :data-arx="`context:${row.label}`"
    >
      <i class="tree__arrow"><ArxSymbol v-if="row.arrow" :name="row.arrow === 'open' ? 'chevron.down' : 'chevron.right'" weight="semibold" /></i>
      <ArxControlCheckbox v-if="row.check !== undefined" :on="row.check" :class="{ 'is-dim': row.dim }" />
      <i v-else class="tree__star"><ArxSymbol name="star" /></i>
      <span :class="{ 'is-dim': row.dim }">{{ row.label }}</span>
      <small v-if="row.note">{{ row.note }}</small>
    </div>
  </div>
</template>

<style scoped>
/* 8 above and below; rows 24.5 apart, and 8 more before each profile after the first. */
.tree {
  padding: 8px 0;
}

.tree__row {
  display: flex;
  gap: 6px;
  align-items: center;
  height: 24.5px;
}

.tree__row.is-profile {
  margin-top: 8px;
}

.tree__row.is-tab {
  font-size: 11px;
}

.tree__arrow {
  display: grid;
  flex: none;
  place-items: center;
  width: 12px;
  margin-right: 1.5px;
  color: var(--arx-secondary);
  font-size: 10px;
}

.tree__star {
  display: grid;
  flex: none;
  place-items: center;
  width: 16px;
  color: var(--arx-secondary);
}

.tree__row span {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.tree__row small {
  flex: none;
  color: var(--arx-secondary);
  font-size: 11px;
}

/* Covered by the profile's grant: the checkbox is off limits. */
.is-dim {
  opacity: .5;
}
</style>
