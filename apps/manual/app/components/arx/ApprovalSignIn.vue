<script setup lang="ts">
import type { ArxSignInHandoff } from '~/utils/arxModel'

// A sign-in an assistant hands to you (AutomationSignInView), on a card at the page's foot:
// the exact origin and who asked, then the pause while you sign in, then the privacy lock
// with the assistants that keep their access once you end it.
defineProps<{ handoff: ArxSignInHandoff }>()
</script>

<template>
  <section class="handoff" data-arx="handoff">
    <b>Assistant requests your sign-in</b>
    <code>{{ handoff.origin }}</code>
    <b>Requested by {{ handoff.client }}</b>
    <span>This is the exact service origin, including its port. Arx does not retrieve passwords, codes or credentials.</span>
    <p>Continuing pauses every assistant’s browser reads and actions, including other tabs and profiles. Do not enter passwords or codes until assistants are paused. Earlier website actions cannot be undone.</p>

    <template v-if="handoff.status === 'request'">
      <ArxApprovalButton label="Pause assistants and continue" prominent data-arx="handoff:Pause assistants and continue" />
      <ArxApprovalButton label="Cancel handoff" data-arx="handoff:Cancel handoff" />
    </template>
    <template v-else-if="handoff.status === 'paused'">
      <span>Assistants are paused. Use the existing browser session or complete sign-in yourself. Navigating away cancels this handoff and keeps privacy locked.</span>
      <ArxApprovalButton label="I confirm this session is signed in" data-arx="handoff:I confirm this session is signed in" />
      <ArxApprovalButton label="Cancel handoff" data-arx="handoff:Cancel handoff" />
    </template>
    <template v-else>
      <span>Your confirmation was recorded. Arx has not independently verified sign-in.</span>
      <template v-if="handoff.keep?.length">
        <hr>
        <b>Keep access</b>
        <p>Every assistant disconnects when the lock ends. Those you keep can reconnect with the same access and expiry; others must be authorized again.</p>
        <ArxApprovalCheck v-for="client in handoff.keep" :key="client.name" :label="client.name" :on="client.on" :data-arx="`handoff:keep:${client.name}`" />
      </template>
      <ArxApprovalButton label="End privacy lock" data-arx="handoff:End privacy lock" />
    </template>
  </section>
</template>

<style scoped>
/* A page pop-up's surface: the window's background, a hairline edge and a shadow. */
.handoff {
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: flex-start;
  box-sizing: border-box;
  width: 560px;
  max-width: 100%;
  padding: 16px;
  border-radius: 16px;
  background: #fff;
  box-shadow: inset 0 0 0 .5px rgb(0 0 0 / .1), 0 6px 32px rgb(0 0 0 / .2);
  color: rgb(0 0 0 / .85);
  font-size: 13px;
  line-height: 16px;
  pointer-events: auto;
}

:root[data-theme="dark"] .handoff {
  background: rgb(30 30 30);
  box-shadow: inset 0 0 0 .5px rgb(255 255 255 / .1), 0 6px 32px rgb(0 0 0 / .2);
  color: rgb(255 255 255 / .85);
}

.handoff b {
  font-weight: 700;
}

.handoff code {
  font: 13px/16px ui-monospace, "SF Mono", Menlo, monospace;
}

.handoff p {
  margin: 0;
  font-size: 12px;
  line-height: 15px;
}

.handoff hr {
  width: 100%;
  height: .5px;
  margin: 0;
  border: 0;
  background: color-mix(in srgb, currentColor 14%, transparent);
}
</style>
