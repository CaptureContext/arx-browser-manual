<script setup lang="ts">
import type { ArxDenial } from '~/utils/arxModel'

// A tool Arx refused the assistant, as its chat shows it (ChatDenialNote, a ChatNote): a
// glass tile under the conversation with a raised hand, what refused the call and the
// answers. It stops nothing: the turn and the message box carry on beside it. The buttons
// are the system's own at the small size, as AgentDenialActions sets no style here.
defineProps<{ denial: ArxDenial }>()
</script>

<template>
  <div class="denial" data-arx="denial">
    <i class="denial__hand"><ArxSymbol name="hand.raised" /></i>
    <div class="denial__column">
      <p class="denial__title"><b>Arx didn't let {{ denial.client }} do this</b><i data-arx="denial:close"><ArxSymbol name="xmark" /></i></p>
      <p class="denial__detail">{{ denial.detail }}</p>
      <p class="denial__buttons">
        <template v-if="denial.canAllow !== false">
          <span data-arx="denial:Allow once">Allow once</span>
          <span v-if="denial.site" data-arx="denial:Allow on site">Allow on {{ denial.site }}</span>
        </template>
        <span data-arx="denial:Change Access…">Change Access…</span>
      </p>
    </div>
  </div>
</template>

<style scoped>
/* ChatNote: 12 point text, the symbol 8 before a column 6 apart, 12 of padding, on a glass
   tile with a 14 corner. The glass and the label colors are the chat's own. */
.denial {
  position: relative;
  display: flex;
  gap: 8px;
  align-items: flex-start;
  padding: 12px;
  border-radius: 14px;
  background: var(--tile);
  box-shadow: inset 0 0 0 .5px var(--tile-hairline), 0 2px 10px var(--tile-shadow);
  color: var(--label);
  font-size: 12px;
  line-height: 15px;
  backdrop-filter: blur(20px) saturate(1.6);
  animation: denial-in .3s ease-out;
}

.denial::before {
  position: absolute;
  inset: 0;
  padding: 1px;
  border-radius: inherit;
  background: linear-gradient(var(--tile-rim), transparent 50%);
  content: "";
  mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
  pointer-events: none;
}

.denial__hand {
  display: grid;
  flex: none;
  place-items: center;
  height: 15px;
  color: var(--label-secondary);
}

.denial__column {
  display: grid;
  flex: 1;
  gap: 6px;
  min-width: 0;
}

.denial p {
  margin: 0;
}

.denial__title {
  display: flex;
  gap: 4px;
  align-items: baseline;
  justify-content: space-between;
}

.denial__title b {
  font-weight: 500;
}

/* A borderless button: the symbol alone, in the secondary label color. */
.denial__title i {
  display: grid;
  flex: none;
  place-items: center;
  color: var(--label-secondary);
  font-size: 11px;
}

.denial__detail {
  color: var(--label-secondary);
}

.denial__buttons {
  display: flex;
  gap: 6px;
}

/* A small push button: 20 high, with 3 more at each side of its title. */
.denial__buttons span {
  display: grid;
  flex: none;
  place-items: center;
  height: 20px;
  padding: 0 13px;
  border-radius: 5.5px;
  background: rgb(0 0 0 / .08);
  color: rgb(0 0 0 / .85);
  font-size: 11px;
  white-space: nowrap;
}

:root[data-theme="dark"] .denial__buttons span {
  background: rgb(255 255 255 / .1);
  color: rgb(255 255 255 / .85);
}

@keyframes denial-in {
  from { opacity: 0; transform: translateY(8px); }
}
</style>
