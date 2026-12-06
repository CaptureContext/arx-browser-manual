<script setup lang="ts">
import type { ArxWorld } from '~/utils/arxModel'
import { speakerIcon } from '~/utils/arxModel'

// The Library in place of the sidebar: a 112-point rail of sections, and the selected
// section's panel beside it. The Spaces overview isn't drawn.
const props = defineProps<{ world: ArxWorld, library: NonNullable<ArxWorld['library']> }>()

const sections = [
  { id: 'media', label: 'Media', symbol: 'play.circle' },
  { id: 'downloads', label: 'Downloads', symbol: 'arrow.down.circle' },
  { id: 'history', label: 'History', symbol: 'clock.arrow.circlepath' },
  { id: 'spaces', label: 'Spaces', symbol: 'square.on.square' },
  { id: 'archive', label: 'Tab Archive', symbol: 'archivebox' },
]
// The panel is never empty: until a section is chosen the Library shows Downloads.
const section = computed(() => props.library.section ?? 'downloads')

// Archived tabs and downloads go under their age as RelativeDateTimeFormatter words it:
// "today", "yesterday", then "3 days ago".
function age(when: string) {
  const text = when.toLowerCase()
  if (text === 'yesterday' || /\b(days?|weeks?|months?|years?) ago$/.test(text)) return text
  return 'today'
}
const archive = computed(() => {
  const query = props.library.query.toLowerCase()
  const shown = props.library.archive.filter((item) => {
    const tab = props.world.tabs[item.id]!
    return !query || tab.title.toLowerCase().includes(query) || tab.url.includes(query)
  })
  return [...new Set(shown.map(item => age(item.when)))].map(title => ({ title, items: shown.filter(item => age(item.when) === title) }))
})
// History by day, newest first; every typed word must be in the title or the address.
const days = computed(() => {
  const words = props.library.query.toLowerCase().split(/\s+/).filter(Boolean)
  const shown = (props.library.history ?? []).filter(entry => words.every(word => `${entry.title} ${entry.address}`.toLowerCase().includes(word)))
  return [...new Set(shown.map(entry => entry.day))].map(day => ({ day, entries: shown.filter(entry => entry.day === day) }))
})
const site = (id: string) => props.world.tabs[id]!.url.split('/')[0]!.replace(/^www\./, '')
</script>

