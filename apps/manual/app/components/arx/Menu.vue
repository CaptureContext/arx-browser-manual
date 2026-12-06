<script setup lang="ts">
import type { ArxMenu, ArxMenuItem } from '~/utils/arxModel'

// A macOS menu, as Arx's context menus are: text only, drawn by the system. An optional
// submenu opens beside the highlighted item, its first item level with it.
const props = defineProps<{ menu: ArxMenu }>()

// macOS keeps a column for checkmarks only in a menu that has one.
const checks = (items: ArxMenuItem[]) => items.some(item => item.checked)
// An item is 24 points tall and a separator 11 (NSMenu's own sizes).
const subTop = computed(() => props.menu.items
  .slice(0, props.menu.highlighted ?? 0)
  .reduce((sum, item) => sum + (item.separator ? 11 : 24), 0))
</script>

<template>
  <div class="menus" :style="{ left: `${menu.x}px`, top: `${menu.y}px` }">
    <ul class="menu" :class="{ 'has-checks': checks(menu.items) }">
      <template v-for="(item, index) in menu.items" :key="index">
        <li v-if="item.separator" class="menu__separator" />
        <li v-else class="menu__item" :class="{ 'is-on': menu.highlighted === index, 'is-danger': item.danger, 'is-disabled': item.disabled, 'is-bold': item.bold, 'is-header': item.header }" :data-arx="`menu:${item.label}`">
          <span class="menu__check"><ArxSymbol v-if="item.checked" name="checkmark" weight="semibold" /></span>
          <span class="menu__label">{{ item.label }}</span>
          <span v-if="item.shortcut" class="menu__shortcut">{{ item.shortcut }}</span>
          <span v-if="item.submenu" class="menu__more"><ArxSymbol name="chevron.right" weight="semibold" /></span>
        </li>
      </template>
    </ul>
    <ul v-if="menu.sub" class="menu is-sub" :class="{ 'has-checks': checks(menu.sub.items) }" :style="{ top: `${subTop}px` }">
      <li v-for="(item, index) in menu.sub.items" :key="index" class="menu__item" :class="{ 'is-on': menu.sub.highlighted === index }" :data-arx="`submenu:${item.label}`">
        <span class="menu__check"><ArxSymbol v-if="item.checked" name="checkmark" weight="semibold" /></span>
        <span class="menu__label">{{ item.label }}</span>
      </li>
    </ul>
  </div>
</template>

<style scoped>
/* The system's colors for a menu: label, tertiary label (disabled items, key equivalents
   and the submenu arrow), separator, and the selection, which is the default blue accent
   because Arx sets none of its own for menus. */
.menus {
  --menu-label: rgb(0 0 0 / .85);
  --menu-dim: rgb(0 0 0 / .26);
  --menu-line: rgb(0 0 0 / .1);
  --menu-edge: 0 0 0 .5px rgb(0 0 0 / .14);
  --menu-selection: rgb(0 100 225);
  --menu-red: rgb(255 56 60);
  position: absolute;
  /* Over everything in the window, an assistant's card at the page's foot included. */
  z-index: 6;
  display: flex;
  align-items: flex-start;
  animation: menu-in .12s ease-out;
}

:root[data-theme="dark"] .menus {
  --menu-label: rgb(255 255 255 / .85);
  --menu-dim: rgb(255 255 255 / .25);
  --menu-line: rgb(255 255 255 / .12);
  --menu-edge: inset 0 0 0 .5px rgb(255 255 255 / .16), 0 0 0 .5px rgb(0 0 0 / .5);
  --menu-selection: rgb(0 89 209);
  --menu-red: rgb(255 66 69);
}

/* 5 points of padding round 24-point items; the selection is inset by that padding, its
   corners concentric with the menu's. */
.menu {
  position: relative;
  min-width: 190px;
  margin: 0;
  padding: 5px;
  border-radius: 13px;
  background: var(--arx-menu);
  box-shadow: var(--menu-edge), 0 10px 28px rgb(0 0 0 / .22), 0 2px 6px rgb(0 0 0 / .08);
  backdrop-filter: blur(30px) saturate(1.6);
  color: var(--menu-label);
  font-size: 13px;
  line-height: 16px;
  list-style: none;
}

.menu.is-sub {
  min-width: 140px;
}

.menu__item {
  display: flex;
  align-items: center;
  height: 24px;
  padding: 0 11px;
  border-radius: 8px;
  white-space: nowrap;
}

.menu__item.is-on {
  background: var(--menu-selection);
  color: #fff;
}

.menu__item.is-danger {
  color: var(--menu-red);
}

.menu__item.is-disabled {
  color: var(--menu-dim);
}

.menu__item.is-danger.is-on {
  color: #fff;
}

/* A section's title is a row of the same height in the small semibold system font, in the
   secondary label color. */
.menu__item.is-header {
  color: rgb(0 0 0 / .5);
  font-size: 11px;
  font-weight: 600;
}

:root[data-theme="dark"] .menu__item.is-header {
  color: rgb(255 255 255 / .55);
}

.menu__check {
  display: none;
  width: 14px;
  font-size: 10px;
}

.has-checks > .menu__item > .menu__check {
  display: flex;
  align-items: center;
}

.menu__label {
  flex: 1;
}

.menu__item.is-bold .menu__label {
  font-weight: 600;
}

.menu__shortcut {
  margin-left: 24px;
  color: var(--menu-dim);
}

.menu__more {
  display: grid;
  place-items: center;
  margin-left: 22px;
  color: var(--menu-dim);
  font-size: 9px;
}

.menu__item.is-on .menu__shortcut,
.menu__item.is-on .menu__more {
  color: #fff;
}

.menu__separator {
  height: 1px;
  margin: 5px 11px;
  background: var(--menu-line);
}

@keyframes menu-in {
  from { opacity: 0; }
}
</style>
