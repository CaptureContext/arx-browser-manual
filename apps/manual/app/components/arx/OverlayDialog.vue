<script setup lang="ts">
import type { ArxOverlay, ArxWorld } from '~/utils/arxModel'

// A dialog, in one of three looks. An Arx sheet (ArxModalScaffold): the header bar with
// Close, the content 24 in, and large buttons at the trailing end, the main one answering
// Return. A page pop-up (PagePopupCard): a card at the foot of the page with a symbol, the
// question, what it's about, and full-width buttons with the main one last. And macOS's
// own alert or panel, which Arx only asks for. Targets are `dialog-box:<id>`,
// `field:<label>`, `row:<label>`, `list:<title>` and `dialog:<button>`.
const props = defineProps<{ world: ArxWorld, item: Extract<ArxOverlay, { kind: 'dialog' }> }>()

const look = computed(() => props.item.style ?? 'sheet')

// A pop-up is centred in the page, 14 above its bottom edge.
const page = computed(() => {
  const bleed = props.world.sidebarHidden && !props.world.library
  const left = props.world.library ? 418 : props.world.sidebarHidden ? 0 : 286
  const right = props.world.chat ? props.world.chat.width + 8 : bleed ? 0 : 8
  return { middle: (left + 1280 - right) / 2, bottom: bleed ? 0 : 8 }
})

const place = computed(() => {
  const { at, width } = props.item
  if (at) return { left: `${at[0]}px`, top: `${at[1]}px`, width: `${width ?? 420}px` }
  if (look.value === 'popup') return { left: `${page.value.middle}px`, bottom: `${page.value.bottom + 14}px` }
  return { width: `${width ?? 420}px` }
})

const quiet = computed(() => (props.item.buttons ?? []).filter(button => !button.primary))
const main = computed(() => (props.item.buttons ?? []).filter(button => button.primary))
</script>

