<script setup lang="ts">
import type { ArxDenial } from '~/utils/arxModel'

// The note at the top of a page an outside assistant was refused on (AgentDenialPill, an
// ArxToast), where its pill shows: a raised hand, what refused the call under the title,
// the answers as small raised buttons and a close mark. It's in the window, never in the
// page, takes no focus and blocks nothing; it fades by itself after 20 seconds.
defineProps<{ denial: ArxDenial }>()
</script>

<template>
  <div class="note" data-arx="denial-pill">
    <i class="note__hand"><ArxSymbol name="hand.raised" weight="semibold" /></i>
    <span class="note__text">
      <b>Arx didn't let {{ denial.client }} do this</b>
      <small>{{ denial.detail }}</small>
    </span>
    <span class="note__actions">
      <template v-if="denial.canAllow !== false">
        <span class="note__button" data-arx="denial-pill:Allow once">Allow once</span>
        <span v-if="denial.site" class="note__button" data-arx="denial-pill:Allow on site">Allow on {{ denial.site }}</span>
      </template>
      <span class="note__button" data-arx="denial-pill:Change Access…">Change Access…</span>
      <i class="note__close" data-arx="denial-pill:close"><ArxSymbol name="xmark" /></i>
    </span>
  </div>
</template>

<style scoped>
/* A toast: glass in the window's tint, at least 40 high, 14 before its symbol and 6 after
   its actions, 10 between its parts. The detail is one or two lines, at most 280 wide. */
.note {
  display: flex;
  gap: 10px;
  align-items: center;
  box-sizing: border-box;
  max-width: 100%;
  min-height: 40px;
  padding: 0 6px 0 14px;
  border-radius: 12px;
  background: var(--arx-panel);
  box-shadow: inset 0 0 0 .5px rgb(0 0 0 / .08), 0 3px 20px rgb(0 0 0 / .16);
  color: var(--arx-text);
  font-size: 13px;
  line-height: 16px;
  pointer-events: auto;
  backdrop-filter: blur(36px) saturate(1.7);
}

:root[data-theme="dark"] .note {
  box-shadow: inset 0 0 0 .5px rgb(255 255 255 / .08), 0 3px 20px rgb(0 0 0 / .16);
}

.note__hand {
  display: grid;
  flex: none;
  place-items: center;
  color: color-mix(in srgb, var(--arx-text) 52%, transparent);
}

.note__text {
  display: grid;
  gap: 1px;
  min-width: 0;
}

.note__text b {
  font-weight: 600;
  white-space: nowrap;
}

.note__text small {
  display: -webkit-box;
  max-width: 280px;
  overflow: hidden;
  color: color-mix(in srgb, var(--arx-text) 52%, transparent);
  font-size: 11px;
  line-height: 14px;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.note__actions {
  display: flex;
  flex: none;
  gap: 4px;
  align-items: center;
}

/* A small raised control: 22 high, its corner three eighths of that, and 3 more at each
   side of its title. */
.note__button {
  display: grid;
  flex: none;
  place-items: center;
  height: 22px;
  padding: 0 10.8px;
  border-radius: 8.25px;
  background: linear-gradient(rgb(255 255 255 / .46), rgb(255 255 255 / .36)), rgb(246 246 248 / .74);
  box-shadow: inset 0 0 0 .5px rgb(0 0 0 / .08), inset 0 1px 0 #fff, 0 2px 10px rgb(0 0 0 / .08);
  color: color-mix(in srgb, var(--arx-text) 85%, transparent);
  font-size: 11px;
  white-space: nowrap;
}

:root[data-theme="dark"] .note__button {
  background: linear-gradient(rgb(255 255 255 / .055), rgb(255 255 255 / .0375)), rgb(60 60 64 / .74);
  box-shadow: inset 0 0 0 .5px rgb(255 255 255 / .06), inset 0 1px 0 rgb(255 255 255 / .16), 0 2px 10px rgb(0 0 0 / .3);
}

/* A borderless button: the symbol alone. */
.note__close {
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  color: color-mix(in srgb, var(--arx-text) 52%, transparent);
  font-size: 11px;
}
</style>
