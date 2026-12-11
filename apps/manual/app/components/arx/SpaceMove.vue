<script setup lang="ts">
import type { ArxWorld } from '~/utils/arxModel'
import { selectedIn } from '~/utils/arxModel'
import { spaceCards } from '~/utils/arxMotion'

// The page area moving between two spaces with the sidebar (Settings → Space transition:
// Scroll, Lightweight or Magnetic). The page card's own parts hide; its place stays as an
// empty page's see-through card, and each space's page travels over it as a card of its own:
// the card's rounded corners, its hairline drawn opaque, no shadow, and darker the further it
// is from the middle (MainSpaceTransition and SpaceTransitionLayout in arx-browser).
const props = defineProps<{
  world: ArxWorld
  move: NonNullable<ArxWorld['spaceMove']>
  /** The page card's width. */
  width: number
  /** A Peek is over the page leaving, which stays stepped back behind it. */
  receded?: boolean
}>()

const cards = computed(() => {
  const { style, from, to, progress } = props.move
  const { outgoing, incoming } = spaceCards(style, progress, Math.sign(to - from), props.width)
  const tab = (index: number) => selectedIn(props.world, props.world.spaces[index]!)
  return [
    { key: 'outgoing', ...outgoing, tab: tab(from), receded: props.receded },
    { key: 'incoming', ...incoming, tab: tab(to), receded: false },
  ]
})
</script>

<template>
  <div class="space-move">
    <div class="space-move__place" />
    <div
      v-for="card in cards"
      :key="card.key"
      class="space-move__card"
      :style="{ transform: `translateX(${card.translation}px) scale(${card.scale})` }"
    >
      <div class="space-move__page" :class="{ 'is-receded': card.receded, 'is-empty': !card.tab }">
        <ArxPaneBody v-if="card.tab" :id="card.tab" :world="world" />
        <i class="space-move__dim" :style="{ opacity: card.dim }" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.space-move {
  position: absolute;
  inset: 8px 0;
}

/* The page card's place: an empty page's ground and hairline. */
.space-move__place,
.space-move__page.is-empty {
  border-radius: 10px;
  background: color-mix(in srgb, var(--arx-command) 55%, transparent);
  box-shadow: inset 0 0 0 .5px var(--arx-page-border);
}

.space-move__place,
.space-move__card,
.space-move__page {
  position: absolute;
  inset: 0;
}

.space-move__page {
  overflow: hidden;
  border-radius: 10px;
  background: #fff;
}

/* The hairline, opaque: the color the page card's own shows over the window at rest, so two
   cards side by side never show each other's edge through theirs. */
.space-move__page::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  box-shadow: inset 0 0 0 .5px color-mix(in srgb, var(--arx-window-top) 90%, var(--arx-text));
  pointer-events: none;
}

.space-move__page.is-empty::after {
  content: none;
}

/* Behind a Peek, as the page card is at rest. */
.space-move__page.is-receded {
  transform: scale(.975);
  opacity: .7;
  filter: blur(10px);
}

.space-move__dim {
  position: absolute;
  inset: 0;
  z-index: 1;
  background: #000;
  pointer-events: none;
}
</style>
