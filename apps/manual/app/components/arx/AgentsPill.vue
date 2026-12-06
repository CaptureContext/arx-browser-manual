<script setup lang="ts">
import type { ArxWorld } from '~/utils/arxModel'

// The Agents pill at the sidebar's foot (SidebarAgentsButton), beside +, while an assistant
// has background tabs or acts on your tabs. It counts the background tabs, shows a pointer
// while one is acted on, and, when requests wait for you, an orange hand with how many tabs
// they're about. Its list opens over it. Targets are `agents` and the list's own.
const props = defineProps<{ world: ArxWorld }>()

const agents = computed(() => props.world.agents?.clients.length ? props.world.agents : null)
const tabs = computed(() => agents.value?.clients.flatMap(client => client.tabs) ?? [])
const background = computed(() => tabs.value.filter(tab => tab.background).length)
const waiting = computed(() => tabs.value.filter(tab => tab.needsYou).length)
const driving = computed(() => tabs.value.some(tab => tab.driven))
</script>

<template>
  <span v-if="agents" class="agents" :class="{ 'is-open': agents.open }" data-arx="agents">
    <template v-if="waiting">
      <ArxSymbol name="hand.raised.fill" weight="semibold" class="agents__hand" />
      <span>{{ waiting }}</span>
    </template>
    <template v-else>
      <ArxSymbol :name="driving ? 'cursorarrow.rays' : 'square.stack.3d.down.right'" weight="semibold" :class="{ 'is-pulsing': driving }" />
      <span v-if="background">{{ background }}</span>
    </template>
    <Transition name="agents-list">
      <ArxAgentsList v-if="agents.open" :world="world" :agents="agents" />
    </Transition>
  </span>
</template>

<style scoped>
/* As the Update pill beside it: 22 points high, 9 at its sides, the sidebar's small label
   size in semibold, on a sidebar control's fill and hairline. */
.agents {
  position: relative;
  display: inline-flex;
  flex: none;
  align-items: center;
  gap: 4px;
  box-sizing: border-box;
  height: 22px;
  padding: 0 9px;
  border-radius: 11px;
  background: var(--arx-control);
  box-shadow: inset 0 0 0 .5px var(--arx-hairline);
  color: var(--arx-text);
  font-size: 12px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  line-height: 1;
  white-space: nowrap;
}

.agents.is-open {
  background: color-mix(in srgb, var(--arx-text) 9%, transparent);
}

/* The system's orange, pulsing while a request waits; the pointer pulses while a tab is acted on. */
.agents__hand {
  color: rgb(255 149 0);
  animation: agents-pulse 1.8s ease-in-out infinite;
}

:root[data-theme="dark"] .agents__hand {
  color: rgb(255 159 10);
}

.is-pulsing {
  animation: agents-pulse 1.8s ease-in-out infinite;
}

@keyframes agents-pulse {
  50% { opacity: .4; }
}

/* A popover's own quick fade. */
.agents-list-enter-active,
.agents-list-leave-active {
  transition: opacity .15s ease-out;
}

.agents-list-enter-from,
.agents-list-leave-to {
  opacity: 0;
}
</style>
