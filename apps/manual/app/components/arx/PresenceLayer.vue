<script setup lang="ts">
import type { ArxWorld } from '~/utils/arxModel'

// What an assistant connected to Arx shows over the page area, where the window puts it:
// its pill top-center, a toast's inset under the page's top edge, and its cards centered at
// the page's foot, the same inset above the bottom edge and stacked from the bottom up.
defineProps<{ agent: NonNullable<ArxWorld['agent']> }>()
</script>

<template>
  <div class="agent-layer">
    <Transition name="pill">
      <ArxPresencePill v-if="agent.presence" :presence="agent.presence" class="agent-layer__pill" />
    </Transition>
    <Transition name="pill">
      <ArxPresenceDenial v-if="agent.denial" :denial="agent.denial" class="agent-layer__pill" />
    </Transition>
    <TransitionGroup name="card" tag="div" class="agent-layer__foot">
      <ArxApprovalSignIn v-if="agent.signIn" key="sign-in" :handoff="agent.signIn" />
      <ArxApprovalCard v-if="agent.approval" key="approval" :approval="agent.approval" />
      <ArxNeedsYouCard v-if="agent.needsYou" key="needs-you" :request="agent.needsYou" />
    </TransitionGroup>
  </div>
</template>

<style scoped>
.agent-layer {
  position: absolute;
  z-index: 3;
  inset: 0;
  pointer-events: none;
}

.agent-layer__pill {
  position: absolute;
  top: 14px;
  left: 50%;
  translate: -50%;
}

.agent-layer__foot {
  position: absolute;
  right: 14px;
  bottom: 14px;
  left: 14px;
  display: flex;
  flex-direction: column-reverse;
  gap: 8px;
  align-items: center;
}

/* The pill slides down as it fades in; a card rises from the page's foot. */
.pill-enter-active,
.pill-leave-active,
.card-enter-active,
.card-leave-active {
  transition: opacity .2s ease-out, transform .28s cubic-bezier(.2, .9, .3, 1);
}

.pill-enter-from,
.pill-leave-to {
  opacity: 0;
  transform: translateY(-12px);
}

.card-enter-from,
.card-leave-to {
  opacity: 0;
  transform: translateY(16px);
}

.card-leave-active {
  position: absolute;
}
</style>
