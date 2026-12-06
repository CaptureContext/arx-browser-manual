<script setup lang="ts">
import type { ArxWorld } from '~/utils/arxModel'
import { WINDOW } from '~/utils/arxScene'

// What macOS draws on the screen around an Arx window: the menu bar along its top, with
// Arx's menus, and a help tag. The stage draws the window at 88% of its own width
// (ArxStage), so the screen reaches 6% past the window on every side. Points here are the
// window's: the menu bar is above y = 0, and a help tag can hang below the window's foot.
const props = defineProps<{ world: ArxWorld }>()

const SHARE = .88
const margin = { x: (WINDOW.width / SHARE - WINDOW.width) / 2, y: (WINDOW.height / SHARE - WINDOW.height) / 2 }
const frame = { left: `${-margin.x}px`, top: `${-margin.y}px`, width: `${WINDOW.width / SHARE}px`, height: `${WINDOW.height / SHARE}px` }

// Arx's menu bar (BrowserCommands.makeMainMenu), after the Apple menu and the app's own.
const titles = ['File', 'Edit', 'View', 'Spaces', 'Tabs', 'Archive', 'Window', 'Help']

// A menu drops from its title's left edge, just under the bar.
const app = ref<HTMLElement>()
const menu = computed(() => {
  const bar = props.world.menuBar
  if (!bar?.open) return null
  return { x: app.value?.offsetLeft ?? 44, y: 27, items: bar.items, highlighted: bar.highlighted }
})
</script>

<template>
  <div class="screen" :style="frame">
    <template v-if="world.menuBar">
      <div class="menubar">
        <span class="menubar__apple"><ArxSymbol name="apple.logo" /></span>
        <b ref="app" class="menubar__title" :class="{ 'is-open': world.menuBar.open }">Arx</b>
        <span v-for="title in titles" :key="title" class="menubar__title">{{ title }}</span>
      </div>
      <ArxMenu v-if="menu" :menu="menu" />
    </template>
    <Transition name="tag">
      <span v-if="world.helpTag" class="help-tag" :style="{ left: `${world.helpTag.x + margin.x}px`, top: `${world.helpTag.y + margin.y}px` }">{{ world.helpTag.text }}</span>
    </Transition>
  </div>
</template>

<style scoped>
.screen {
  position: absolute;
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, system-ui, sans-serif;
  pointer-events: none;
}

/* The menu bar: 24 points of the desktop's own material, the titles in the system's 13-point
   font with the app's name bold, each 9 points in from its neighbours. */
.menubar {
  --bar-ink: rgb(0 0 0 / .86);
  --bar-open: rgb(0 0 0 / .1);
  position: absolute;
  top: 0;
  right: 0;
  left: 0;
  display: flex;
  align-items: center;
  height: 24px;
  padding: 0 6px;
  background: rgb(255 255 255 / .36);
  color: var(--bar-ink);
  font-size: 13px;
  line-height: 16px;
  backdrop-filter: blur(24px) saturate(1.4);
}

:root[data-theme="dark"] .menubar {
  --bar-ink: rgb(255 255 255 / .92);
  --bar-open: rgb(255 255 255 / .18);
  background: rgb(0 0 0 / .24);
}

.menubar__apple {
  display: grid;
  place-items: center;
  width: 38px;
  height: 24px;
  font-size: 15px;
}

.menubar__title {
  display: grid;
  place-items: center;
  height: 22px;
  padding: 0 9px;
  border-radius: 5px;
  font-weight: 400;
}

b.menubar__title {
  font-weight: 700;
}

.menubar__title.is-open {
  background: var(--bar-open);
}

/* A help tag: the system's 11-point text on its own small panel, under the pointer. */
.help-tag {
  position: absolute;
  padding: 3px 6px 4px;
  border-radius: 5px;
  background: rgb(242 242 242);
  box-shadow: 0 0 0 .5px rgb(0 0 0 / .18), 0 3px 10px rgb(0 0 0 / .16);
  color: rgb(0 0 0 / .85);
  font-size: 11px;
  line-height: 14px;
  white-space: nowrap;
}

:root[data-theme="dark"] .help-tag {
  background: rgb(46 46 48);
  box-shadow: inset 0 0 0 .5px rgb(255 255 255 / .16), 0 0 0 .5px rgb(0 0 0 / .5), 0 3px 10px rgb(0 0 0 / .3);
  color: rgb(255 255 255 / .85);
}

/* It fades in and out, as the system's does. */
.tag-enter-active {
  transition: opacity .12s ease-out;
}

.tag-leave-active {
  transition: opacity .2s ease-in;
}

.tag-enter-from,
.tag-leave-to {
  opacity: 0;
}
</style>
