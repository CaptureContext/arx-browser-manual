<script setup lang="ts">
import type { ArxIcon, ArxItem, ArxWorld } from '~/utils/arxModel'
import { ACCENTS, selectedIn } from '~/utils/arxModel'

// Arx's sidebar, 286 points wide: the toolbar row, the URL bar, then one page per space
// (Favorites, the space's pinned items and open tabs), and the footer with the Library
// button and the space picker. Sizes are BrowserMetrics', in points.
const props = defineProps<{ world: ArxWorld }>()

const current = computed(() => props.world.spaces[Math.round(props.world.space)]!)
const selected = computed(() => selectedIn(props.world, current.value))
const address = computed(() => {
  const id = props.world.commandBar ? null : selected.value
  const url = id ? props.world.tabs[id]?.url ?? '' : ''
  return props.world.fullUrl ? `https://${url}` : url.split('/')[0]
})

// A space's accent: its own, else its profile's, else the one chosen for all of Arx.
function accent(space: { id: string, profile: string }) {
  const { global, profiles, spaces } = props.world.look.accent
  const name = spaces[space.id] ?? profiles[space.profile] ?? global
  return name ? { '--arx-accent': ACCENTS[name] } : {}
}

// The open Favorite's ring is in its site's color.
function ring(icon: ArxIcon) {
  return icon.kind === 'letter' ? icon.bg : icon.kind === 'brand' ? icon.color : undefined
}

// Whether a folder holds a tab, at any depth: closed around the selected one, it shows dots.
function holds(item: ArxItem, id: string | null | undefined): boolean {
  return item.type === 'folder' ? item.children.some(child => holds(child, id)) : item.id === id
}

interface Row { item: ArxItem, depth: number }
function rows(items: ArxItem[], depth = 0): Row[] {
  return items.flatMap(item => item.type === 'folder' && item.open
    ? [{ item, depth }, ...rows(item.children, depth + 1)]
    : [{ item, depth }])
}
</script>

