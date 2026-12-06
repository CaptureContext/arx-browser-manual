<script setup lang="ts">
import type { ArxWorld } from '~/utils/arxModel'

// The chat panel beside the page (ChatStudioPanel): a sidebar the window's full height, in
// its tint and film grain, with raised glass tiles in the header, the conversation, and the
// message card with + and the model beside send. While an answer comes, a dotted orb beside
// a shimmering "Thinking…". `embedded` draws it as a page, for a chat opened in a tab.
const props = defineProps<{ chat: NonNullable<ArxWorld['chat']>, embedded?: boolean }>()

type Inline = { text: string, strong?: boolean, code?: boolean }
type Block =
  | { kind: 'paragraph', parts: Inline[] }
  | { kind: 'heading', level: number, parts: Inline[] }
  | { kind: 'list', ordered: boolean, items: { marker: string, parts: Inline[] }[] }

// Answers use a little Markdown: paragraphs, "# " headings, "- " and "1. " lists, **bold**
// and `code`.
function blocks(text: string): Block[] {
  const result: Block[] = []
  for (const line of text.split('\n').filter(line => line.trim())) {
    const heading = line.match(/^(#{1,3}) (.*)$/)
    const item = line.match(/^(-|\d+\.) (.*)$/)
    if (heading) {
      result.push({ kind: 'heading', level: heading[1]!.length, parts: inline(heading[2]!) })
    }
    else if (item) {
      const ordered = item[1] !== '-'
      const last = result[result.length - 1]
      const list = last?.kind === 'list' && last.ordered === ordered ? last : { kind: 'list' as const, ordered, items: [] }
      if (list !== last) result.push(list)
      list.items.push({ marker: ordered ? item[1]! : '•', parts: inline(item[2]!) })
    }
    else {
      result.push({ kind: 'paragraph', parts: inline(line) })
    }
  }
  return result
}
function inline(text: string): Inline[] {
  return text.split(/(\*\*[^*]*\*\*?|`[^`]*`?)/).filter(Boolean).map((part) => {
    if (part.startsWith('**')) return { strong: true, text: part.replace(/\*/g, '') }
    if (part.startsWith('`')) return { code: true, text: part.replace(/`/g, '') }
    return { text: part }
  })
}

// A new chat: no conversation yet, so the title tile has one line and the plan note shows.
const empty = computed(() => props.chat.messages.length === 0)
const running = computed(() => props.chat.thinking || props.chat.running)

// The waiting orb is a ring of dots that isn't quite round.
function orb(n: number) {
  const angle = n / 20 * Math.PI * 2
  const radius = 7 + Math.sin(angle * 3) * .7
  return { x: (Math.cos(angle) * radius).toFixed(2), y: (Math.sin(angle) * radius).toFixed(2) }
}

// Pin (when the chat is pinned to its tab), More, and Hide (a chat tab closes like any tab):
// the title tile keeps clear of the wider side, as the header's overlay does.
const trailing = computed(() => {
  const tiles = (props.chat.pinned ? 1 : 0) + 1 + (props.embedded ? 0 : 1)
  return tiles * 34 + (tiles - 1) * 8
})
</script>

<template>
  <section class="chat" :class="{ 'is-embedded': embedded }" :style="embedded ? undefined : { width: `${chat.width}px` }" :data-arx="embedded ? 'chat-page' : 'chat'">
    <span class="chat__edge" data-arx="chat-edge" />
    <header class="chat__header" :style="{ '--trailing': `${trailing}px` }">
      <span class="tile is-square" data-arx="chat:list"><ArxSymbol name="line.3.horizontal" /></span>
      <span class="chat__trailing">
        <span v-if="chat.pinned" class="tile is-square" data-arx="chat:pin"><ArxSymbol name="pin.fill" weight="medium" /></span>
        <span class="tile is-square" :data-arx="embedded ? 'chat-page:more' : 'chat:more'"><ArxSymbol name="ellipsis" weight="medium" /></span>
        <span v-if="!embedded" class="tile is-square" data-arx="chat:hide"><ArxSymbol name="xmark" weight="medium" /></span>
      </span>
      <span class="chat__title tile" data-arx="chat:title">
        <b>{{ chat.title }}</b>
        <small v-if="!empty"><i>✳︎</i>{{ chat.model }}</small>
      </span>
    </header>

    <div v-if="empty" class="chat__empty">
      <template v-if="chat.suggestions.length">
        <strong>Suggestions</strong>
        <span v-for="(suggestion, index) in chat.suggestions" :key="suggestion" class="chat__row" :class="{ 'is-prominent': index === 0 }">
          <i><ArxSymbol :name="['text.alignleft', 'list.bullet', 'lightbulb'][index % 3]!" weight="light" /></i>
          <span>{{ suggestion }}</span>
          <em><ArxSymbol name="chevron.right" weight="semibold" /></em>
        </span>
      </template>
      <template v-if="chat.recents?.length">
        <strong :class="{ 'is-next': chat.suggestions.length }">Recent Chats</strong>
        <span v-for="recent in chat.recents" :key="recent" class="chat__row">
          <i><ArxSymbol name="bubble.left" weight="light" /></i>
          <span>{{ recent }}</span>
          <em><ArxSymbol name="chevron.right" weight="semibold" /></em>
        </span>
      </template>
    </div>

    <div v-else class="chat__body">
      <div class="chat__transcript">
        <template v-for="(message, index) in chat.messages" :key="index">
          <template v-if="message.role === 'user'">
            <div class="chat__ask tile">{{ message.text }}</div>
            <span v-if="message.attachments?.length" class="chat__thumbs is-sent"><i v-for="file in message.attachments" :key="file.id" :class="`is-${file.kind}`" /></span>
          </template>
          <div v-else class="chat__answer" :class="{ 'is-streaming': running && index === chat.messages.length - 1 }">
            <span v-if="message.tools" class="chat__tools" :class="{ 'is-failed': message.tools.failed }">
              <ArxSymbol :name="message.tools.failed ? 'exclamationmark.circle' : 'globe'" />{{ message.tools.label }}
            </span>
            <template v-for="(block, at) in blocks(message.text)" :key="at">
              <ul v-if="block.kind === 'list'">
                <li v-for="(item, row) in block.items" :key="row">
                  <i>{{ item.marker }}</i>
                  <span><template v-for="(part, n) in item.parts" :key="n"><b v-if="part.strong">{{ part.text }}</b><code v-else-if="part.code">{{ part.text }}</code><template v-else>{{ part.text }}</template></template></span>
                </li>
              </ul>
              <p v-else :class="block.kind === 'heading' ? `is-h${block.level}` : undefined">
                <template v-for="(part, n) in block.parts" :key="n"><b v-if="part.strong">{{ part.text }}</b><code v-else-if="part.code">{{ part.text }}</code><template v-else>{{ part.text }}</template></template>
              </p>
            </template>
          </div>
        </template>
        <p v-if="running" class="chat__thinking">
          <svg class="chat__orb" viewBox="-10 -10 20 20" aria-hidden="true"><circle v-for="n in 20" :key="n" :cx="orb(n).x" :cy="orb(n).y" r=".75" :style="{ animationDelay: `${-n * .085}s` }" /></svg>
          <span>Thinking…</span>
        </p>
      </div>
      <ArxChatDenialNote v-if="chat.denial" :denial="chat.denial" />
      <p v-if="!chat.kept" class="chat__note">This chat disappears 20 minutes after its last message, or when Arx quits. Pin it to keep it.</p>
    </div>

    <footer class="chat__dock">
      <div class="chat__composer tile" :class="{ 'is-dropping': chat.dropping }" data-arx="chat:composer">
        <TransitionGroup v-if="chat.attachments?.length" name="thumb" tag="div" class="chat__thumbs">
          <span v-for="file in chat.attachments" :key="file.id" class="chat__thumb" :data-arx="`attachment:${file.id}`">
            <i :class="`is-${file.kind}`" />
            <b :data-arx="`attachment-remove:${file.id}`"><ArxSymbol name="xmark" weight="bold" /></b>
          </span>
        </TransitionGroup>
        <span v-if="chat.draft" class="chat__input">{{ chat.draft }}<i /></span>
        <span v-else class="chat__input is-placeholder">{{ empty ? 'Message the assistant…' : 'Ask a follow-up…' }}</span>
        <div class="chat__controls">
          <span class="tile is-plus" data-arx="chat:plus"><ArxSymbol name="plus" /></span>
          <span class="tile chat__model"><i>✳︎</i>{{ chat.model }}<ArxSymbol name="chevron.down" weight="semibold" /></span>
          <span class="tile chat__send" :class="{ 'is-ready': chat.draft || running }" data-arx="chat:send"><ArxSymbol :name="running ? 'stop.circle.fill' : 'arrow.up.circle.fill'" /></span>
        </div>
      </div>
      <small v-if="empty" class="chat__plan">Chats count against your {{ chat.provider ?? 'Claude' }} plan.</small>
    </footer>
  </section>
</template>

<style scoped>
.chat {
  /* SwiftUI's `.secondary` under the chat's text color is half of it; where nothing sets a
     color it's the system's secondary label, and a placeholder is the tertiary one. */
  --secondary: color-mix(in srgb, var(--arx-text) 50%, transparent);
  --label: rgb(0 0 0 / .85);
  --label-secondary: rgb(0 0 0 / .5);
  --tertiary: rgb(0 0 0 / .26);
  /* BrowserTheme.fill, under a provider's mark, code and a file's chip. */
  --fill: rgb(255 255 255 / .22);
  /* ArxGlassTile: the regular material under a white fill at half strength, a touch lighter
     at the top, with a hairline edge, a lighter rim along the top and a soft shadow. */
  --tile: linear-gradient(rgb(255 255 255 / .46), rgb(255 255 255 / .36)), rgb(246 246 248 / .74);
  --tile-hairline: rgb(0 0 0 / .08);
  --tile-rim: #fff;
  --tile-shadow: rgb(0 0 0 / .08);
  /* The message card is the same glass at more height, so its lighter top fades further;
     the controls on it sit on that glass and read a little grayer. */
  --composer: linear-gradient(rgb(255 255 255 / .62), rgb(255 255 255 / .1)), rgb(222 222 226 / .7);
  --control: linear-gradient(rgb(255 255 255 / .35), rgb(255 255 255 / .25)), rgb(226 226 229 / .74);
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  background: transparent;
  box-shadow: -.5px 0 0 var(--arx-hairline);
  color: var(--arx-text);
  font-size: 13px;
  animation: chat-in .4s cubic-bezier(.2, .9, .25, 1);
  transition: width .35s cubic-bezier(.25, .8, .25, 1);
}

:root[data-theme="dark"] .chat {
  --label: rgb(255 255 255 / .85);
  --label-secondary: rgb(255 255 255 / .55);
  --tertiary: rgb(255 255 255 / .25);
  --fill: rgb(255 255 255 / .08);
  --tile: linear-gradient(rgb(255 255 255 / .055), rgb(255 255 255 / .0375)), rgb(44 44 48 / .74);
  --tile-hairline: rgb(255 255 255 / .06);
  --tile-rim: rgb(255 255 255 / .16);
  --tile-shadow: rgb(0 0 0 / .3);
  --composer: linear-gradient(rgb(255 255 255 / .045), rgb(255 255 255 / .008)), rgb(44 44 48 / .74);
  --control: var(--tile);
}

.chat.is-embedded {
  inset: 0;
  border-radius: 0;
  box-shadow: none;
  animation: none;
}

.chat__edge {
  position: absolute;
  inset: 0 auto 0 -4px;
  width: 8px;
}

/* A raised control (ArxRaisedButtonStyle): its corner is three eighths of its height. */
.tile {
  position: relative;
  display: inline-grid;
  flex: none;
  place-items: center;
  height: 34px;
  border-radius: 12.75px;
  background: var(--tile);
  box-shadow: inset 0 0 0 .5px var(--tile-hairline), 0 2px 10px var(--tile-shadow);
  color: color-mix(in srgb, var(--arx-text) 85%, transparent);
  font-size: 14px;
  backdrop-filter: blur(20px) saturate(1.6);
}

/* The rim: a 1 point edge, lighter at the top and gone by the middle. */
.tile::before {
  position: absolute;
  inset: 0;
  padding: 1px;
  border-radius: inherit;
  background: linear-gradient(var(--tile-rim), transparent 50%);
  content: "";
  mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
  pointer-events: none;
}

.tile.is-square {
  width: 34px;
}

.chat__header {
  position: relative;
  display: flex;
  flex: none;
  align-items: center;
  justify-content: space-between;
  padding: 12px 12px 8px;
}

.chat__trailing {
  display: flex;
  gap: 8px;
}

/* Centered whatever the sides hold, and cut short before it reaches the wider side. */
.chat__title {
  position: absolute;
  top: 12px;
  left: 50%;
  display: grid;
  justify-items: center;
  max-width: min(180px, 100% - 24px - 2 * (var(--trailing) + 8px));
  padding: 0 15.6px;
  translate: -50%;
}

.chat__title b {
  max-width: 100%;
  overflow: hidden;
  font-size: 12.5px;
  font-weight: 600;
  line-height: 15px;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.chat__title small {
  display: flex;
  gap: 3px;
  align-items: center;
  max-width: 100%;
  overflow: hidden;
  color: color-mix(in srgb, var(--arx-text) 42.5%, transparent);
  font-size: 10px;
  line-height: 13px;
  white-space: nowrap;
}

.chat__title small i,
.chat__model i {
  font-size: 11px;
  font-style: normal;
  font-weight: 600;
}

/* The conversation, from the bottom up: messages 14 apart, then the notes. */
.chat__body {
  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: flex-end;
  gap: 14px;
  width: 100%;
  min-height: 0;
  max-width: 748px;
  margin: 0 auto;
  padding: 4px 14px 14px;
  overflow: hidden;
}

.chat__transcript {
  display: flex;
  flex-direction: column;
}

/* Your message: a glass card that hugs its text at the trailing side. */
.chat__ask {
  display: block;
  align-self: flex-end;
  height: auto;
  max-width: calc(100% - 36px);
  margin-top: 20px;
  padding: 9px 12px;
  border-radius: 14px;
  color: var(--arx-text);
  font-size: 13px;
  line-height: 15.5px;
  animation: rise .3s ease-out;
}

/* A finished answer keeps room under it for its copy button, which shows on hover. */
.chat__answer {
  margin-top: 14px;
  padding: 0 2px 24px;
  font-size: 13.5px;
  line-height: 16px;
}

.chat__answer.is-streaming {
  padding-bottom: 0;
}

.chat__answer p,
.chat__answer ul {
  margin: 8.1px 0 0;
  padding: 0;
}

.chat__answer > :first-child {
  margin-top: 0;
}

.chat__answer .is-h1 { margin-top: 10.8px; font-size: 17.5px; font-weight: 600; line-height: 21px; }
.chat__answer .is-h2 { margin-top: 10.8px; font-size: 15.5px; font-weight: 600; line-height: 19px; }
.chat__answer .is-h3 { font-size: 14.5px; font-weight: 600; line-height: 17px; }

.chat__answer li {
  display: flex;
  gap: 6px;
  margin-top: 4.7px;
}

.chat__answer li:first-child {
  margin-top: 0;
}

.chat__answer li i {
  flex: none;
  min-width: 5px;
  color: var(--secondary);
  font-style: normal;
}

.chat__answer b { font-weight: 700; }

.chat__answer code {
  background: var(--fill);
  font: 12px ui-monospace, "SF Mono", Menlo, monospace;
}

/* What the assistant did in the browser for this answer: one chip in the accent, orange
   when a tool failed. */
.chat__tools {
  display: flex;
  gap: 3px;
  align-items: center;
  width: fit-content;
  margin: 0 0 8px;
  padding: 5px 9px;
  border-radius: 8px;
  background: color-mix(in srgb, var(--arx-accent) 10%, transparent);
  color: var(--arx-accent);
  font-size: 11.5px;
  font-weight: 500;
  line-height: 13px;
}

.chat__tools.is-failed {
  background: rgb(255 149 0 / .1);
  color: rgb(255 149 0);
}

.chat__tools :deep(svg) {
  font-size: 11px;
}

.chat__thinking {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 8px 0 0;
  padding: 0 2px;
  color: var(--secondary);
  font-size: 11px;
}

/* A ring of dots that slowly morphs while the model waits (ChatOrb's Breathing design). */
.chat__orb {
  flex: none;
  width: 20px;
  height: 20px;
  overflow: visible;
  animation: orb-turn 6s linear infinite;
}

.chat__orb circle {
  fill: color-mix(in srgb, var(--arx-text) 80%, transparent);
  transform-origin: 0 0;
  animation: orb-breathe 1.7s ease-in-out infinite;
}

/* The label shimmers: it's pale, and a band at full strength runs across it. */
.chat__thinking span {
  background: linear-gradient(90deg, color-mix(in srgb, var(--secondary) 50%, transparent) 35%, var(--secondary) 50%, color-mix(in srgb, var(--secondary) 50%, transparent) 65%) 0 0 / 300% 100%;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  animation: shimmer 2s linear infinite;
}

@keyframes orb-turn {
  to { rotate: 360deg; }
}

@keyframes orb-breathe {
  50% { scale: .9; opacity: .6; }
}

@keyframes shimmer {
  from { background-position: 100% 0; }
  to { background-position: 0 0; }
}

.chat__note {
  margin: 0;
  color: var(--label-secondary);
  font-size: 11px;
  line-height: 14px;
  text-align: center;
}

/* A new chat: suggestions down by the message card, the first one in the accent. */
.chat__empty {
  display: flex;
  flex: 1;
  flex-direction: column;
  justify-content: flex-end;
  gap: 4px;
  width: 100%;
  min-height: 0;
  max-width: 736px;
  margin: 0 auto;
  padding: 0 20px 6px;
  overflow: hidden;
}

.chat__empty strong {
  padding-bottom: 2px;
  font-size: 13px;
  font-weight: 600;
  line-height: 16px;
}

.chat__empty strong.is-next {
  padding-top: 11px;
}

.chat__row {
  display: flex;
  flex: none;
  align-items: center;
  gap: 10px;
  padding: 5px 0;
  line-height: 16px;
}

/* The title stops short of the chevron: the row's spacer keeps 8 between two gaps of 10. */
.chat__row > span {
  flex: 1;
  min-width: 0;
  margin-right: 18px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.chat__row i,
.chat__row em {
  display: grid;
  flex: none;
  place-items: center;
  width: 18px;
  color: var(--secondary);
  font-size: 13px;
}

.chat__row em {
  justify-items: end;
  width: 12px;
  color: color-mix(in srgb, var(--secondary) 60%, transparent);
  font-size: 9px;
}

.chat__row.is-prominent,
.chat__row.is-prominent i { color: var(--arx-accent); }
.chat__row.is-prominent em { color: color-mix(in srgb, var(--arx-accent) 60%, transparent); }

.chat__dock {
  display: grid;
  flex: none;
  gap: 6px;
  justify-items: center;
  width: 100%;
  max-width: 744px;
  margin: 0 auto;
  padding: 4px 12px 12px;
}

/* The message card: the header's glass, see-through over the conversation. */
.chat__composer {
  display: flex;
  flex-direction: column;
  place-items: stretch;
  gap: 10px;
  width: 100%;
  height: auto;
  padding: 10px;
  border-radius: 16px;
  background: var(--composer);
}

.chat__composer.is-dropping {
  box-shadow: inset 0 0 0 2px var(--arx-accent), 0 2px 10px var(--tile-shadow);
}

.chat__plan {
  margin-bottom: 1px;
  color: var(--label-secondary);
  font-size: 10px;
  line-height: 12px;
}

.chat__thumbs {
  display: flex;
  gap: 6px;
  padding: 1px 0;
}

.chat__thumbs.is-sent {
  align-self: flex-end;
  margin-top: 6px;
}

/* An image's thumbnail; in the message card its × sits over the corner. */
.chat__thumb {
  position: relative;
  padding: 4px 4px 0 0;
}

.chat__thumbs i {
  display: block;
  width: 44px;
  height: 44px;
  border-radius: 8px;
  box-shadow: inset 0 0 0 .5px color-mix(in srgb, var(--arx-text) 24%, transparent);
}

.chat__thumbs .is-image {
  background: linear-gradient(160deg, #8ec5fc, #e0c3fc);
}

.chat__thumbs .is-screenshot {
  background: linear-gradient(180deg, #e9e9ee 0 22%, #fff 22%), #fff;
}

.chat__thumbs .is-capture {
  background: repeating-linear-gradient(180deg, #fff 0 6px, #dfe3ea 6px 8px);
}

.chat__thumb b {
  position: absolute;
  top: 0;
  right: 0;
  display: grid;
  place-items: center;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: rgb(0 0 0 / .6);
  color: #fff;
  font-size: 7px;
}

.chat__input {
  min-height: 34px;
  padding: 0 4px;
  color: var(--arx-text);
  font-size: 13.5px;
  line-height: 16px;
}

.chat__input.is-placeholder {
  color: var(--tertiary);
}

.chat__input i {
  display: inline-block;
  width: 1.5px;
  height: 15px;
  margin-left: 1px;
  vertical-align: -3px;
  background: var(--arx-accent);
}

.thumb-enter-active,
.thumb-leave-active {
  transition: opacity .2s, transform .25s cubic-bezier(.3, .7, .2, 1.2);
}

.thumb-enter-from,
.thumb-leave-to {
  opacity: 0;
  transform: scale(.7);
}

/* +, the model in a grouped tile, and send: regular-size raised controls. */
.chat__controls {
  display: flex;
  align-items: center;
  gap: 6px;
}

.chat__controls .tile {
  height: 28px;
  border-radius: 10.5px;
  background: var(--control);
  font-size: 13px;
}

.tile.is-plus {
  width: 28px;
}

.chat__controls .chat__model {
  display: inline-flex;
  gap: 5px;
  align-items: center;
  padding: 0 4px;
  color: var(--label);
  font-size: 12px;
}

.chat__model i {
  display: grid;
  place-items: center;
  width: 18px;
  height: 18px;
  border-radius: 5px;
  background: var(--fill);
}

.chat__model :deep(svg) {
  margin-right: 1px;
  font-size: 7px;
}

/* Send is the text color once there's something to send, never the accent. */
.chat__send {
  margin-left: auto;
  padding: 0 7.2px;
  color: var(--label-secondary);
}

.chat__send.is-ready {
  color: var(--arx-text);
}

.chat__send :deep(svg) {
  font-size: 17px;
  opacity: .45;
}

.chat__send.is-ready :deep(svg) {
  opacity: 1;
}

@keyframes chat-in {
  from { opacity: 0; transform: translateX(24px); }
}

@keyframes rise {
  from { opacity: 0; transform: translateY(8px); }
}
</style>
