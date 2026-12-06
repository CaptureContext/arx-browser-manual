<script setup lang="ts">
import type { ArxOverlay } from '~/utils/arxModel'

// A prompt card as a sheet on its window (PagePromptCard, AppLinkPromptCard): the icon, the
// question, what it's about, then full-width buttons with the main one last. A site's
// permission carries the permission's symbol as a badge on the icon; a link for another app
// names the link, and its main button has a menu beside it. Targets are `prompt:<button>`
// and `prompt:check`.
defineProps<{ item: Extract<ArxOverlay, { kind: 'prompt' }> }>()
</script>

<template>
  <section
    class="prompt"
    :class="{ 'is-placed': item.at, 'is-link': item.link }"
    :style="item.at ? { left: `${item.at[0]}px`, top: `${item.at[1]}px` } : {}"
    :data-arx="`prompt:${item.id}`"
  >
    <div class="prompt__head">
      <span class="prompt__icon">
        <!-- A symbol stands in where there is no picture, most of the frame tall. -->
        <ArxSymbol v-if="item.icon.kind === 'symbol'" :name="item.icon.name" />
        <ArxFavicon v-else :icon="item.icon" :size="item.link ? 46 : 56" />
        <span v-if="item.badge" class="prompt__badges"><i><ArxSymbol :name="item.badge.icon" weight="semibold" /></i></span>
      </span>
      <b>{{ item.title }}</b>
      <p v-if="item.body">{{ item.body }}</p>
      <code v-if="item.link">{{ item.link }}</code>
    </div>
    <div v-if="item.note || item.check" class="prompt__details">
      <p v-if="item.note">{{ item.note }}</p>
      <span v-if="item.check" class="prompt__check" data-arx="prompt:check">
        <ArxControlCheckbox :on="item.check.on" />{{ item.check.label }}
      </span>
    </div>
    <div class="prompt__actions">
      <span v-if="item.busy" class="prompt__busy"><i />{{ item.busy }}</span>
      <template v-else>
        <template v-for="button in item.buttons" :key="button.label">
          <!-- A link's main button has a menu of the other ways to open it beside it. -->
          <span v-if="button.primary && item.link" class="prompt__confirm">
            <ArxControlButton kind="primary" size="large" :hint="button.hint" :data-arx="`prompt:${button.label}`">{{ button.label }}</ArxControlButton>
            <ArxControlButton kind="primary" size="large"><ArxSymbol name="chevron.down" weight="bold" /></ArxControlButton>
          </span>
          <ArxControlButton v-else :kind="button.primary ? 'primary' : 'secondary'" size="large" :hint="button.hint" :data-arx="`prompt:${button.label}`">{{ button.label }}</ArxControlButton>
        </template>
      </template>
    </div>
  </section>
</template>

<style scoped>
/* 320 wide with 24 around; the sheet's own corners are the system's. */
.prompt {
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  width: 320px;
  padding: 24px;
  border-radius: 16px;
  background: var(--sys-modal);
  box-shadow: 0 0 0 .5px var(--sys-separator), 0 24px 60px rgb(0 0 0 / .3);
  color: var(--sys-label);
  font-size: 13px;
  line-height: 16px;
  animation: prompt-in .26s cubic-bezier(.2, .9, .3, 1.15);
}

/* A link for another app keeps about 4:5 however little it says. */
.prompt.is-link {
  min-height: 400px;
}

.prompt.is-placed {
  position: absolute;
  translate: -50% -50%;
}

.prompt__head {
  display: grid;
  justify-items: center;
  gap: 10px;
  padding-bottom: 16px;
  text-align: center;
}

.prompt.is-link .prompt__head {
  padding-bottom: 14px;
}

.prompt__icon {
  position: relative;
  display: grid;
  place-items: center;
  width: 56px;
  height: 56px;
  color: var(--arx-text);
  font-size: 47.6px;
}

/* The badges hang off the icon's lower right, so the icon sits 10 left of the middle. */
.prompt__icon:has(.prompt__badges) {
  margin: 0 10px 4px 0;
}

.prompt.is-link .prompt__icon {
  color: var(--sys-secondary);
  font-size: 34px;
}

.prompt__badges {
  position: absolute;
  right: -10px;
  bottom: -8px;
  display: flex;
}

.prompt__badges i {
  display: grid;
  place-items: center;
  box-sizing: border-box;
  width: 26px;
  height: 26px;
  border: 2.5px solid var(--sys-modal);
  border-radius: 50%;
  background: var(--arx-accent);
  color: #fff;
  font-size: 12px;
}

.prompt__badges i + i {
  margin-left: -6px;
}

.prompt__head b {
  font-size: 17px;
  font-weight: 600;
  line-height: 20px;
}

.prompt p {
  margin: 0;
  color: var(--sys-secondary);
}

.prompt__head p {
  font-size: 12px;
  line-height: 15px;
}

.prompt__head code {
  overflow: hidden;
  max-width: 100%;
  color: var(--sys-secondary);
  font: 10px/13px ui-monospace, "SF Mono", Menlo, monospace;
  overflow-wrap: anywhere;
}

.prompt__details {
  display: grid;
  gap: 10px;
  justify-items: start;
}

/* The system's checkbox. */
.prompt__check {
  display: flex;
  align-items: flex-start;
  gap: 6px;
}

.prompt__actions {
  display: grid;
  gap: 8px;
  margin-top: auto;
  padding-top: 18px;
}

.prompt__actions .button {
  width: 100%;
}

.prompt__confirm {
  display: flex;
  gap: 4px;
}

.prompt__confirm .button:first-child {
  flex: 1;
  width: auto;
}

.prompt__confirm .button:last-child {
  width: 44px;
  padding: 0;
}

.prompt__confirm .button:last-child :deep(.button__title) {
  display: grid;
}

.prompt__confirm .button:last-child .arx-symbol {
  font-size: 11px;
}

.prompt__busy {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 36px;
  color: var(--sys-secondary);
}

.prompt__busy i {
  width: 14px;
  height: 14px;
  border: 2px solid var(--sys-separator);
  border-top-color: var(--sys-secondary);
  border-radius: 50%;
  animation: prompt-spin .8s linear infinite;
}

@keyframes prompt-spin {
  to { transform: rotate(360deg); }
}

@keyframes prompt-in {
  from { opacity: 0; transform: scale(.95); }
}
</style>