<template>
  <aside class="sidebar">
    <div class="toolbar">
      <span class="lights"><i /><i /><i /></span>
      <span class="tool"><ArxSymbol name="sidebar.left" /></span>
      <span class="badge"><ArxSymbol name="arx.face" /><span>{{ current.profile }}</span></span>
      <span class="tool is-dim"><ArxSymbol name="arrow.left" /></span>
      <span class="tool is-dim"><ArxSymbol name="arrow.right" /></span>
      <span class="tool"><ArxSymbol name="arrow.clockwise" /></span>
    </div>

    <div class="address" data-arx="address">
      <span v-if="address" class="address__text"><span>{{ address }}</span><small v-if="world.addressNote" data-arx="address-note">{{ world.addressNote }}</small></span>
      <span v-else class="address__placeholder"><ArxSymbol name="magnifyingglass" weight="medium" />Search or Enter URL…</span>
      <span v-if="address" class="address__actions">
        <span v-if="world.reader" class="is-reading" data-arx="reader-button"><ArxSymbol name="doc.plaintext.fill" /></span>
        <span v-else-if="world.readerButton" data-arx="reader-button"><ArxSymbol name="doc.plaintext" /></span>
        <span data-arx="copy-url"><ArxSymbol :name="world.copiedUrl ? 'checkmark' : 'arx.link'" /></span>
        <span data-arx="site-info"><ArxSymbol name="arx.siteMenu" /></span>
      </span>
    </div>

    <div class="pager">
      <div class="pages" :class="{ 'is-tracked': world.spaceMove }" :style="{ transform: `translateX(${-world.space * 286}px)` }">
        <section v-for="space in world.spaces" :key="space.id" class="page" :style="accent(space)" :data-arx="`page:${space.id}`">
          <div v-if="space.favorites.length" class="favorites" :style="{ gridTemplateColumns: `repeat(${Math.min(4, space.favorites.length)}, 1fr)` }">
            <span
              v-for="id in space.favorites"
              :key="id"
              class="tile"
              :class="{ 'is-selected': selectedIn(world, space) === id, 'is-lifted': world.tileDrag && space.favorites[world.tileDrag.index] === id }"
              :style="{ '--ring': ring(world.tabs[id]!.icon) }"
              :data-arx="`fav:${id}`"
            >
              <ArxFavicon :icon="world.tabs[id]!.icon" />
            </span>
          </div>
          <div v-else class="favorites-empty" :class="{ 'is-targeted': world.drag && space.id === current.id }" data-arx="favorites-empty">
            <ArxSymbol name="star.circle.fill" class="favorites-empty__star" />
            <strong>Drag to add Favorites</strong>
            <span>Favorites keep your most used sites and apps close</span>
            <i class="favorites-empty__dismiss"><ArxSymbol name="xmark" weight="bold" /></i>
          </div>

          <div class="space-header" :class="{ 'is-hovered': world.hovered === `space-header:${space.id}` }" :data-arx="`space-header:${space.id}`">
            <span class="space-header__icon"><ArxSymbol :name="space.icon" weight="semibold" /></span><span>{{ space.name }}</span>
            <span class="space-header__more"><ArxSymbol name="ellipsis" /></span>
          </div>

          <TransitionGroup name="tabs" tag="div" class="rows">
          <template v-for="{ item, depth } in rows(space.pinned)" :key="item.id">
            <div
              v-if="item.type === 'folder'"
              class="row is-folder"
              :class="{ 'is-hovered': world.hovered === `folder:${item.id}` }"
              :style="{ paddingLeft: `${10 + depth * 17}px` }"
              :data-arx="`folder:${item.id}`"
            >
              <ArxFolderIcon :open="item.open" :dots="!item.open && holds(item, selectedIn(world, space))" />
              <span v-if="world.renaming?.id === item.id" class="row__rename" :data-arx="`rename:${item.id}`">{{ world.renaming.text }}<i /></span>
              <span v-else class="row__title">{{ item.name }}</span>
            </div>
            <div
              v-else
              class="row"
              :class="{ 'is-selected': selectedIn(world, space) === item.id, 'is-hovered': world.hovered === `tab:${item.id}`, 'is-dragged': world.drag?.id === item.id }"
              :style="{ paddingLeft: `${10 + depth * 17}px` }"
              :data-arx="`tab:${item.id}`"
            >
              <ArxFavicon :icon="world.tabs[item.id]!.icon" />
              <span class="row__title">{{ world.tabs[item.id]!.title }}</span>
              <ArxSidebarAgentBadge :world="world" :id="item.id" />
              <ArxSpeaker :world="world" :id="item.id" />
            </div>
          </template>
          </TransitionGroup>

          <div class="divider" :data-arx="`clear:${space.id}`">
            <i /><span v-if="space.open.length"><ArxSymbol name="arrow.down" weight="medium" />Clear</span>
          </div>
          <div class="row is-new"><span class="row__plus"><ArxSymbol name="plus" weight="medium" /></span><span class="row__title">New Tab</span></div>

          <TransitionGroup name="tabs" tag="div" class="rows">
          <template v-for="id in space.open" :key="id">
            <div
              v-if="world.split && world.split.panes.includes(id) && world.split.panes[0] === id && space.id === current.id"
              class="row is-split is-selected"
              :data-arx="`tab:${id}`"
            >
              <span v-for="pane in world.split.panes" :key="pane" class="split-half" :data-arx="`split-half:${pane}`">
                <ArxFavicon :icon="world.tabs[pane]!.icon" />
                <span class="row__title">{{ world.tabs[pane]!.title }}</span>
              </span>
            </div>
            <div
              v-else-if="!(world.split && world.split.panes[1] === id && space.id === current.id)"
              class="row"
              :class="{
                'is-selected': selectedIn(world, space) === id,
                'is-hovered': world.hovered === `tab:${id}`,
                'is-local': world.tabs[id]!.local,
                'is-dragged': world.drag?.id === id,
              }"
              :data-arx="`tab:${id}`"
            >
              <span class="row__icon"><ArxFavicon :icon="world.tabs[id]!.icon" /><i v-if="world.tabs[id]!.webkit"><ArxSymbol name="safari.fill" /></i></span>
              <span class="row__text">
                <span class="row__title">{{ world.tabs[id]!.title }}</span>
                <small v-if="world.tabs[id]!.local">{{ world.tabs[id]!.url }}</small>
              </span>
              <ArxSidebarAgentBadge :world="world" :id="id" />
              <ArxSpeaker :world="world" :id="id" />
              <span v-if="world.hovered === `tab:${id}`" class="row__close" :data-arx="`close:${id}`"><i /><i /></span>
            </div>
          </template>
          </TransitionGroup>
        </section>
      </div>
    </div>

    <div class="footer">
      <!-- While files download, the Library button is a downloads button: water fills its tile,
           then a check shows as the last one finishes. -->
      <span v-if="world.downloading" class="footer__downloads" :class="{ 'is-done': world.downloading.done }" data-arx="library">
        <i class="footer__water" :style="{ height: `${Math.max(world.downloading.level, .08) * 100}%` }"><b /></i>
        <ArxSymbol :name="world.downloading.done ? 'checkmark.circle' : 'arrow.down.circle'" weight="medium" />
      </span>
      <span v-else class="footer__library" data-arx="library"><ArxSymbol name="archivebox" weight="medium" /></span>
      <span class="footer__spaces">
        <span
          v-for="(space, index) in world.spaces"
          :key="space.id"
          class="footer__space"
          :class="{ 'is-on': Math.round(world.space) === index }"
          :data-arx="`space:${space.id}`"
        ><ArxSymbol :name="space.icon" weight="medium" /></span>
      </span>
      <span v-if="world.update" class="footer__update" :class="{ 'is-hovered': world.update.hovered, 'is-pressed': world.update.pressed }" data-arx="update">Update</span>
      <ArxAgentsPill :world="world" />
      <span class="footer__new"><ArxSymbol name="plus" weight="medium" /></span>
    </div>
  </aside>
