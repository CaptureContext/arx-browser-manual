<script setup lang="ts">
import type { ArxExtensionPopup } from '~/utils/arxModel'

// An extension's popup in its own small window (ExtensionPopupPanel), above the window it
// was opened from. Arx's part is the header, a sheet's bar on the window's own background:
// the extension's icon on a 30-point tile, its name (15 bold) and the raised Close tile,
// 56 high with 14 at each side and 10 between its parts. Dragging it moves the window.
// Under it is the extension's page, at the size the page asks for. The page is the
// extension's own, so it's a plain stand-in here: a translator's field, or a password
// manager, locked with its Unlock button or showing its logins with a Copy button. A password
// shows as dots: a preview holds no secret. Targets are `extension-popup:header`,
// `extension-popup:close`, `extension-popup:field`, `vault:unlock`, `vault:<site>` and `vault:copy`.
defineProps<{ popup: ArxExtensionPopup }>()
</script>

<template>
  <section
    class="popup"
    :class="{ 'is-key': popup.key }"
    :style="{ left: `${popup.x}px`, top: `${popup.y}px`, width: `${popup.w}px` }"
    data-arx="extension-popup"
  >
    <header class="popup__header" data-arx="extension-popup:header">
      <span class="popup__tile"><i :style="{ background: popup.color }">{{ popup.name[0] }}</i></span>
      <b>{{ popup.name }}</b>
      <ArxControlRaised symbol="xmark" data-arx="extension-popup:close" />
    </header>

    <div class="popup__page" :style="{ height: `${popup.h}px` }">
      <template v-if="popup.page.kind === 'translate'">
        <div class="translate">
          <small>Translate text</small>
          <span class="translate__field" :class="{ 'is-focused': popup.key }" data-arx="extension-popup:field">
            <span v-if="popup.page.text">{{ popup.page.text }}</span><i v-if="popup.key" /><em v-if="!popup.page.text">Enter text</em>
          </span>
          <span class="translate__row"><em>Detect language</em><ArxSymbol name="arrow.right" weight="medium" /><em>English</em><b>Translate</b></span>
        </div>
      </template>

      <template v-else-if="popup.page.kind === 'locked'">
        <div class="locked">
          <i :style="{ background: popup.color }">{{ popup.name[0] }}</i>
          <b>{{ popup.name }} is locked</b>
          <span data-arx="vault:unlock">Unlock</span>
        </div>
      </template>

      <template v-else>
        <div class="vault">
          <span class="vault__search" data-arx="extension-popup:field"><ArxSymbol name="magnifyingglass" weight="medium" /><i v-if="popup.key" /><em>Search</em></span>
          <div class="vault__list">
            <span
              v-for="(login, index) in popup.page.logins"
              :key="login.site"
              class="vault__row"
              :class="{ 'is-on': index === popup.page.selected }"
              :data-arx="`vault:${login.site}`"
            ><i :style="{ background: login.color }">{{ login.site[0] }}</i><span><b>{{ login.site }}</b><small>{{ login.user }}</small></span></span>
          </div>
          <div v-if="popup.page.logins[popup.page.selected]" class="vault__detail">
            <span class="vault__line"><small>username</small><span>{{ popup.page.logins[popup.page.selected]!.user }}</span></span>
            <span class="vault__line">
              <small>password</small><span class="vault__dots">••••••••••••</span>
              <b :class="{ 'is-done': popup.page.copied }" data-arx="vault:copy"><ArxSymbol :name="popup.page.copied ? 'checkmark' : 'doc.on.doc'" weight="medium" />{{ popup.page.copied ? 'Copied' : 'Copy' }}</b>
            </span>
          </div>
        </div>
      </template>
    </div>
  </section>
</template>

<style scoped>
/* The window: a titled panel with its title bar clear and its buttons hidden, in the
   window background's color. Quieter while another window has the keyboard. */
.popup {
  --popup-chrome: #fff;
  --popup-label: rgb(0 0 0 / .85);
  --popup-quaternary: rgb(0 0 0 / .1);

  position: absolute;
  z-index: 3;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-radius: 16px;
  background: var(--popup-chrome);
  box-shadow: 0 0 0 .5px rgb(0 0 0 / .2), 0 10px 30px rgb(0 0 0 / .2);
  color: var(--popup-label);
  animation: popup-in .16s ease-out;
  transition: box-shadow .2s;
}

.popup.is-key {
  box-shadow: 0 0 0 .5px rgb(0 0 0 / .22), 0 22px 60px rgb(0 0 0 / .32);
}

:root[data-theme="dark"] .popup {
  --popup-chrome: rgb(30 30 30);
  --popup-label: rgb(255 255 255 / .85);
  --popup-quaternary: rgb(255 255 255 / .1);
  box-shadow: inset 0 0 0 .5px rgb(255 255 255 / .14), 0 0 0 .5px rgb(0 0 0 / .6), 0 10px 30px rgb(0 0 0 / .35);
}

:root[data-theme="dark"] .popup.is-key {
  box-shadow: inset 0 0 0 .5px rgb(255 255 255 / .14), 0 0 0 .5px rgb(0 0 0 / .6), 0 22px 60px rgb(0 0 0 / .5);
}

@keyframes popup-in {
  from { opacity: 0; transform: scale(.97); }
}

