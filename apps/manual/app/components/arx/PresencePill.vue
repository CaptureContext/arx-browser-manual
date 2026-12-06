<script setup lang="ts">
import type { ArxAgentPresence } from '~/utils/arxModel'

// The pill at the top of a page an assistant is acting on (AgentPresencePill, an ArxToast):
// who it is and what it's doing, with Stop. It's in the window, never in the page, so the
// page can't read, hide or press it. Stopped, it offers Resume.
const props = defineProps<{ presence: ArxAgentPresence }>()

const state = computed(() => props.presence.state ?? 'controlling')
const symbol = computed(() => ({ controlling: 'cursorarrow.rays', recording: 'record.circle', stopped: 'pause.circle' })[state.value])
const title = computed(() => ({
  controlling: `${props.presence.client} is controlling this page`,
  recording: `${props.presence.client} is recording this page`,
  stopped: `${props.presence.client} is stopped`,
})[state.value])
</script>

<template>
  <div class="pill" data-arx="presence">
    <i><ArxSymbol :name="symbol" weight="semibold" /></i>
    <b>{{ title }}</b>
    <span class="pill__button" :data-arx="state === 'stopped' ? 'presence:resume' : 'presence:stop'">{{ state === 'stopped' ? 'Resume' : 'Stop' }}</span>
  </div>
</template>

<style scoped>
/* A toast: glass in the window's tint, 40 points high, with its actions at the trailing end. */
.pill {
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
  white-space: nowrap;
  pointer-events: auto;
  backdrop-filter: blur(36px) saturate(1.7);
}

:root[data-theme="dark"] .pill {
  box-shadow: inset 0 0 0 .5px rgb(255 255 255 / .08), 0 3px 20px rgb(0 0 0 / .16);
}

.pill i {
  display: grid;
  flex: none;
  place-items: center;
  color: color-mix(in srgb, var(--arx-text) 52%, transparent);
}

.pill b {
  font-weight: 600;
}

/* A small raised control: 22 points high, its corner three eighths of that. */
.pill__button {
  position: relative;
  display: grid;
  flex: none;
  place-items: center;
  height: 22px;
  padding: 0 7.8px;
  border-radius: 8.25px;
  background: linear-gradient(rgb(255 255 255 / .46), rgb(255 255 255 / .36)), rgb(246 246 248 / .74);
  box-shadow: inset 0 0 0 .5px rgb(0 0 0 / .08), inset 0 1px 0 #fff, 0 2px 10px rgb(0 0 0 / .08);
  color: color-mix(in srgb, var(--arx-text) 85%, transparent);
  font-size: 11px;
}

:root[data-theme="dark"] .pill__button {
  background: linear-gradient(rgb(255 255 255 / .055), rgb(255 255 255 / .0375)), rgb(60 60 64 / .74);
  box-shadow: inset 0 0 0 .5px rgb(255 255 255 / .06), inset 0 1px 0 rgb(255 255 255 / .16), 0 2px 10px rgb(0 0 0 / .3);
}
</style>