</template>

<style scoped>
.sidebar {
  position: absolute;
  inset: 0 auto 0 0;
  display: flex;
  flex-direction: column;
  width: 286px;
  color: var(--arx-text);
  /* Hiding and showing the sidebar is a quarter of a second, smooth. */
  transition: transform .24s cubic-bezier(.4, 0, .2, 1), opacity .2s;
}

.toolbar {
  display: flex;
  align-items: center;
  gap: 2px;
  height: 40px;
  padding: 0 8px 0 12px;
}

/* The window's own buttons: 14 points across, 22 from one to the next. */
.lights {
  display: flex;
  gap: 8px;
  width: 64px;
}

.lights i {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: #ff5f57;
  box-shadow: inset 0 0 0 .5px rgb(0 0 0 / .12);
}

.lights i:nth-child(2) { background: #febc2e; }
.lights i:nth-child(3) { background: #28c840; }

.tool {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: 7.84px;
  color: var(--arx-secondary);
  font-size: 16px;
}

.tool.is-dim {
  opacity: .35;
}

/* The profile's badge: its face and its name. */
.badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 24px;
  min-width: 48px;
  max-width: 140px;
  margin-right: auto;
  padding: 0 8px 0 6px;
  overflow: hidden;
  color: var(--arx-secondary);
  font-size: 12px;
  white-space: nowrap;
}

.address {
  display: flex;
  flex: none;
  align-items: center;
  height: 36px;
  margin: 0 8px;
  padding: 0 4px 0 10px;
  border-radius: 12.32px;
  background: var(--arx-control);
  box-shadow: inset 0 0 0 .5px var(--arx-hairline);
  color: color-mix(in srgb, var(--arx-text) 85%, transparent);
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  overflow: hidden;
}

.address__text {
  display: grid;
  min-width: 0;
  line-height: 1.15;
}

.address__text small {
  color: color-mix(in srgb, var(--arx-text) 55%, transparent);
  font-size: 10px;
  font-weight: 500;
}

.address__placeholder {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: color-mix(in srgb, var(--arx-text) 55%, transparent);
}

.address__placeholder .arx-symbol {
  font-size: 12px;
}

/* Reading mode, Copy Link and the site menu: 28-point buttons, 26 from one to the next. */
.address__actions {
  display: inline-flex;
  margin-left: auto;
  padding-left: 6px;
  color: var(--arx-secondary);
  font-size: 15px;
}

.address__actions > span {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
}

.address__actions > span + span {
  margin-left: -2px;
}

.address__actions .is-reading {
  color: var(--arx-accent);
}

.pager {
  position: relative;
  flex: 1;
  overflow: hidden;
}

.pages {
  display: flex;
  height: 100%;
  transition: transform .5s cubic-bezier(.25, .8, .25, 1);
}

/* While the page area moves with it, the track is placed frame by frame: `world.space` is
   where the fingers or the landing spring have it. */
.pages.is-tracked {
  transition: none;
}

.page {
  flex: none;
  width: 286px;
  padding: 8px 8px 0;
}

.favorites {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  margin-bottom: 10px;
}

.tile {
  display: grid;
  place-items: center;
  height: 44px;
  border-radius: 12.32px;
  background: var(--arx-control);
  box-shadow: inset 0 0 0 .5px var(--arx-hairline);
  transition: background .12s ease-out;
}

/* The open Favorite: the selection's fill and a thin ring in its site's color. */
.tile.is-selected {
  background: var(--arx-selected-tile);
  box-shadow: inset 0 0 0 1px var(--ring, color-mix(in srgb, var(--arx-text) 30%, transparent));
}

.tile.is-lifted {
  opacity: .25;
}

.favorites-empty {
  position: relative;
  display: grid;
  justify-items: center;
  gap: 4px;
  margin-bottom: 10px;
  padding: 13px 19px;
  border-radius: 12.32px;
  border: 1px dashed color-mix(in srgb, var(--arx-secondary) 45%, transparent);
  color: var(--arx-secondary);
  font-size: 11px;
  line-height: 1.25;
  text-align: center;
}

/* A drag over the card only adds the accent highlight; its size stays. */
.favorites-empty.is-targeted {
  border-style: solid;
  border-color: var(--arx-accent);
  box-shadow: inset 0 0 0 .5px var(--arx-accent);
  background: color-mix(in srgb, var(--arx-accent) 8%, transparent);
}

.favorites-empty.is-targeted > :not(i) {
  opacity: .55;
}

.favorites-empty__star {
  margin-bottom: 2px;
  color: var(--arx-accent);
  font-size: 18px;
}

.favorites-empty strong {
  color: var(--arx-text);
  font-size: 13px;
  font-weight: 600;
}

.favorites-empty__dismiss {
  position: absolute;
  top: 6px;
  right: 6px;
  display: grid;
  place-items: center;
  width: 18px;
  height: 18px;
  font-size: 9px;
}

.space-header {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 28px;
  margin-bottom: 4px;
  padding: 0 6px 0 10px;
  border-radius: 12px;
  color: var(--arx-secondary);
  font-size: 12px;
  font-weight: 600;
}

.space-header.is-hovered {
  background: var(--arx-hover);
}

.space-header__icon {
  display: grid;
  place-items: center;
  width: 16px;
  font-size: 11px;
}

/* The space's menu shows only under the pointer. */
.space-header__more {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  margin-left: auto;
  font-size: 13px;
  opacity: 0;
}

.space-header.is-hovered .space-header__more {
  opacity: 1;
}

.row {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 36px;
  margin-bottom: 5px;
  padding: 0 6px 0 10px;
  border-radius: 12px;
  font-size: 14px;
  transition: background .12s ease-out, box-shadow .12s ease-out, opacity .2s;
}

/* Rows move on a short spring that settles fast with a hint of overshoot: a new row grows
   in while the rows below make room, and a closed one folds away. */
.tabs-enter-active,
.tabs-leave-active {
  overflow: hidden;
  transition: height .3s cubic-bezier(.3, 1.08, .4, 1), margin-bottom .3s cubic-bezier(.3, 1.08, .4, 1), opacity .2s;
}

.tabs-enter-from,
.tabs-leave-to {
  height: 0;
  margin-bottom: 0;
  opacity: 0;
}

.row.is-hovered {
  background: var(--arx-row-hover);
}

/* Raised: the selection's fill with a close shadow, and a hairline since the chrome is see-through. */
.row.is-selected {
  background: var(--arx-selected);
  box-shadow: inset 0 0 0 .5px var(--arx-selected-edge), 0 1px 2.5px rgb(0 0 0 / .12);
}

.row.is-dragged {
  opacity: .35;
}

.row.is-folder {
  font-weight: 500;
}

.row.is-new {
  color: var(--arx-secondary);
}

.row__plus {
  display: grid;
  flex: none;
  place-items: center;
  width: 16px;
  height: 16px;
  font-size: 12px;
}

/* A tab on this computer: construction tape around its row, and its host under its title. */
.row.is-local {
  height: 38px;
  outline: 2.5px dashed #f2c500;
  outline-offset: -2px;
  box-shadow: inset 0 0 0 2.5px #1c1c1c;
  font-weight: 600;
}

.row.is-split {
  gap: 4px;
  padding: 0 3px;
}

.split-half {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 6px;
  min-width: 0;
  height: 30px;
  padding: 0 7px;
  border-radius: 9px;
  background: color-mix(in srgb, var(--arx-text) 6%, transparent);
}

.row__icon {
  position: relative;
  display: inline-grid;
  flex: none;
}

/* Shown in WebKit: a small compass at the corner of the tab's icon, white on blue, on a
   backing in the window's color. */
.row__icon i {
  position: absolute;
  right: -3px;
  bottom: -3px;
  display: grid;
  place-items: center;
  width: 10px;
  height: 10px;
  border-radius: 2.5px;
  background: var(--arx-window-top);
  color: #0a84ff;
  font-size: 8.2px;
}

.row__icon i::before {
  content: '';
  position: absolute;
  inset: 2px;
  border-radius: 50%;
  background: #fff;
}

.row__icon i .arx-symbol {
  position: relative;
}

.row__text {
  display: grid;
  flex: 1;
  min-width: 0;
}

.row > .row__title {
  flex: 1;
}

.row__text small {
  color: var(--arx-secondary);
  font-size: 10.5px;
  font-weight: 400;
  line-height: 1.1;
}

.row__title {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.row__rename {
  display: inline-flex;
  align-items: center;
  flex: 1;
  height: 24px;
  margin-left: -4px;
  padding: 0 6px;
  border-radius: 6px;
  background: var(--arx-selected);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--arx-accent) 55%, transparent);
  font-weight: 500;
}

