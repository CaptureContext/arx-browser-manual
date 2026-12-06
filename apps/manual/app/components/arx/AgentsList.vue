<script setup lang="ts">
import type { ArxAgentTab, ArxAgents, ArxWorld } from '~/utils/arxModel'

// The Agents list (SidebarAgentsList), a popover over the pill: each assistant's name with
// Stop, then its tabs, each with where it is and a dot that's the accent while the assistant
// acts on it. A background tab also has Show Preview, its live picture under the row, and
// Take Over. Targets are `agents-list`, `agents:stop:<name>`, `agents:preview:<tab>` and
// `agents:take-over:<tab>`.
const props = defineProps<{ world: ArxWorld, agents: ArxAgents }>()

const host = (id: string) => props.world.tabs[id]!.url.split('/')[0]
const place = (tab: ArxAgentTab) => `${host(tab.id)} · ${tab.background ? 'In the background' : 'In your spaces'}`
</script>

<template>
  <section class="list" data-arx="agents-list">
    <h3>Agents</h3>
    <div class="list__rows">
      <template v-for="client in agents.clients" :key="client.name">
        <header class="list__agent">
          <b>{{ client.name }}</b>
          <span class="list__button" :data-arx="`agents:stop:${client.name}`">Stop</span>
        </header>
        <div v-for="tab in client.tabs" :key="tab.id" class="list__tab" :class="{ 'is-previewing': agents.preview === tab.id }" :data-arx="`agents:tab:${tab.id}`">
          <div class="list__line">
            <i v-if="tab.needsYou" class="list__hand"><ArxSymbol name="hand.raised.fill" weight="semibold" /></i>
            <i v-else class="list__dot" :class="{ 'is-on': tab.driven }" />
            <span class="list__text">
              <b>{{ world.tabs[tab.id]!.title }}</b>
              <small>{{ place(tab) }}</small>
            </span>
            <template v-if="tab.background">
              <i class="list__eye" :data-arx="`agents:preview:${tab.id}`"><ArxSymbol :name="agents.preview === tab.id ? 'eye.fill' : 'eye'" /></i>
              <span class="list__button" :data-arx="`agents:take-over:${tab.id}`">Take Over</span>
            </template>
          </div>
          <div v-if="agents.preview === tab.id" class="list__picture" :class="{ 'is-loading': agents.previewLoading }">
            <span v-if="agents.previewLoading">Waiting for the page…</span>
            <div v-else class="list__page"><ArxPage :tab="world.tabs[tab.id]!" /></div>
          </div>
        </div>
      </template>
    </div>
  </section>
</template>

<style scoped>
/* A popover 320 wide, over the pill with its arrow on the pill's top edge. */
.list {
  position: absolute;
  bottom: calc(100% + 11px);
  left: 50%;
  z-index: 6;
  width: 320px;
  border-radius: 12px;
  background: var(--arx-command);
  box-shadow: 0 0 0 .5px var(--arx-hairline-strong), 0 12px 34px rgb(0 0 0 / .22);
  color: var(--arx-text);
  font-size: 13px;
  font-weight: 400;
  line-height: 16px;
  text-align: left;
  translate: -50%;
  white-space: normal;
}

.list::after {
  position: absolute;
  bottom: -6px;
  left: calc(50% - 6px);
  width: 12px;
  height: 12px;
  background: var(--arx-command);
  box-shadow: 1px 1px 0 -.5px var(--arx-hairline-strong);
  content: "";
  rotate: 45deg;
}

.list h3 {
  margin: 0;
  padding: 14px 16px 6px;
  color: inherit;
  font-size: 13px;
  font-weight: 700;
  line-height: 16px;
}

/* The list's inset is padding inside its scroll view; rows touch, 2 points of each row's own
   padding between their highlights. */
.list__rows {
  padding: 8px;
}

.list__agent {
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: space-between;
  padding: 8px 8px 4px;
}

.list__agent b {
  overflow: hidden;
  font-size: 12px;
  font-weight: 600;
  line-height: 15px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.list__tab {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 7px 8px;
}

/* A previewed row's highlight, a point in from the row's top and bottom. */
.list__tab::before {
  position: absolute;
  inset: 1px 0;
  border-radius: 8px;
  background: transparent;
  content: "";
}

.list__tab.is-previewing::before {
  background: color-mix(in srgb, var(--arx-text) 6%, transparent);
}

.list__line {
  position: relative;
  display: flex;
  gap: 8px;
  align-items: center;
}

/* Whether the assistant is acting on the tab: the accent while it is, a faint dot otherwise. */
.list__dot {
  flex: none;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: color-mix(in srgb, var(--arx-secondary) 25%, transparent);
  transition: background .2s;
}

.list__dot.is-on {
  background: var(--arx-accent);
}

.list__hand {
  display: grid;
  flex: none;
  place-items: center;
  width: 6px;
  color: rgb(255 149 0);
  font-size: 9px;
}

:root[data-theme="dark"] .list__hand {
  color: rgb(255 159 10);
}

.list__text {
  display: grid;
  flex: 1;
  gap: 1px;
  min-width: 0;
}

.list__text b,
.list__text small {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.list__text b {
  font-size: 12px;
  font-weight: 500;
  line-height: 15px;
}

.list__text small {
  color: var(--arx-secondary);
  font-size: 11px;
  line-height: 13px;
}

.list__eye {
  display: grid;
  flex: none;
  place-items: center;
  width: 22px;
  height: 22px;
}

/* A small raised control: 22 points high, its corner three eighths of that. */
.list__button {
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
  font-weight: 400;
  white-space: nowrap;
}

:root[data-theme="dark"] .list__button {
  background: linear-gradient(rgb(255 255 255 / .055), rgb(255 255 255 / .0375)), rgb(60 60 64 / .74);
  box-shadow: inset 0 0 0 .5px rgb(255 255 255 / .06), inset 0 1px 0 rgb(255 255 255 / .16), 0 2px 10px rgb(0 0 0 / .3);
}

/* The live picture: the page at its 1280 by 800 viewport, fitted to the row's width, its
   corners 2 points tighter than the row's, with a hairline. */
.list__picture {
  position: relative;
  overflow: hidden;
  width: 288px;
  height: 180px;
  border-radius: 6px;
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--arx-text) 10%, transparent);
}

.list__picture.is-loading {
  display: grid;
  place-items: center;
  height: 120px;
  color: var(--arx-secondary);
  font-size: 11px;
}

.list__page {
  position: absolute;
  top: 0;
  left: 0;
  width: 1280px;
  height: 800px;
  transform: scale(.225);
  transform-origin: 0 0;
}

.list__picture::after {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--arx-text) 10%, transparent);
  content: "";
}
</style>
