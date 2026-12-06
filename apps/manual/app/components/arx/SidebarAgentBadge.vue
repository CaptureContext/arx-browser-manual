<script setup lang="ts">
import type { ArxWorld } from '~/utils/arxModel'

// The badge at the end of a tab's row for an assistant (SidebarAgentBadge): a pointer in the
// accent while it acts on the tab, an orange raised hand while a request about the tab waits
// for your answer, and quiet sparkles on a tab it opened that nothing acts on.
const props = defineProps<{ world: ArxWorld, id: string }>()
const kind = computed(() => props.world.tabAgents?.[props.id])
const symbol = computed(() => ({ acting: 'cursorarrow.rays', needsYou: 'hand.raised.fill', opened: 'sparkles' })[kind.value!])
</script>

<template>
  <span v-if="kind" class="agent-badge" :class="`is-${kind}`" :data-arx="`agent-badge:${id}`">
    <ArxSymbol :name="symbol" weight="semibold" />
  </span>
</template>

<style scoped>
/* As the speaker beside it: an 11-point semibold symbol in a 22-point frame. */
.agent-badge {
  display: grid;
  flex: none;
  place-items: center;
  width: 22px;
  height: 22px;
  color: var(--arx-secondary);
  font-size: 11px;
}

.agent-badge.is-acting {
  color: var(--arx-accent);
}

/* The system's orange. Only the hand moves: it pulses for as long as the request waits. */
.agent-badge.is-needsYou {
  color: rgb(255 149 0);
  animation: agent-hand 1.8s ease-in-out infinite;
}

:root[data-theme="dark"] .agent-badge.is-needsYou {
  color: rgb(255 159 10);
}

@keyframes agent-hand {
  50% { opacity: .4; }
}
</style>