.row__rename i {
  width: 1.5px;
  height: 15px;
  margin-left: 1px;
  background: var(--arx-accent);
  animation: blink 1s steps(1) infinite;
}

/* Close, under the pointer only: two capsules crossed. */
.row__close {
  position: relative;
  flex: none;
  width: 22px;
  height: 22px;
  margin-left: -4px;
  color: var(--arx-secondary);
}

.row__close i {
  position: absolute;
  top: 10.25px;
  left: 5.5px;
  width: 11px;
  height: 1.5px;
  border-radius: 1px;
  background: currentColor;
  transform: rotate(45deg);
}

.row__close i + i {
  transform: rotate(-45deg);
}

@keyframes blink {
  50% { opacity: 0; }
}

/* The line between pinned and open tabs, with Clear at its end. */
.divider {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 16px;
  margin: 5px 0 10px;
  padding: 0 10px;
  color: var(--arx-secondary);
  font-size: 11px;
  font-weight: 500;
}

.divider i {
  flex: 1;
  height: 1px;
  background: color-mix(in srgb, var(--arx-text) 12%, transparent);
}

.divider span {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.footer {
  display: flex;
  flex: none;
  align-items: center;
  gap: 8px;
  height: 36px;
  padding: 0 14px;
  color: var(--arx-secondary);
  font-size: 14px;
}

.footer__library {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
}

.footer__new {
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
}

/* The downloads button: water rises in a rounded tile behind the downloads symbol. */
.footer__downloads {
  position: relative;
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  overflow: hidden;
  border-radius: 7px;
  background: color-mix(in srgb, var(--arx-accent) 18%, transparent);
  color: var(--arx-text);
}

.footer__water {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  background: linear-gradient(color-mix(in srgb, var(--arx-accent) 34%, transparent), color-mix(in srgb, var(--arx-accent) 46%, transparent));
  transition: height .6s cubic-bezier(.3, .7, .2, 1);
}

/* The surface: a soft wave that drifts across the top of the water. */
.footer__water b {
  position: absolute;
  top: -3px;
  left: -26px;
  width: 78px;
  height: 6px;
  background: radial-gradient(7px 3px at 50% 100%, color-mix(in srgb, var(--arx-accent) 34%, transparent) 98%, transparent) 0 0 / 13px 6px repeat-x;
  animation: wave 1.6s linear infinite;
}

.footer__downloads.is-done .footer__water b {
  display: none;
}

.footer__downloads .arx-symbol {
  position: relative;
}

@keyframes wave {
  to { transform: translateX(13px); }
}

/* The space picker: a 26-point cell per space, the current one at full strength. */
.footer__spaces {
  display: flex;
  flex: 1;
  justify-content: center;
  gap: 12px;
}

.footer__space {
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  color: var(--arx-text);
  font-size: 12px;
  opacity: .45;
  transition: opacity .25s;
}

.footer__space.is-on {
  opacity: 1;
}

/* The Update pill (SidebarUpdateButton), beside + while an update waits: 22 high with 9 at
   each side, on the sidebar controls' fill and hairline, a little stronger hovered and pressed. */
.footer__update {
  display: grid;
  flex: none;
  place-items: center;
  height: 22px;
  padding: 0 9px;
  border-radius: 11px;
  background: color-mix(in srgb, var(--arx-text) 5.5%, transparent);
  box-shadow: inset 0 0 0 .5px color-mix(in srgb, var(--arx-text) 7%, transparent);
  color: var(--arx-text);
  font-size: 12px;
  font-weight: 600;
  line-height: 15px;
  transition: background-color .12s ease-out;
}

.footer__update.is-hovered {
  background: color-mix(in srgb, var(--arx-text) 9%, transparent);
}

.footer__update.is-pressed {
  background: color-mix(in srgb, var(--arx-text) 13%, transparent);
  transition-duration: .08s;
}
</style>
