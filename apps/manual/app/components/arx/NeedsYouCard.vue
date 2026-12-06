<script setup lang="ts">
import type { ArxNeedsYou } from '~/utils/arxModel'

// Needs You (AutomationPersonPrompt): an assistant's handoff or question at the foot of its
// tab, in the window and never in the page. The words are the assistant's own, under its
// name. A handoff ends with Done; a question lists its answers, with room for another.
defineProps<{ request: ArxNeedsYou }>()
</script>

<template>
  <section class="needs" data-arx="needs-you">
    <header>
      <i><ArxSymbol :name="request.kind === 'ask' ? 'questionmark.bubble' : 'hand.raised'" /></i>
      <div>
        <small>{{ request.client }} {{ request.kind === 'ask' ? 'asks' : 'needs you' }}</small>
        <b>{{ request.text }}</b>
        <span v-if="request.detail">{{ request.detail }}</span>
      </div>
    </header>
    <footer v-if="request.kind === 'handoff'" class="needs__row">
      <ArxControlButton v-if="request.takeOver" size="small" data-arx="needs-you:Take Over">Take Over</ArxControlButton>
      <ArxControlButton v-if="request.optional" size="small" data-arx="needs-you:Skip">Skip</ArxControlButton>
      <ArxControlButton kind="primary" size="small" data-arx="needs-you:Done">Done</ArxControlButton>
    </footer>
    <div v-else class="needs__ask">
      <ArxControlButton v-for="option in request.options" :key="option" size="small" class="is-wide" :data-arx="`needs-you:${option}`">{{ option }}</ArxControlButton>
      <p v-if="request.answer !== undefined || !request.options?.length" class="needs__answer">
        <span class="needs__field" :class="{ 'is-empty': !request.answer }" data-arx="needs-you:answer">{{ request.answer || 'Your answer' }}<i v-if="request.answer" /></span>
        <ArxControlButton kind="primary" size="small" :disabled="!request.answer" data-arx="needs-you:Send">Send</ArxControlButton>
      </p>
      <ArxControlButton v-else size="small" data-arx="needs-you:Something Else…">Something Else…</ArxControlButton>
      <footer class="needs__row"><ArxControlButton size="small" data-arx="needs-you:Skip">Skip</ArxControlButton></footer>
    </div>
  </section>
</template>

<style scoped>
/* A page pop-up's surface: the window's background, a hairline edge and a shadow. */
.needs {
  display: flex;
  flex-direction: column;
  gap: 8px;
  box-sizing: border-box;
  width: 560px;
  max-width: 100%;
  padding: 12px;
  border-radius: 16px;
  background: #fff;
  box-shadow: inset 0 0 0 .5px rgb(0 0 0 / .1), 0 6px 32px rgb(0 0 0 / .2);
  color: rgb(0 0 0 / .85);
  font-size: 13px;
  line-height: 16px;
  pointer-events: auto;
  /* Its Arx buttons take the card's own label colors, whatever the window's ink. */
  --arx-text: rgb(0 0 0 / .85);
  --arx-secondary: rgb(0 0 0 / .5);
}

:root[data-theme="dark"] .needs {
  --arx-text: rgb(255 255 255 / .85);
  --arx-secondary: rgb(255 255 255 / .55);
  background: rgb(30 30 30);
  box-shadow: inset 0 0 0 .5px rgb(255 255 255 / .1), 0 6px 32px rgb(0 0 0 / .2);
  color: rgb(255 255 255 / .85);
}

.needs header {
  display: flex;
  gap: 8px;
  align-items: baseline;
}

/* The symbol sits on the first line's baseline. */
.needs header i {
  display: grid;
  flex: none;
  place-items: center;
  height: 13px;
  color: color-mix(in srgb, currentColor 60%, transparent);
}

.needs header div {
  display: grid;
  gap: 2px;
}

.needs small {
  color: color-mix(in srgb, currentColor 60%, transparent);
  font-size: 10px;
  line-height: 13px;
}

.needs b {
  font-weight: 700;
}

.needs header span {
  color: color-mix(in srgb, currentColor 60%, transparent);
  font-size: 12px;
  line-height: 15px;
}

.needs__row {
  display: flex;
  gap: 8px;
  justify-content: flex-end;
}

.needs__ask {
  display: flex;
  flex-direction: column;
  gap: 6px;
  align-items: flex-start;
}

.needs__ask .needs__row {
  align-self: stretch;
}

/* An answer to choose is a button as wide as the card, its title at the leading edge. */
.needs__ask .is-wide {
  justify-content: flex-start;
  align-self: stretch;
}

.needs__answer {
  display: flex;
  gap: 8px;
  align-items: center;
  align-self: stretch;
  margin: 0;
}

/* The system's rounded text field. */
.needs__field {
  flex: 1;
  box-sizing: border-box;
  height: 22px;
  padding: 0 7px;
  border-radius: 6px;
  background: #fff;
  box-shadow: inset 0 0 0 .5px rgb(0 0 0 / .22);
  line-height: 22px;
}

:root[data-theme="dark"] .needs__field {
  background: rgb(255 255 255 / .07);
  box-shadow: inset 0 0 0 .5px rgb(255 255 255 / .16);
}

.needs__field.is-empty {
  color: color-mix(in srgb, currentColor 30%, transparent);
}

.needs__field i {
  display: inline-block;
  width: 1.5px;
  height: 14px;
  margin-left: 1px;
  vertical-align: -2.5px;
  background: var(--arx-accent);
}
</style>
