<script setup lang="ts">
import type { ArxItem, ArxWorld } from '~/utils/arxModel'

// The preview beside a sidebar row or a Favorite: pieces of raised glass floating by the
// item, with no panel around them. A tab's are a picture of its page and its details, with
// its site's unread mail or recent pages under them; a folder's are a search field, a
// Close button and the list of its tabs.
const props = defineProps<{ world: ArxWorld, card: NonNullable<ArxWorld['card']> }>()

type Folder = Extract<ArxItem, { type: 'folder' }>
function findFolder(items: ArxItem[]): Folder | undefined {
  for (const item of items) {
    if (item.type !== 'folder') continue
    if (item.id === props.card.id) return item
    const found = findFolder(item.children)
    if (found) return found
  }
}
const folder = computed(() => props.card.kind === 'folder'
  ? props.world.spaces.map(space => findFolder(space.pinned)).find(Boolean)
  : undefined)
const tab = computed(() => props.card.kind === 'tab' ? props.world.tabs[props.card.id] : undefined)
const site = (url: string) => url.split('/')[0]!.replace(/^www\./, '')

// A folder lists its tabs at any depth: its own first, then each subfolder's under its path.
// Every typed word must be in a tab's title or address.
function collect(items: ArxItem[], path: string[]): { path: string, ids: string[] }[] {
  const own = items.flatMap(item => item.type === 'tab' ? [item.id] : [])
  return [
    ...(own.length ? [{ path: path.join(' / '), ids: own }] : []),
    ...items.flatMap(item => item.type === 'folder' ? collect(item.children, [...path, item.name]) : []),
  ]
}
const holds = computed(() => folder.value ? collect(folder.value.children, []) : [])
const groups = computed(() => {
  const words = (props.card.query ?? '').toLowerCase().split(/\s+/).filter(Boolean)
  return holds.value
    .map(group => ({ ...group, ids: group.ids.filter((id) => {
      const entry = props.world.tabs[id]!
      return words.every(word => `${entry.title} ${entry.url}`.toLowerCase().includes(word))
    }) }))
    .filter(group => group.ids.length)
})
// While there's a query the first result is selected, as Return would open it.
const selected = computed(() => props.card.query ? groups.value[0]?.ids[0] : undefined)

// The card stands 16 points past its item's end: a folder's with its top level with the
// row's, a tab's centered on it, and always that far inside the window.
const root = ref<HTMLElement>()
const place = ref<{ left: number, top: number }>()
function measure() {
  const element = root.value
  const frame = element?.offsetParent as HTMLElement | null
  if (!element || !frame) return
  const item = frame.querySelector<HTMLElement>(`[data-arx="${props.card.kind}:${props.card.id}"]`)
    ?? frame.querySelector<HTMLElement>(`[data-arx="fav:${props.card.id}"]`)
  if (!item) return
  const bounds = frame.getBoundingClientRect()
  const ratio = bounds.width / frame.offsetWidth
  const row = item.getBoundingClientRect()
  const top = (row.top - bounds.top) / ratio
  const height = element.offsetHeight
  const y = props.card.kind === 'folder' ? top : top + row.height / ratio / 2 - height / 2
  place.value = {
    left: (row.right - bounds.left) / ratio + 16,
    top: Math.max(16, Math.min(y, frame.offsetHeight - height - 16)),
  }
}
onMounted(measure)
watch(() => [props.card.kind, props.card.id], measure, { flush: 'post' })
</script>

