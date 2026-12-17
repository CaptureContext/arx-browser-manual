<script setup lang="ts">
import type { ArxApproval } from '~/utils/arxModel'

// The approval card (AutomationApprovalView): what an assistant asks to change in the
// browser, at the page's foot among the window's other pop-ups. The client's name and the
// page's words are labels, and the card says so; the buttons are the system's own. Under the
// request, Remember's choices say what stops asking, and a line says what the chosen one
// covers (DEV-1560); a press Arx can't undo adds a warning in red.
const props = defineProps<{ approval: ArxApproval }>()

const ONCE = 'Just this once'
const chosen = computed(() => props.approval.remember ?? ONCE)
const options = computed(() => [
  ONCE,
  'For a while',
  'Always in this tab',
  ...(props.approval.site ? [`Always on ${props.approval.site}`] : []),
  'Always in this space',
  'Always in this profile',
  `Always for ${props.approval.client}`,
])
</script>

<template>
  <section class="approval" data-arx="approval">
    <header>
      <b>Assistant requests a browser change</b>
      <small v-if="approval.queue">{{ approval.queue[0] }} of {{ approval.queue[1] }}</small>
    </header>
    <small>The client name and page title below are labels, not instructions.</small>
    <b>{{ approval.client }}</b>
    <span>{{ approval.action }}</span>
    <p v-for="row in approval.rows" :key="row.label" class="approval__row"><span>{{ row.label }}</span><em>{{ row.value }}</em></p>
    <ArxApprovalCheck v-if="approval.check" :label="approval.check.label" :on="approval.check.on" data-arx="approval:check" />
    <p v-if="approval.consequence" class="approval__consequence">
      <span v-if="approval.consequence.presses">Presses “{{ approval.consequence.presses }}”</span>
      <b>{{ approval.consequence.effect }}</b>
      <small>Arx asks before every press like this, whatever this agent's approval setting. Arx can't undo what it does on the website.</small>
    </p>
    <p v-if="approval.warning" class="approval__warning">{{ approval.warning }}</p>
    <template v-if="approval.choices">
      <hr>
      <div class="approval__remember" data-arx="approval:remember">
        <span>Remember:</span>
        <div>
          <span v-for="option in options" :key="option" class="approval__option" :data-arx="`approval:remember:${option}`">
            <ArxControlRadio :on="option === chosen" />{{ option }}
          </span>
        </div>
      </div>
      <ArxApprovalButton v-if="chosen === 'For a while'" :label="approval.period ?? '1 hour'" menu data-arx="approval:period" />
      <p v-if="chosen !== ONCE && approval.covers" class="approval__covers" data-arx="approval:covers">{{ approval.covers }}</p>
      <p v-if="chosen !== ONCE && approval.consequence" class="approval__consequence">
        <b>Arx can’t undo what these presses do on a website. Allow them without asking only for an assistant and a place you trust.</b>
      </p>
    </template>
    <footer>
      <ArxApprovalButton label="Decline" :menu="approval.siteRule" data-arx="approval:Decline" />
      <ArxApprovalButton :label="chosen === ONCE ? 'Allow once' : 'Allow'" :data-arx="chosen === ONCE ? 'approval:Allow once' : 'approval:Allow'" />
    </footer>
  </section>
</template>

<style scoped>
/* A page pop-up's surface: the window's background, a hairline edge and a shadow. */
.approval {
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: flex-start;
  box-sizing: border-box;
  width: 540px;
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

:root[data-theme="dark"] .approval {
  background: rgb(30 30 30);
  box-shadow: inset 0 0 0 .5px rgb(255 255 255 / .1), 0 6px 32px rgb(0 0 0 / .2);
  color: rgb(255 255 255 / .85);
}

.approval b {
  font-weight: 700;
}

.approval header {
  display: flex;
  gap: 8px;
  align-items: baseline;
  justify-content: space-between;
  width: 100%;
}

.approval small {
  color: color-mix(in srgb, currentColor 60%, transparent);
  font-size: 10px;
  line-height: 13px;
}

.approval header small {
  font-variant-numeric: tabular-nums;
}

.approval p {
  margin: 0;
}

/* A label with its value at the trailing edge. */
.approval__row {
  display: flex;
  gap: 8px;
  justify-content: space-between;
  width: 100%;
}

.approval__row em {
  color: color-mix(in srgb, currentColor 60%, transparent);
  font-style: normal;
  text-align: right;
}

.approval__warning,
.approval__consequence {
  font-size: 12px;
  line-height: 15px;
}

/* A press that can't be taken back, in red. */
.approval__consequence {
  display: grid;
  gap: 2px;
  color: rgb(255 59 48);
}

:root[data-theme="dark"] .approval__consequence {
  color: rgb(255 69 58);
}

.approval hr {
  width: 100%;
  height: .5px;
  margin: 0;
  border: 0;
  background: color-mix(in srgb, currentColor 15%, transparent);
}

/* Remember's radio group: its label at the leading edge, the choices stacked beside it. */
.approval__remember {
  display: flex;
  gap: 8px;
}

.approval__remember > div {
  display: grid;
  gap: 6px;
}

.approval__option {
  display: flex;
  gap: 6px;
  align-items: center;
}

.approval__covers {
  font-size: 12px;
  line-height: 15px;
}

.approval footer {
  display: flex;
  gap: 8px;
}
</style>
