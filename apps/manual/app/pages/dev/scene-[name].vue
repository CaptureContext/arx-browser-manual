<script setup lang="ts">
/*
  One preview at the window's own size (1280 × 800), for comparing frames with Arx
  itself. Only in `pnpm dev`: /dev/scene-<name>?theme=dark

  `window.__arxPaused = true` holds the scene at its next wait and `window.__arxSpeed`
  plays it faster (see ArxStage).
*/
import { scenes } from '~/scenes'

definePageMeta({ layout: false })
if (!import.meta.dev) throw createError({ statusCode: 404, statusMessage: 'Page not found', fatal: true })

const route = useRoute()
const definition = computed(() => scenes[String(route.params.name)])
onMounted(() => {
  const theme = route.query.theme
  if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme
})
</script>

<template>
  <main class="scene-review">
    <div class="scene-review__stage">
      <ClientOnly><ArxStage v-if="definition" :scene="definition" /></ClientOnly>
    </div>
  </main>
</template>

<style scoped>
.scene-review {
  display: grid;
  min-height: 100vh;
  place-items: center;
  background: var(--wallpaper);
}

/* ArxStage draws the window at 88% of its width: 1280 / .88. */
.scene-review__stage {
  position: relative;
  overflow: hidden;
  width: 1454.55px;
  aspect-ratio: 16 / 10;
}
</style>