<template>
  <!-- A page pop-up -->
  <section v-if="look === 'popup'" class="offer" :class="{ 'is-placed': item.at }" :style="place" :data-arx="`dialog-box:${item.id}`">
    <div class="offer__head">
      <span v-if="item.icon" class="offer__icon">
        <ArxSymbol v-if="item.icon.kind === 'symbol'" :name="item.icon.name" />
        <ArxFavicon v-else :icon="item.icon" :size="40" />
      </span>
      <b>{{ item.title }}</b>
      <p v-if="item.subtitle">{{ item.subtitle }}</p>
    </div>
    <p v-if="item.note" class="offer__note">{{ item.note }}</p>
    <div class="offer__actions">
      <span v-if="quiet.length" class="offer__row">
        <ArxControlButton v-for="button in quiet" :key="button.label" size="large" :data-arx="`dialog:${button.label}`">{{ button.label }}</ArxControlButton>
      </span>
      <ArxControlButton v-for="button in main" :key="button.label" kind="primary" size="large" hint="↩" :data-arx="`dialog:${button.label}`">{{ button.label }}</ArxControlButton>
    </div>
  </section>

  <!-- macOS's alert or panel -->
  <section v-else-if="look === 'system'" class="alert" :class="{ 'is-placed': item.at, 'is-panel': item.fields || item.rows }" :style="place" :data-arx="`dialog-box:${item.id}`">
    <span v-if="item.icon" class="alert__icon">
      <ArxSymbol v-if="item.icon.kind === 'symbol'" :name="item.icon.name" />
      <ArxFavicon v-else :icon="item.icon" :size="48" />
    </span>
    <b>{{ item.title }}</b>
    <p v-if="item.body">{{ item.body }}</p>
    <div v-if="item.fields || item.rows" class="alert__form">
      <label v-for="field in item.fields ?? []" :key="field.label" :data-arx="`field:${field.label}`">
        <small>{{ field.label }}</small>
        <span class="alert__field" :class="{ 'is-focused': field.focused }">{{ field.secure ? '•'.repeat(field.value.length) : field.value }}<i v-if="field.focused" /></span>
      </label>
      <label v-for="row in item.rows ?? []" :key="row.label" :data-arx="`row:${row.label}`">
        <small>{{ row.label }}</small>
        <ArxControlPopup v-if="row.popup" native>{{ row.popup }}</ArxControlPopup>
        <span v-else-if="row.value">{{ row.value }}</span>
      </label>
    </div>
    <footer>
      <span v-for="button in item.buttons ?? []" :key="button.label" :class="{ 'is-primary': button.primary, 'is-danger': button.danger }" :data-arx="`dialog:${button.label}`">{{ button.label }}</span>
    </footer>
  </section>

  <!-- An Arx sheet -->
  <section v-else class="dialog" :class="{ 'is-placed': item.at }" :style="place" :data-arx="`dialog-box:${item.id}`">
    <ArxControlHeaderBar :title="item.title" :subtitle="item.subtitle" :icon="item.icon" close />
    <div class="dialog__content">
      <p v-if="item.body" class="dialog__body">{{ item.body }}</p>
      <div v-if="item.fields?.length" class="dialog__fields">
        <ArxControlField
          v-for="field in item.fields"
          :key="field.label"
          :caption="field.label"
          :value="field.secure ? '•'.repeat(field.value.length) : field.value"
          :focused="field.focused"
          :data-arx="`field:${field.label}`"
        />
      </div>
      <div v-if="item.rows?.length" class="dialog__group">
        <div v-for="row in item.rows" :key="row.label" class="dialog__row" :data-arx="`row:${row.label}`">
          <ArxControlCheckbox v-if="row.check !== undefined" :on="row.check" />
          <i v-if="row.icon" class="dialog__symbol"><ArxSymbol :name="row.icon" weight="medium" /></i>
          <span class="dialog__text"><span>{{ row.label }}</span><small v-if="row.detail">{{ row.detail }}</small></span>
          <span v-if="row.value" class="dialog__value">{{ row.value }}</span>
          <ArxControlPopup v-if="row.popup" size="small">{{ row.popup }}</ArxControlPopup>
          <ArxControlSwitch v-if="row.toggle !== undefined" :on="row.toggle" />
        </div>
      </div>
      <div v-if="item.list?.length" class="dialog__group">
        <div v-for="entry in item.list" :key="entry.title" class="dialog__row" :data-arx="`list:${entry.title}`">
          <ArxFavicon v-if="entry.icon" :icon="entry.icon" :size="20" />
          <span class="dialog__text"><span>{{ entry.title }}</span><small v-if="entry.detail">{{ entry.detail }}</small></span>
          <em v-if="entry.badge">{{ entry.badge }}</em>
        </div>
      </div>
      <p v-if="item.note" class="dialog__note">{{ item.note }}</p>
      <footer v-if="item.buttons?.length" class="dialog__buttons">
        <ArxControlButton
          v-for="button in item.buttons"
          :key="button.label"
          :kind="button.primary ? 'primary' : button.danger ? 'destructive' : 'secondary'"
          size="large"
          :hint="button.primary ? '↩' : button.label === 'Cancel' ? 'esc' : undefined"
          :data-arx="`dialog:${button.label}`"
        >
          {{ button.label }}
        </ArxControlButton>
      </footer>
    </div>
  </section>
</template>

<style scoped>
/* ArxModalMetrics: the window's background, 24 around the content, 8 between buttons. */
.dialog {
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  border-radius: 16px;
  background: var(--sys-modal);
  box-shadow: 0 0 0 .5px var(--sys-separator), 0 24px 60px rgb(0 0 0 / .3);
  color: var(--sys-label);
  font-size: 13px;
  line-height: 16px;
  animation: dialog-in .26s cubic-bezier(.2, .9, .3, 1.15);
}

.dialog.is-placed,
.offer,
.alert.is-placed {
  position: absolute;
}

.dialog__content {
  display: grid;
  gap: 14px;
  padding: 6px 24px 24px;
}

.dialog p {
  margin: 0;
}

.dialog__note {
  color: var(--sys-secondary);
  font-size: 11px;
  line-height: 14px;
}

.dialog__fields {
  display: grid;
  gap: 8px;
}

/* A group of rows on the fill a settings group has, a hairline between them. */
.dialog__group {
  border-radius: 10px;
  background: var(--sys-fill);
}

.dialog__row {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 40px;
  padding: 6px 12px;
  box-sizing: border-box;
}

.dialog__row + .dialog__row {
  box-shadow: inset 0 .5px 0 var(--sys-separator);
}

.dialog__symbol {
  display: grid;
  flex: none;
  place-items: center;
  width: 20px;
  height: 20px;
  color: var(--sys-secondary);
  font-size: 13px;
}

.dialog__text {
  display: grid;
  flex: 1;
  min-width: 0;
}

.dialog__text small {
  color: var(--sys-secondary);
  font-size: 11px;
  line-height: 14px;
}

.dialog__value {
  color: var(--sys-secondary);
  font: 12px ui-monospace, "SF Mono", Menlo, monospace;
}