<template>
  <aside class="library">
    <span class="lights"><i /><i /><i /></span>
    <nav class="library__rail">
      <div class="library__tiles">
        <span
          v-for="item in sections"
          :key="item.id"
          class="library__tile"
          :class="{ 'is-on': section === item.id }"
          :data-arx="`library:${item.id}`"
        >
          <span class="library__glyph"><ArxSymbol :name="item.symbol" /></span>
          <small>{{ item.label }}</small>
        </span>
      </div>
      <div class="library__footer">
        <span class="library__exit" data-arx="library:exit"><ArxSymbol name="arrow.left" weight="medium" /></span>
      </div>
    </nav>

    <section v-if="section === 'archive'" class="library__panel">
      <div class="library__header">
        <div class="library__field" data-arx="library:search">
          <span class="library__lens"><ArxSymbol name="magnifyingglass" weight="medium" /></span>
          <span v-if="library.query" class="library__query">{{ library.query }}<i class="library__caret" /></span>
          <span v-else class="library__placeholder">Search Archive...</span>
        </div>
        <span class="library__menu is-pill"><span class="library__menu-glyph"><ArxSymbol name="line.3.horizontal.decrease.circle" weight="medium" /></span>Filter</span>
      </div>
      <template v-for="group in archive" :key="group.title">
        <p class="library__group">{{ group.title }}</p>
        <TransitionGroup name="row" tag="div" class="library__rows">
          <div
            v-for="item in group.items"
            :key="item.id"
            class="library__row"
            :class="{ 'is-hovered': world.hovered === `archived:${item.id}`, 'is-leaving': library.restoring === item.id }"
            :data-arx="`archived:${item.id}`"
          >
            <span class="library__icon"><ArxFavicon :icon="world.tabs[item.id]!.icon" :size="17" /></span>
            <span class="library__titles"><b>{{ world.tabs[item.id]!.title }}</b><small>{{ world.tabs[item.id]!.url }}</small></span>
            <!-- A click anywhere on the row restores the tab. -->
            <i class="library__target" :data-arx="`restore:${item.id}`" />
          </div>
        </TransitionGroup>
      </template>
      <!-- An empty archive says what comes here, and after how long: 6 hours unless the
           profile chose otherwise. -->
      <p v-if="!archive.length" class="library__empty">
        <template v-if="library.query">No Matching Tabs</template>
        <template v-else>No Archived Tabs<small>Tabs you close appear here, and so do tabs you haven’t looked at for 6 hours. Settings › Profiles sets how long.</small></template>
      </p>
    </section>

    <section v-else-if="section === 'history'" class="library__panel">
      <div class="library__header">
        <div class="library__field" data-arx="library:search">
          <span class="library__lens"><ArxSymbol name="magnifyingglass" weight="medium" /></span>
          <span v-if="library.query" class="library__query">{{ library.query }}<i class="library__caret" /></span>
          <span v-else class="library__placeholder">Search History</span>
        </div>
      </div>
      <div class="library__clip">
        <div class="library__scroll" :style="{ transform: `translateY(${-(library.scroll ?? 0)}px)` }">
          <template v-for="group in days" :key="group.day">
            <p class="library__group">{{ group.day }}</p>
            <TransitionGroup name="row" tag="div" class="library__rows">
              <div v-for="entry in group.entries" :key="entry.id" class="library__row" :class="{ 'is-hovered': world.hovered === `history:${entry.id}` }" :data-arx="`history:${entry.id}`">
                <span class="library__icon"><ArxFavicon :icon="entry.icon" :size="17" /></span>
                <span class="library__titles"><b>{{ entry.title }}</b><small>{{ entry.time }} · {{ entry.address }}</small></span>
              </div>
            </TransitionGroup>
          </template>
        </div>
        <p v-if="!days.length" class="library__empty">{{ library.query ? 'No matching pages' : 'No history yet' }}</p>
      </div>
    </section>

    <section v-else-if="section === 'downloads'" class="library__panel">
      <div class="library__header">
        <div class="library__field" data-arx="library:search">
          <span class="library__lens"><ArxSymbol name="magnifyingglass" weight="medium" /></span>
          <span class="library__placeholder">Search Downloads...</span>
        </div>
        <span class="library__menu"><span class="library__menu-glyph"><ArxSymbol name="line.3.horizontal.decrease.circle" weight="medium" /></span>Filter</span>
      </div>
      <template v-if="library.downloads?.length">
        <p class="library__group">today</p>
        <div class="library__rows">
          <div v-for="item in library.downloads" :key="item.name" class="library__row" :data-arx="`download:${item.name}`">
            <!-- While it runs, the file's icon shrinks into a ring of its progress; a finish
                 fills the ring and shows a check for a moment. -->
            <span class="library__icon library__file" :class="{ 'is-running': item.progress !== null || item.done }">
              <svg class="library__document" viewBox="0 0 24 24" aria-hidden="true">
                <path class="is-page" d="M6.4 1.25h7.9l5.2 5.2v14.4a1.9 1.9 0 0 1-1.9 1.9H6.4a1.9 1.9 0 0 1-1.9-1.9V3.15a1.9 1.9 0 0 1 1.9-1.9Z" />
                <path class="is-fold" d="M14.3 1.25v3.5a1.7 1.7 0 0 0 1.7 1.7h3.5Z" />
                <path class="is-text" d="M8 10.5h3M8 12.5h8M8 14.5h8M8 16.5h5.5M13 10.5h3" />
              </svg>
              <svg v-if="item.progress !== null || item.done" viewBox="0 0 24 24" class="library__ring" aria-hidden="true">
                <circle cx="12" cy="12" r="12" class="library__track" />
                <circle cx="12" cy="12" r="12" pathLength="1" class="library__progress" :style="{ strokeDashoffset: 1 - (item.done ? 1 : Math.max(item.progress ?? 0, .03)) }" />
              </svg>
              <Transition name="badge"><i v-if="item.done" class="library__check"><ArxSymbol name="checkmark" weight="bold" /></i></Transition>
            </span>
            <span class="library__titles"><b>{{ item.name }}</b><small>{{ item.detail }}</small></span>
          </div>
        </div>
      </template>
      <p v-else class="library__empty">No downloads</p>
    </section>

    <section v-else-if="section === 'media'" class="library__panel">
      <p class="library__title">Media</p>
      <div v-if="library.media?.length" class="library__rows">
        <div v-for="id in library.media" :key="id" class="library__row is-media" :class="{ 'is-hovered': world.hovered === `media:${id}` }" :data-arx="`media:${id}`">
          <span class="library__icon"><ArxFavicon :icon="world.tabs[id]!.icon" :size="17" /></span>
          <span class="library__titles"><b>{{ world.tabs[id]!.title }}</b><small>{{ site(id) }} · Playing in PiP</small></span>
          <span class="library__tool"><ArxSymbol name="pause.fill" weight="semibold" /></span>
          <span class="library__tool"><ArxSymbol :name="speakerIcon(world.audio[id] ?? { level: 1, muted: false })" weight="semibold" /></span>
        </div>
      </div>
      <div v-else class="library__nothing">
        <span><ArxSymbol name="play.circle" weight="medium" /></span>
        <b>Nothing playing</b>
        <small>Audio and video playing in this profile show here.</small>
      </div>
    </section>

    <section v-else class="library__panel" />
  </aside>
