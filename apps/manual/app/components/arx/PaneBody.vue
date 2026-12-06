<script setup lang="ts">
import type { ArxWorld } from '~/utils/arxModel'

// What a page card holds: the developer header on a local page with developer mode
// on (or a split pane's own header), the page, and DevTools docked beside it.
const props = defineProps<{ world: ArxWorld, id: string, pane?: boolean }>()
const tab = computed(() => props.world.tabs[props.id]!)
const developer = computed(() => props.world.developerMode && tab.value.local)
const devtools = computed(() => props.world.devtools?.tab === props.id ? props.world.devtools : null)
// A pane's address reads as PaneAddress splits it: the host, then the rest of it, dimmer.
const address = computed(() => {
  const [, host = tab.value.url, rest = ''] = tab.value.url.match(/^([^/:?#]+)(.*)$/) ?? []
  return { host, rest }
})
</script>

<template>
  <div class="body">
    <header v-if="developer" class="dev-header" data-arx="dev-header">
      <span class="tool is-glyph"><ArxSymbol name="arx.siteMenu" /></span>
      <code>http://{{ tab.url }}{{ tab.url.includes('/') ? '' : '/' }}</code>
      <span class="tool is-glyph" data-arx="dev:copy"><ArxSymbol name="arx.link" /></span>
      <span class="tool" data-arx="dev:capture"><ArxSymbol name="camera.viewfinder" weight="medium" /></span>
      <span class="tool" data-arx="dev:devtools"><ArxSymbol name="hammer" weight="medium" /></span>
      <span class="tool" data-arx="dev:console"><ArxSymbol name="terminal" weight="medium" /></span>
      <span class="tool" data-arx="dev:network"><ArxSymbol name="network" weight="medium" /></span>
      <span class="tool" data-arx="dev:inspect"><ArxSymbol name="scope" weight="medium" /></span>
      <span class="tool" data-arx="dev:split"><ArxSymbol name="rectangle.split.2x1" weight="medium" /></span>
      <span v-if="pane" class="tool" :data-arx="`pane-close:${id}`"><ArxSymbol name="xmark" weight="medium" /></span>
    </header>
    <header v-else-if="pane" class="pane-header">
      <span class="pane-header__side">
        <span class="tool is-off"><ArxSymbol name="arrow.left" weight="medium" /></span>
        <span class="tool is-off"><ArxSymbol name="arrow.right" weight="medium" /></span>
      </span>
      <span class="pane-header__address"><b>{{ address.host }}</b>{{ address.rest }}</span>
      <span class="pane-header__side is-trailing">
        <span class="tool is-glyph"><ArxSymbol name="arx.link" /></span>
        <span class="tool is-glyph"><ArxSymbol name="arx.siteMenu" /></span>
        <span class="tool" :data-arx="`pane-close:${id}`"><ArxSymbol name="xmark" weight="medium" /></span>
      </span>
    </header>
    <div class="body__row" :class="{ 'is-bottom': devtools?.dock === 'bottom' }">
      <div class="body__page"><ArxPage :tab="tab" /></div>
      <template v-if="devtools && devtools.dock !== 'window'">
        <span class="body__divider" data-arx="devtools-divider" />
        <ArxDevTools :devtools="devtools" :style="devtools.dock === 'bottom' ? { width: 'auto', height: '45%' } : { width: `${devtools.width ?? 400}px` }" />
      </template>
    </div>
  </div>
</template>

<style scoped>
.body {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
}

/* Both headers are a row of 28-point toolbar buttons 2 apart, 4 from the card's edges, on
   the page card's own background (PaneHeader in BrowserMetrics). */
.dev-header,
.pane-header {
  display: flex;
  flex: none;
  align-items: center;
  padding: 0 4px;
  background: var(--arx-page-top);
  color: var(--arx-secondary);
}

.dev-header {
  gap: 2px;
  height: 36px;
}

.pane-header {
  height: 30px;
}

/* A 12-point medium symbol. Arx's own glyphs (the link, the site menu) are drawn at that
   point size too, which makes them 18 points square. */
.tool {
  display: grid;
  flex: none;
  place-items: center;
  width: 28px;
  height: 28px;
  font-size: 12px;
}

/* Back and Forward with nowhere to go. */
.tool.is-off {
  opacity: .35;
}

/* The whole address in monospace, a point smaller than a pane's host. */
.dev-header code {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  padding: 0 4px;
  color: var(--arx-text);
  font: 12px ui-monospace, "SF Mono", Menlo, monospace;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Equal flexible sides keep the address centered in the pane. */
.pane-header__side {
  display: flex;
  flex: 1 1 0;
  gap: 2px;
  min-width: 0;
}

.pane-header__side.is-trailing {
  justify-content: flex-end;
}

.pane-header__address {
  overflow: hidden;
  font-size: 13px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.pane-header__address b {
  color: var(--arx-text);
  font-weight: 400;
}

.body__row {
  position: relative;
  display: flex;
  flex: 1;
  min-height: 0;
}

.body__row.is-bottom {
  flex-direction: column;
}

.body__divider {
  flex: none;
  width: 1px;
  background: #d0d7de;
}

.is-bottom .body__divider {
  width: auto;
  height: 1px;
}

.body__page {
  position: relative;
  flex: 1;
  min-width: 0;
}
</style>