.dialog__row em {
  padding: 2px 8px;
  border-radius: 99px;
  background: var(--sys-fill);
  color: var(--sys-secondary);
  font-size: 11px;
  font-style: normal;
  font-weight: 500;
}

.dialog__buttons {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  padding-top: 4px;
}

/* PagePopupCard: 320 wide at most, 20 around, corners 16, a hairline and a soft shadow. */
.offer {
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  width: 320px;
  padding: 20px;
  border-radius: 16px;
  background: var(--sys-modal);
  box-shadow: 0 0 0 .5px var(--sys-separator), 0 6px 32px rgb(0 0 0 / .2);
  color: var(--sys-label);
  font-size: 13px;
  translate: -50% 0;
  animation: popup-in .3s cubic-bezier(.2, .9, .3, 1.1);
}

.offer.is-placed {
  translate: none;
}

.offer__head {
  display: grid;
  justify-items: center;
  gap: 10px;
  padding-bottom: 14px;
  text-align: center;
}

/* A 28-point symbol in a 44-point frame. */
.offer__icon {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  color: var(--sys-secondary);
  font-size: 28px;
}

.offer__head b {
  font-size: 17px;
  font-weight: 600;
  line-height: 20px;
}

.offer p {
  margin: 0;
  color: var(--sys-secondary);
  font-size: 12px;
  line-height: 15px;
}

.offer .offer__note {
  padding-bottom: 18px;
  font-size: 10px;
  line-height: 13px;
  text-align: center;
}

.offer__actions {
  display: grid;
  gap: 8px;
}

.offer__row {
  display: flex;
  gap: 8px;
}

.offer__row .button {
  flex: 1;
}

/* macOS's alert: the icon over a bold message, the note under it, the buttons side by
   side with the default one in the accent. */
.alert {
  display: grid;
  justify-items: center;
  gap: 8px;
  box-sizing: border-box;
  padding: 20px 16px 16px;
  border-radius: 20px;
  background: var(--sys-modal);
  box-shadow: 0 0 0 .5px var(--sys-separator), 0 24px 60px rgb(0 0 0 / .32);
  color: var(--sys-label);
  font-size: 13px;
  line-height: 16px;
  text-align: center;
  animation: dialog-in .2s ease-out;
}

.alert__icon {
  display: grid;
  place-items: center;
  width: 52px;
  height: 52px;
  margin-bottom: 4px;
  color: var(--sys-secondary);
  font-size: 34px;
}

.alert > b {
  font-weight: 700;
}

.alert p {
  margin: 0;
  font-size: 11px;
  line-height: 14px;
}

.alert footer {
  display: flex;
  gap: 8px;
  width: 100%;
  margin-top: 8px;
}

.alert footer span {
  display: grid;
  flex: 1;
  place-items: center;
  height: 28px;
  border-radius: 14px;
  background: var(--sys-fill);
  box-shadow: inset 0 0 0 .5px var(--sys-separator);
  font-weight: 500;
}

.alert footer .is-primary {
  background: var(--arx-accent);
  box-shadow: none;
  color: #fff;
}

.alert footer .is-danger {
  color: var(--arx-red, #ff3b30);
}

/* A save panel: its title, then labels beside their controls, and the buttons trailing. */
.alert.is-panel {
  justify-items: stretch;
  gap: 12px;
  padding: 16px 20px;
  text-align: left;
}

.alert.is-panel > b {
  text-align: center;
}

.alert__form {
  display: grid;
  gap: 10px;
}

.alert__form label {
  display: grid;
  grid-template-columns: 64px 1fr;
  align-items: center;
  gap: 8px;
}

.alert__form small {
  font-size: 13px;
  text-align: right;
}

.alert__form .popup {
  justify-self: start;
}

.alert__field {
  display: flex;
  align-items: center;
  height: 24px;
  padding: 0 7px;
  border-radius: 6.5px;
  background: var(--sys-fill);
  box-shadow: inset 0 0 0 .5px var(--sys-separator);
}

.alert__field.is-focused {
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--arx-accent) 50%, transparent);
}

.alert__field i {
  width: 1px;
  height: 15px;
  margin-left: 1px;
  background: var(--arx-accent);
}

.alert.is-panel footer {
  justify-content: flex-end;
  margin-top: 4px;
}

.alert.is-panel footer span {
  flex: none;
  padding: 0 16px;
}

@keyframes dialog-in {
  from { opacity: 0; transform: scale(.95); }
}

@keyframes popup-in {
  from { opacity: 0; transform: translateY(12px); }
}
</style>