.popup__header {
  display: flex;
  flex: none;
  align-items: center;
  gap: 10px;
  box-sizing: border-box;
  height: 56px;
  padding: 0 14px;
}

/* ExtensionIconTile at 30: the icon fills five-eighths of a quiet tile. */
.popup__tile {
  display: grid;
  flex: none;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 8.4px;
  background: var(--popup-quaternary);
}

.popup__tile i {
  display: grid;
  place-items: center;
  width: 19px;
  height: 19px;
  border-radius: 4.75px;
  color: #fff;
  font-size: 11.5px;
  font-style: normal;
  font-weight: 700;
  line-height: 1;
}

.popup__header b {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  font-size: 15px;
  font-weight: 700;
  line-height: 19px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* On a white bar the raised tile keeps its own light gray. */
:root:not([data-theme="dark"]) .popup__header .raised {
  background: rgb(247 247 247);
}

/* The extension's page: a web page, light whatever Arx's appearance. */
.popup__page {
  --page-ink: #1f1f24;
  --page-dim: #6e6e78;
  --page-line: #dcdce2;
  --page-blue: #1a66d6;

  flex: none;
  box-sizing: border-box;
  overflow: hidden;
  background: #fff;
  color: var(--page-ink);
  font-size: 13px;
  line-height: 16px;
}

.popup__page em,
.popup__page i {
  font-style: normal;
}

.translate {
  display: grid;
  gap: 8px;
  padding: 12px 14px 14px;
}

.translate small {
  color: var(--page-dim);
  font-size: 11px;
  font-weight: 600;
  line-height: 14px;
}

.translate__field {
  display: flex;
  align-items: flex-start;
  box-sizing: border-box;
  height: 58px;
  padding: 8px 10px;
  border-radius: 8px;
  box-shadow: inset 0 0 0 1px var(--page-line);
  font-size: 14px;
  line-height: 18px;
}

.translate__field.is-focused {
  box-shadow: inset 0 0 0 1.5px var(--page-blue);
}

.translate__field i,
.vault__search i {
  flex: none;
  width: 1px;
  height: 17px;
  margin-left: 1px;
  background: var(--page-blue);
  animation: caret 1.1s steps(1) infinite;
}

.translate__field em,
.vault__search em {
  color: #9a9aa3;
}

.translate__row {
  display: flex;
  align-items: center;
  gap: 6px;
  color: var(--page-dim);
  font-size: 12px;
}

.translate__row .arx-symbol {
  font-size: 10px;
}

.translate__row b {
  margin-left: auto;
  padding: 5px 12px;
  border-radius: 7px;
  background: var(--page-blue);
  color: #fff;
  font-weight: 600;
}

.locked {
  display: grid;
  align-content: center;
  justify-items: center;
  gap: 10px;
  height: 100%;
}

.locked i {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  color: #fff;
  font-size: 18px;
  font-weight: 700;
}

.locked b {
  font-size: 14px;
  font-weight: 600;
}

.locked span {
  padding: 6px 16px;
  border-radius: 7px;
  background: var(--page-blue);
  color: #fff;
  font-size: 12px;
  font-weight: 600;
}

.vault {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.vault__search {
  display: flex;
  flex: none;
  align-items: center;
  gap: 6px;
  height: 32px;
  margin: 10px 10px 6px;
  padding: 0 10px;
  border-radius: 8px;
  background: #f1f1f4;
  color: var(--page-dim);
}

.vault__search .arx-symbol {
  font-size: 12px;
}

.vault__search i {
  height: 15px;
  margin: 0 -4px 0 0;
}

.vault__list {
  display: grid;
  gap: 2px;
  padding: 0 6px;
}

.vault__row {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 44px;
  padding: 0 8px;
  border-radius: 8px;
}

.vault__row.is-on {
  background: color-mix(in srgb, var(--page-blue) 12%, #fff);
}

.vault__row i {
  display: grid;
  flex: none;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: 7px;
  color: #fff;
  font-size: 14px;
  font-weight: 700;
}

.vault__row span {
  display: grid;
  min-width: 0;
}

.vault__row b {
  font-weight: 600;
}

.vault__row small {
  color: var(--page-dim);
  font-size: 11px;
  line-height: 14px;
}

.vault__detail {
  display: grid;
  margin: 8px 10px 10px;
  border-radius: 8px;
  box-shadow: inset 0 0 0 1px var(--page-line);
}

.vault__line {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 40px;
  padding: 0 10px;
}

.vault__line + .vault__line {
  box-shadow: inset 0 1px 0 var(--page-line);
}

.vault__line small {
  flex: none;
  width: 62px;
  color: var(--page-blue);
  font-size: 11px;
  line-height: 14px;
}

.vault__line > span {
  flex: 1;
  min-width: 0;
}

.vault__dots {
  letter-spacing: .08em;
}

.vault__line b {
  display: flex;
  flex: none;
  align-items: center;
  gap: 5px;
  height: 26px;
  padding: 0 10px;
  border-radius: 7px;
  background: #f1f1f4;
  font-size: 12px;
  font-weight: 600;
}

.vault__line b .arx-symbol {
  font-size: 11px;
}

.vault__line b.is-done {
  background: color-mix(in srgb, #2e9d6a 14%, #fff);
  color: #1f7a50;
}

@keyframes caret {
  50% { opacity: 0; }
}
</style>
