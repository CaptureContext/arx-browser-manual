<script setup lang="ts">
/*
  A sidebar folder as Arx draws it (PolishedFolderIcon): an 18-point drawing of its own,
  not a symbol. One rounded outline at 1.5 points over a pale back strip and a light
  front; open, the front leans out 3 points past the square. `dots` is a closed folder
  that holds the selected tab.
  Its colors are mixes of the accent it sits under, so a space's accent tints it.
*/
defineProps<{ open?: boolean, dots?: boolean }>()
</script>

<template>
  <svg class="folder-icon" :class="{ 'is-open': open }" viewBox="0 0 18 18" aria-hidden="true">
    <g class="folder-icon__closed">
      <path class="is-back" d="M.75 9V4.25a2.5 2.5 0 0 1 2.5-2.5h2.879a1.5 1.5 0 0 1 1.06.439l1.122 1.122a1.5 1.5 0 0 0 1.06.439h5.379a2.5 2.5 0 0 1 2.5 2.5v7a3 3 0 0 1-3 3H3.75a3 3 0 0 1-3-3Z" />
      <path class="is-paper" d="M.75 6.75h16.5v6.5a3 3 0 0 1-3 3H3.75a3 3 0 0 1-3-3Z" />
      <path class="is-line" d="M.75 9V4.25a2.5 2.5 0 0 1 2.5-2.5h2.879a1.5 1.5 0 0 1 1.06.439l1.122 1.122a1.5 1.5 0 0 0 1.06.439h5.379a2.5 2.5 0 0 1 2.5 2.5v7a3 3 0 0 1-3 3H3.75a3 3 0 0 1-3-3ZM.75 6.75h16.5" />
      <g v-if="dots" class="is-dots"><circle cx="5" cy="11.5" r="1.25" /><circle cx="9" cy="11.5" r="1.25" /><circle cx="13" cy="11.5" r="1.25" /></g>
    </g>
    <g class="folder-icon__open">
      <path class="is-back" d="M1.75 9 1.142 4.592A2.5 2.5 0 0 1 3.618 1.75h2.511a1.5 1.5 0 0 1 1.06.439l1.122 1.122a1.5 1.5 0 0 0 1.06.439h2.879a2 2 0 0 1 2 2h3.225a2 2 0 0 1 1.898 2.632l-2.053 6.159a2.5 2.5 0 0 1-2.372 1.709H2.75Z" />
      <path class="is-paper" d="M5.5 11 7.688 6.822A2 2 0 0 1 9.46 5.75h8.015a2 2 0 0 1 1.898 2.632l-2.053 6.159a2.5 2.5 0 0 1-2.372 1.709H2.75Z" />
      <path class="is-line" d="M1.75 9 1.142 4.592A2.5 2.5 0 0 1 3.618 1.75h2.511a1.5 1.5 0 0 1 1.06.439l1.122 1.122a1.5 1.5 0 0 0 1.06.439h2.879a2 2 0 0 1 2 2h3.225a2 2 0 0 1 1.898 2.632l-2.053 6.159a2.5 2.5 0 0 1-2.372 1.709H2.75ZM14.25 5.75H9.46a2 2 0 0 0-1.772 1.072L2.75 16.25" />
    </g>
  </svg>
</template>

<style scoped>
.folder-icon {
  --line: color-mix(in srgb, white var(--arx-folder-line-mix), var(--arx-accent));
  --paper: color-mix(in srgb, var(--arx-folder-ink) var(--arx-folder-paper-mix), var(--arx-accent));
  --back: color-mix(in srgb, var(--arx-folder-ink) var(--arx-folder-back-mix), var(--arx-accent));

  flex: none;
  width: 18px;
  height: 18px;
  overflow: visible;
}

.is-back { fill: var(--back); }
.is-paper { fill: var(--paper); }
.is-dots { fill: var(--line); }

.is-line {
  fill: none;
  stroke: var(--line);
  stroke-width: 1.5;
  stroke-linecap: round;
  stroke-linejoin: round;
}

/* The two drawings cross-fade as the folder opens and closes. */
.folder-icon g {
  transition: opacity .12s ease-out;
}

.folder-icon__open,
.folder-icon.is-open .folder-icon__closed {
  opacity: 0;
}

.folder-icon.is-open .folder-icon__open {
  opacity: 1;
}
</style>
