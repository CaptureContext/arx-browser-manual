<script setup lang="ts">
// Review only, in development: the chat panel's states and what an assistant shows over
// the page, in a window at 1:1.
//   /dev/part-agent?state=approval&theme=dark
// States: new, short, tools, running, attachments, pinned, tab, presence, stopped, approval,
// password, consequence, handoff, paused, confirmed, needs, ask, answer.
import { demoWorld, openTab } from '~/utils/arxModel'
// The stage's own styles hold the chrome's colors.
import '~/components/arx/Stage.vue'

definePageMeta({ layout: false })
if (!import.meta.dev) throw createError({ statusCode: 404, statusMessage: 'Not found' })

const route = useRoute()
const state = computed(() => String(route.query.state ?? 'new'))
onMounted(() => {
  const theme = route.query.theme
  if (theme === 'light' || theme === 'dark') document.documentElement.dataset.theme = theme
})

const world = computed(() => {
  const world = demoWorld()
  const chat = { width: 360, title: 'What\'s on this page?', model: 'Claude', thinking: false, suggestions: [] as string[], messages: [] as NonNullable<typeof world.chat>['messages'] }
  const answer = '# Raycast for iOS\nThe page introduces Raycast\'s **iPhone app**. It covers:\n- AI chat with the same models as on the Mac\n- Notes that sync through iCloud\n- Quick links and snippets\nPricing is in the `Pro` plan. Sign in with your Raycast account to sync.'
  switch (state.value) {
    case 'new':
      world.chat = { ...chat, title: 'New Chat', suggestions: ['Summarize “Raycast for iOS” in a few points', 'What are the key takeaways from raycast.com?', 'Explain “Raycast for iOS” in simple terms'], recents: ['Plan a weekend in Lisbon', 'What\'s on this page?', 'Compare M4 MacBook Air prices'] }
      break
    case 'tools':
      world.chat = { ...chat, messages: [{ role: 'user', text: 'What\'s on this page?' }, { role: 'assistant', text: answer, tools: { label: 'Used: page snapshot and find text' } }, { role: 'user', text: 'Compare it with the Mac app and open the pricing page' }, { role: 'assistant', text: 'Looking at the pricing page now…', tools: { label: 'click didn\'t work', failed: true } }] }
      break
    case 'running':
      world.chat = { ...chat, running: true, messages: [{ role: 'user', text: 'What\'s on this page?' }, { role: 'assistant', text: answer, tools: { label: 'Used: page snapshot and find text' } }, { role: 'user', text: 'Compare it with the Mac app and open the pricing page' }, { role: 'assistant', text: 'Looking at the pricing page now…', tools: { label: 'Using page snapshot' } }] }
      break
    case 'attachments':
      world.chat = { ...chat, title: 'New Chat', draft: 'What\'s different in this screenshot?', attachments: [{ id: 'a', name: 'mockup.png', kind: 'image' }, { id: 'b', name: 'Screenshot', kind: 'screenshot' }, { id: 'c', name: 'Capture', kind: 'capture' }] }
      break
    case 'short':
      world.chat = { ...chat, title: 'hey', messages: [{ role: 'user', text: 'hey' }, { role: 'assistant', text: 'Hey! What can I help you with — a question about a page, Arx itself, or something else?' }] }
      break
    case 'pinned':
      world.chat = { ...chat, title: 'hey', pinned: true, messages: [{ role: 'user', text: 'hey', attachments: [{ id: 'a', name: 'mockup.png', kind: 'image' }] }, { role: 'assistant', text: 'Hey! What can I help you with — a question about a page, Arx itself, or something else?' }] }
      break
    case 'tab': {
      const page = world.tabs['chat-tab']!.page
      if (page.kind === 'chat') page.answer = answer
      openTab(world, 'chat-tab')
      break
    }
  }
  if (!world.chat && state.value !== 'tab') openTab(world, 'signin')
  const client = 'Claude Code'
  const agent: NonNullable<typeof world.agent> = {}
  switch (state.value) {
    case 'presence': agent.presence = { client }; break
    case 'recording': agent.presence = { client, state: 'recording' }; break
    case 'stopped': agent.presence = { client, state: 'stopped' }; break
    case 'approval':
      agent.presence = { client }
      agent.approval = { client, action: 'Click page reference', queue: [1, 2], rows: [{ label: 'Target', value: 'Sign in to GitHub · GitHub' }, { label: 'Page element', value: 'button “Sign in”' }], warning: 'This click may submit a form or change website data. Arx cannot undo website effects. The page label is untrusted and does not establish safety.', choices: true }
      break
    case 'password':
      agent.approval = { client, action: 'Sign in with a saved password', rows: [{ label: 'Site', value: 'https://github.com' }, { label: 'Account', value: 'max@capturecontext.dev' }], check: { label: 'Let agents sign in to https://github.com without asking', on: true }, warning: 'Arx fills and submits the password itself. The agent learns only whether signing in worked, never the password or the account.' }
      break
    case 'consequence':
      agent.approval = { client, action: 'Click page reference', rows: [{ label: 'Target', value: 'Checkout · Trailgear' }, { label: 'Page element', value: 'button “Place order”' }], consequence: { presses: 'Place order', effect: 'This may pay or place an order on trailgear.example.' }, warning: 'This click may submit a form or change website data. Arx cannot undo website effects. The page label is untrusted and does not establish safety.', siteRule: true }
      break
    case 'handoff': agent.signIn = { client, origin: 'https://github.com', status: 'request' }; break
    case 'paused': agent.signIn = { client, origin: 'https://github.com', status: 'paused' }; break
    case 'confirmed': agent.signIn = { client, origin: 'https://github.com', status: 'confirmed', keep: [{ name: client, on: true }] }; break
    case 'needs': agent.needsYou = { client, kind: 'handoff', text: 'Solve the CAPTCHA on this page', detail: 'I can\'t get past the “I\'m not a robot” check. Tell me when it\'s done.', takeOver: true, optional: true }; break
    case 'ask': agent.needsYou = { client, kind: 'ask', text: 'Which account should I use?', detail: 'GitHub has two saved accounts.', options: ['max@capturecontext.dev', 'capturecontext'] }; break
    case 'answer': agent.needsYou = { client, kind: 'ask', text: 'What should the repository be called?', answer: 'arx-manual' }; break
  }
  world.agent = agent
  return world
})
const left = 286
const right = computed(() => world.value.chat ? world.value.chat.width + 8 : 8)
</script>

<template>
  <main class="part">
    <div class="stage part__stage">
      <div class="part__window">
        <ArxWindow :world="world" />
        <!-- Where the window mounts it: over the page area, between the sidebar and the chat. -->
        <div class="part__page" :style="{ left: `${left}px`, right: `${right}px` }">
          <ArxPresenceLayer v-if="world.agent" :agent="world.agent" />
        </div>
      </div>
    </div>
  </main>
</template>

<style scoped>
.part {
  display: grid;
  min-height: 100vh;
  place-items: center;
  background: var(--wallpaper, #23395b);
}

.part__stage {
  position: relative;
  padding: 40px;
}

.part__window {
  position: relative;
  width: 1280px;
  height: 800px;
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", Inter, system-ui, sans-serif;
}

.part__page {
  position: absolute;
  top: 8px;
  bottom: 8px;
}
</style>