<template>
  <div
    ref="root"
    class="card"
    :class="folder ? 'is-folder' : 'is-tab'"
    :style="place ? { left: `${place.left}px`, top: `${place.top}px` } : { top: '16px', visibility: 'hidden' }"
  >
    <template v-if="tab">
      <!-- A page that isn't loaded shows the picture saved of it, or the site's own preview
           image, or none. A Favorite's site rows stand in for a picture here. -->
      <template v-if="!tab.preview">
        <div v-if="!tab.unloaded || tab.unloaded.picture === 'saved'" class="glass card__picture">
          <div class="card__shot"><div class="card__page"><ArxPage :tab="tab" /></div></div>
        </div>
        <div v-else-if="tab.unloaded.picture === 'site'" class="glass card__picture">
          <div class="card__shot is-site"><ArxFavicon :icon="tab.icon" :size="34" /><b>{{ tab.title }}</b></div>
        </div>
      </template>
      <div class="glass card__info">
        <span class="card__site"><ArxFavicon :icon="tab.icon" :size="16" /></span>
        <span class="card__text">
          <b>{{ tab.title }}</b>
          <small>{{ site(tab.url) }} · {{ tab.unloaded?.when ?? '2 minutes ago' }}</small>
          <em v-if="tab.unloaded">{{ tab.unloaded.description }}</em>
        </span>
      </div>
      <div v-if="tab.preview" class="card__section">
        <p class="card__heading">
          <b>{{ tab.preview.kind === 'mail' ? 'Unread mail' : 'Recent pages' }}</b>
          <span v-if="tab.preview.kind === 'mail'">{{ tab.preview.items.length }} unread</span>
        </p>
        <div class="glass card__list">
          <span v-for="item in tab.preview.items" :key="item.title" class="card__row" :class="{ 'is-plain': tab.preview.kind !== 'mail' }">
            <span class="card__text">
              <b>{{ item.title }}</b>
              <small>{{ item.time ? `${item.detail} · ${item.time}` : item.detail }}</small>
            </span>
          </span>
        </div>
      </div>
    </template>
    <template v-else-if="folder">
      <div class="card__bar">
        <span class="glass card__search" data-arx="card-search">
          <span class="card__lens"><ArxSymbol name="magnifyingglass" weight="medium" /></span>
          <span v-if="card.query" class="card__query">{{ card.query }}<i class="card__caret" /></span>
          <span v-else class="card__placeholder">Search {{ folder.name }}</span>
        </span>
        <span class="glass card__close"><ArxSymbol name="xmark" weight="medium" /></span>
      </div>
      <div class="glass card__list is-folder">
        <p v-if="!holds.length" class="card__message">No tabs in this folder</p>
        <p v-else-if="!groups.length" class="card__message">No matching tabs</p>
        <template v-for="group in groups" v-else :key="group.path">
          <p v-if="group.path" class="card__path">{{ group.path }}</p>
          <span v-for="id in group.ids" :key="id" class="card__row has-icon" :class="{ 'is-on': id === selected }">
            <span class="card__icon"><ArxFavicon :icon="world.tabs[id]!.icon" :size="16" /></span>
            <span class="card__text">
              <b>{{ world.tabs[id]!.title }}</b>
              <small>{{ site(world.tabs[id]!.url) }}</small>
            </span>
          </span>
        </template>
      </div>
    </template>
  </div>
</template>

<style scoped>
/* SidebarPreviewGlassMetrics: a tab's card is 264 points wide and a folder's 300, their
   pieces 8 apart. */
.card {
  position: absolute;
  left: 294px;
  display: grid;
  gap: 8px;
  width: 264px;
  color: var(--arx-text);
  animation: card-in .2s cubic-bezier(.2, .9, .3, 1);
  transform-origin: left center;
}

.card.is-folder {
  width: 300px;
}

/* ArxGlassTile on its own piece of the chrome's background: the material lightens the
   chrome, a white fill fades down it, a hairline and a lit top rim edge it, and it casts
   the tile's shadow and the floating glass's. */
.glass {
  --fill: linear-gradient(rgb(255 255 255 / .46), rgb(255 255 255 / .36));
  --material: rgb(255 255 255 / .5);

  box-sizing: border-box;
  border-radius: 14px;
  background: var(--fill), linear-gradient(var(--material), var(--material)), var(--arx-window-base);
  box-shadow:
    inset 0 0 0 .5px rgb(0 0 0 / .08),
    inset 0 1px 0 rgb(255 255 255),
    0 2px 10px rgb(0 0 0 / .08),
    0 3px 20px rgb(0 0 0 / .16);
}

:root[data-theme="dark"] .glass {
  --fill: linear-gradient(rgb(255 255 255 / .055), rgb(255 255 255 / .0375));
  --material: rgb(255 255 255 / .05);

  box-shadow:
    inset 0 0 0 .5px rgb(255 255 255 / .06),
    inset 0 1px 0 rgb(255 255 255 / .1),
    0 2px 10px rgb(0 0 0 / .3),
    0 3px 20px rgb(0 0 0 / .16);
}

/* The picture: 256 by 160 with 10-point corners, 4 points inside its tile. */
.card__picture {
  padding: 4px;
}

.card__shot {
  position: relative;
  height: 160px;
  overflow: hidden;
  border-radius: 10px;
}

.card__page {
  position: absolute;
  inset: 0 auto auto 0;
  width: 1000px;
  height: 625px;
  transform: scale(.256);
  transform-origin: 0 0;
}

