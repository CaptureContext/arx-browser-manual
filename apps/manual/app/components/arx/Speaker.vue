<script setup lang="ts">
import type { ArxWorld } from '~/utils/arxModel'
import { speakerIcon } from '~/utils/arxModel'

// The speaker at the end of a tab's row while it has sound: more waves the louder it
// is, crossed out when muted. Clicking it opens the tab's volume.
const props = defineProps<{ world: ArxWorld, id: string }>()
const audio = computed(() => props.world.audio[props.id])
</script>

<template>
  <span v-if="audio" class="speaker" :class="{ 'is-muted': audio.muted }" :data-arx="`speaker:${id}`">
    <ArxSymbol :name="speakerIcon(audio)" weight="semibold" />
  </span>
</template>

<style scoped>
/* SidebarTabAudio: an 11-point semibold symbol in a 22-point button, the text's color at
   0.72, or at 0.5 while muted. */
.speaker {
  display: grid;
  flex: none;
  place-items: center;
  width: 22px;
  height: 22px;
  color: color-mix(in srgb, var(--arx-text) 72%, transparent);
  font-size: 11px;
}

.speaker.is-muted {
  color: color-mix(in srgb, var(--arx-text) 50%, transparent);
}
</style>
