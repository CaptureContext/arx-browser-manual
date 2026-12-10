<script setup lang="ts">
/*
  A sign-in icon as Arx draws it (SignInIconView in AppUI's SignInIcon.swift): an app's icon,
  Arx's (its dark variant) or the Passwords app's, with an optional badge at its bottom
  trailing corner naming what it is. The images are the app's own: Arx's from AppUI's asset
  catalog, the Passwords app's as macOS draws the installed app's, cut to its tile.

  Max's frame is 44 points: the icon 40 at the top leading corner, the badge 26 at (18, 18)
  with a glyph of 15, medium. An icon without a badge fills the frame. `size` scales it.
*/
const props = withDefaults(defineProps<{
  app: 'arx' | 'passwords'
  badge?: string
  size?: number
}>(), { size: 24 })

const scale = computed(() => props.size / 44)
const base = computed(() => props.badge ? 40 * scale.value : props.size)
</script>

<template>
  <span class="sign-in-icon" :style="{ width: `${size}px`, height: `${size}px` }">
    <img
      :src="`/sign-in/${app}.png`"
      alt=""
      draggable="false"
      :style="{ width: `${base}px`, height: `${base}px`, borderRadius: `${base * 0.225}px` }"
    >
    <i
      v-if="badge"
      :style="{ left: `${18 * scale}px`, top: `${18 * scale}px`, width: `${26 * scale}px`, height: `${26 * scale}px`, borderWidth: `${Math.max(0.5, scale)}px`, borderRadius: `${26 * scale * 0.225}px`, fontSize: `${15 * scale}px` }"
    ><ArxSymbol :name="badge" weight="medium" /></i>
  </span>
</template>

<style scoped>
.sign-in-icon {
  position: relative;
  display: block;
  flex: none;
}

.sign-in-icon img {
  display: block;
  object-fit: cover;
}

/* A glass tile: the window's background at 55% over a blur, a light hairline edge. */
.sign-in-icon i {
  position: absolute;
  display: grid;
  place-items: center;
  box-sizing: border-box;
  border: .5px solid rgb(255 255 255 / .6);
  background: rgb(236 236 236 / .55);
  backdrop-filter: blur(6px);
  color: var(--sys-label, #000);
}

:root[data-theme="dark"] .sign-in-icon i {
  border-color: rgb(255 255 255 / .22);
  background: rgb(20 20 20 / .55);
  color: #d0d0d0;
}
</style>