/* The site's own preview image, as it publishes for links to it: white on its dark ground
   in either theme. */
.card__shot.is-site {
  --arx-text: #fff;

  display: grid;
  place-content: center;
  justify-items: center;
  gap: 10px;
  background: linear-gradient(135deg, #0d1117, #1f2937);
  color: #fff;
  font-size: 13px;
}

.card__shot.is-site :deep(.favicon) {
  font-size: 34px;
}

.card__info {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 10px 12px;
}

.card__site {
  display: grid;
  flex: none;
  place-items: center;
  width: 16px;
  height: 16px;
  margin-top: 1px;
}

.card__text {
  display: grid;
  flex: 1;
  min-width: 0;
}

.card__text b {
  overflow: hidden;
  color: color-mix(in srgb, var(--arx-text) 85%, transparent);
  font-size: 13px;
  font-weight: 500;
  line-height: 16px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.card__text small {
  overflow: hidden;
  color: var(--arx-secondary);
  font-size: 11px;
  line-height: 13px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* A tab's own details: the title on up to two lines, and what the page says of itself on
   up to three while the page isn't loaded. */
.card__info .card__text {
  gap: 2px;
}

.card__info b {
  display: -webkit-box;
  white-space: normal;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.card__info em {
  display: -webkit-box;
  overflow: hidden;
  padding-top: 2px;
  color: var(--arx-secondary);
  font-size: 11px;
  font-style: normal;
  line-height: 13px;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
}

.card__section {
  display: grid;
  gap: 6px;
}

.card__heading {
  display: flex;
  justify-content: space-between;
  gap: 8px;
  margin: 0;
  padding: 0 6px;
  color: var(--arx-secondary);
  font-size: 11px;
  line-height: 13px;
}

.card__heading b {
  font-weight: 600;
}

.card__heading span {
  font-variant-numeric: tabular-nums;
}

/* Rows 40 points tall and 2 apart, 4 points inside their tile. A folder's rows touch, each
   holding half the gap around its squircle. */
.card__list {
  display: grid;
  gap: 2px;
  padding: 4px;
}

.card__list.is-folder {
  gap: 0;
  padding: 3px 4px;
}

.card__row {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  height: 40px;
  padding: 0 10px;
  border-radius: 10px;
}

.card__row.is-plain b {
  font-weight: 400;
}

.card__row.has-icon {
  box-sizing: content-box;
  padding-left: 6px;
  border: solid transparent;
  border-width: 1px 0;
  background-clip: padding-box;
}

/* The selected row: a darker inset squircle with an edge. */
.card__row.is-on {
  background-color: rgb(0 0 0 / .08);
  box-shadow: inset 0 0 0 .5px rgb(0 0 0 / .06);
}

:root[data-theme="dark"] .card__row.is-on {
  background-color: rgb(0 0 0 / .3);
  box-shadow: inset 0 0 0 .5px rgb(0 0 0 / .25);
}

.card__icon {
  display: grid;
  flex: none;
  place-items: center;
  width: 20px;
}

.card__path {
  overflow: hidden;
  margin: 0;
  padding: 9px 10px 3px;
  color: var(--arx-secondary);
  font-size: 11px;
  font-weight: 600;
  line-height: 13px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.card__message {
  margin: 0;
  padding: 13px 10px;
  color: var(--arx-secondary);
  font-size: 12px;
  line-height: 15px;
  text-align: center;
}

/* ArxGlassSearchField and the Close button beside it: 36 points tall, their corners 0.375
   of that. */
.card__bar {
  display: flex;
  gap: 6px;
}

.card__search {
  display: flex;
  flex: 1;
  align-items: center;
  gap: 7px;
  min-width: 0;
  height: 36px;
  padding: 0 10px 0 13px;
  border-radius: 13.5px;
  font-size: 13px;
  white-space: nowrap;
}

.card__lens {
  display: grid;
  flex: none;
  place-items: center;
  color: var(--arx-secondary);
}

.card__placeholder {
  overflow: hidden;
  color: var(--arx-secondary);
  text-overflow: ellipsis;
}

.card__caret {
  display: inline-block;
  width: 1.5px;
  height: 16px;
  margin-left: 1px;
  vertical-align: -3px;
  background: var(--arx-accent);
}

.card__close {
  display: grid;
  flex: none;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 13.5px;
  color: color-mix(in srgb, var(--arx-text) 85%, transparent);
  font-size: 13px;
}

@keyframes card-in {
  from { opacity: 0; transform: scale(.96); }
}
</style>