</template>

<style scoped>
/* BrowserMetrics.Library: 416 points wide where the sidebar is 286 (its own width plus 77,
   and never under 416). `--tint` is BrowserTheme.libraryTint, black on light chrome and
   white on dark, which the selection, the fields and the rail's line are shades of. */
.library {
  --tint: 0 0 0;

  position: absolute;
  inset: 0 auto 0 0;
  display: flex;
  width: 416px;
  color: var(--arx-text);
  animation: library-in .24s cubic-bezier(.2, .8, .2, 1);
}

:root[data-theme="dark"] .library {
  --tint: 255 255 255;
}

/* The window's own buttons stay where the sidebar's toolbar had them, 8 points lower,
   level with the search field. */
.lights {
  position: absolute;
  top: 21px;
  left: 12px;
  display: flex;
  gap: 8px;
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

/* The tiles sit in the middle of the room above the 48-point footer. */
.library__rail {
  display: flex;
  flex: none;
  flex-direction: column;
  align-items: center;
  width: 112px;
}

.library__tiles {
  display: grid;
  gap: 20px;
  margin: auto 0;
}

.library__tile {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: 96px;
  height: 80px;
  border-radius: 14px;
  color: color-mix(in srgb, var(--arx-text) 72%, transparent);
  transition: background .2s;
}

.library__tile.is-on {
  background: rgb(var(--tint) / .09);
  color: var(--arx-text);
}

.library__glyph {
  display: grid;
  place-items: center;
  height: 24px;
  color: var(--arx-accent);
  font-size: 24px;
}

.library__tile small {
  font-size: 11px;
  font-weight: 600;
  line-height: 13px;
  white-space: nowrap;
}

.library__tile.is-on small {
  font-weight: 700;
}

.library__footer {
  display: flex;
  flex: none;
  align-items: center;
  align-self: stretch;
  height: 48px;
  padding: 0 8px;
}

.library__exit {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  color: color-mix(in srgb, var(--arx-text) 66%, transparent);
  font-size: 16px;
}

/* A soft shadow from the rail, and a line that sharpens its edge. */
.library__panel {
  position: relative;
  display: flex;
  flex: 1;
  flex-direction: column;
  min-width: 0;
  padding-top: 10px;
  overflow: hidden;
  background:
    linear-gradient(rgb(var(--tint) / .09), rgb(var(--tint) / .09)) left / 1px 100% no-repeat,
    linear-gradient(to right, rgb(0 0 0 / .055), transparent) left / 28px 100% no-repeat;
}

.library__header {
  display: flex;
  flex: none;
  gap: 3.5px;
  padding: 0 10px 6px;
}

/* BrowserSearchField: 36 points tall with the control shape's corners (0.28 of its height). */
.library__field {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 15px;
  min-width: 0;
  height: 36px;
  padding: 0 10px 0 13px;
  border-radius: 10.08px;
  background: rgb(var(--tint) / .05);
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
}

.library__lens {
  display: grid;
  flex: none;
  place-items: center;
  width: 16px;
  color: color-mix(in srgb, var(--arx-text) 62%, transparent);
}

.library__placeholder {
  overflow: hidden;
  color: color-mix(in srgb, var(--arx-text) 62%, transparent);
  text-overflow: ellipsis;
}

.library__caret {
  display: inline-block;
  width: 1.5px;
  height: 17px;
  margin-left: 1px;
  vertical-align: -3px;
  background: var(--arx-accent);
}

/* The panel's own menu beside the field: Downloads' filter button is bare until the
   pointer is on it, the Tab Archive's is a pill. */
.library__menu {
  display: flex;
  flex: none;
  align-items: center;
  gap: 5px;
  height: 36px;
  padding: 0 11px 0 10px;
  border-radius: 10.08px;
  color: color-mix(in srgb, var(--arx-text) 87%, transparent);
  font-size: 14px;
  font-weight: 500;
}

.library__menu.is-pill {
  background: rgb(var(--tint) / .05);
}

.library__menu-glyph {
  display: grid;
  place-items: center;
  width: 14px;
}

/* Media has no field: its name stands where the field would. */
.library__title {
  display: flex;
  flex: none;
  align-items: center;
  min-height: 36px;
  margin: 0 16px 6px;
  color: color-mix(in srgb, var(--arx-text) 87%, transparent);
  font-size: 14px;
  font-weight: 600;
}

.library__group {
  margin: 0;
  padding: 12px 12px 2px;
  color: color-mix(in srgb, var(--arx-text) 72%, transparent);
  font-size: 12px;
  font-weight: 600;
  line-height: 15px;
}

.library__rows {
  display: grid;
  padding: 0 8px;
}

/* SidebarLibraryRow: 56 points, the icon in a 24-point frame, the sidebar rows' 12-point
   corners under the pointer. */
.library__row {
  position: relative;
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  height: 56px;
  padding: 0 10px;
  border-radius: 12px;
  transition: background .15s, opacity .3s, transform .3s;
}

.library__row.is-hovered {
  background: var(--arx-hover);
}

.library__row.is-leaving {
  opacity: 0;
  transform: translateX(-20px);
}

.library__target {
  position: absolute;
  inset: 0;
}

.library__icon {
  display: grid;
  flex: none;
  place-items: center;
  width: 24px;
  height: 24px;
}

.library__titles {
  display: grid;
  flex: 1;
  gap: 2px;
  min-width: 0;
}

.library__titles b {
  overflow: hidden;
  color: color-mix(in srgb, var(--arx-text) 87%, transparent);
  font-size: 14px;
  font-weight: 400;
  line-height: 17px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.library__titles small {
  overflow: hidden;
  color: color-mix(in srgb, var(--arx-text) 62%, transparent);
  font-size: 12px;
  line-height: 15px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* A Media row ends in the toolbar's buttons: play or pause, then the speaker. */
.library__row.is-media {
  gap: 2px;
  padding-right: 4px;
}

.library__row.is-media .library__icon {
  margin-right: 8px;
}

.library__tool {
  display: grid;
  flex: none;
  place-items: center;
  width: 28px;
  height: 28px;
  color: color-mix(in srgb, var(--arx-text) 72%, transparent);
  font-size: 13px;
}

/* DownloadRowProgress: the file's icon, 24 points, or 15 inside a 24-point ring 2 points
   thick while the transfer runs. */
.library__file {
  position: relative;
}

.library__document {
  width: 24px;
  height: 24px;
  transition: transform .3s cubic-bezier(.2, .9, .3, 1);
}

.library__file.is-running .library__document {
  transform: scale(.625);
}

.library__document .is-page {
  fill: #fff;
  stroke: rgb(0 0 0 / .22);
  stroke-width: .5;
}

.library__document .is-fold {
  fill: rgb(0 0 0 / .1);
}

.library__document .is-text {
  fill: none;
  stroke: rgb(0 0 0 / .26);
  stroke-width: 1;
}

.library__ring {
  position: absolute;
  inset: 0;
  width: 24px;
  height: 24px;
  overflow: visible;
  rotate: -90deg;
}

.library__track,
.library__progress {
  fill: none;
  stroke-width: 2;
}

.library__track {
  stroke: color-mix(in srgb, var(--arx-secondary) 25%, transparent);
}

.library__progress {
  stroke: var(--arx-accent);
  stroke-dasharray: 1;
  stroke-linecap: round;
  transition: stroke-dashoffset .35s linear;
}

.library__check {
  position: absolute;
  right: -2px;
  bottom: -2px;
  display: grid;
  place-items: center;
  width: 11px;
  height: 11px;
  border-radius: 50%;
  background: var(--arx-accent);
  color: #fff;
  font-size: 6px;
}

.badge-enter-active,
.badge-leave-active {
  transition: opacity .2s, scale .2s;
}

.badge-enter-from,
.badge-leave-to {
  opacity: 0;
  scale: .5;
}

/* What an empty panel says, in the middle of the room under its header. */
.library__empty {
  position: absolute;
  inset: 0;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 6px;
  margin: 0;
  padding: 0 16px;
  color: var(--arx-secondary);
  font-size: 14px;
  line-height: 17px;
  text-align: center;
}

.library__empty small {
  font-size: 10px;
  line-height: 13px;
}

/* Media with nothing playing: a quiet tile where the rows would be. */
.library__nothing {
  display: grid;
  justify-items: center;
  gap: 6px;
  margin: 12px 10px 0;
  padding: 12px 0;
  border-radius: 14px;
  background: rgb(var(--tint) / .05);
  color: color-mix(in srgb, var(--arx-text) 62%, transparent);
  text-align: center;
}

.library__nothing span {
  display: grid;
  place-items: center;
  height: 17px;
  font-size: 14px;
}

.library__nothing b {
  color: color-mix(in srgb, var(--arx-text) 87%, transparent);
  font-size: 14px;
  font-weight: 500;
  line-height: 17px;
}

.library__nothing small {
  font-size: 12px;
  line-height: 15px;
}

.library__clip {
  position: relative;
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
}

.library__scroll {
  padding-bottom: 12px;
  transition: transform .6s cubic-bezier(.3, .7, .2, 1);
}

.row-enter-active,
.row-leave-active {
  transition: opacity .25s;
}

.row-enter-from,
.row-leave-to {
  opacity: 0;
}

@keyframes library-in {
  from { opacity: 0; transform: translateX(-16px); }
}
</style>
