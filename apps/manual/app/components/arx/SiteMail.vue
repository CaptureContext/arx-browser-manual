<script setup lang="ts">
import type { ArxPage } from '~/utils/arxModel'

// A stand-in mail site: a message, and a reply written under it with Send, the kind of
// press Arx always asks about. Once sent, the reply joins the thread. The targets are
// `mail:send`, and `mail:reply` for a file dropped onto the reply to attach it.
defineProps<{ page: Extract<ArxPage, { kind: 'mail' }> }>()
</script>

<template>
  <div class="mail">
    <header class="mail__bar"><b>Mail</b><span>Inbox</span><span>Sent</span><span>Drafts</span></header>
    <div class="mail__thread">
      <h1>{{ page.subject }}</h1>
      <article>
        <header><i>A</i><b>{{ page.to }}</b><small>9:12</small></header>
        <p>The room is booked until two, so I moved the design review to 3 pm. Does that still work for you?</p>
      </article>
      <article v-for="reply in page.replies" :key="reply" class="is-mine">
        <header><i>M</i><b>You</b><small>9:20</small></header>
        <p>{{ reply }}</p>
      </article>
      <article v-if="page.sent" class="is-mine">
        <header><i>M</i><b>You</b><small>Just now</small></header>
        <p>{{ page.body }}</p>
      </article>
      <div v-else class="mail__reply" :class="{ 'is-dropping': page.dropping }" data-arx="mail:reply">
        <small>To: {{ page.to }}</small>
        <p>{{ page.body }}</p>
        <div v-if="page.attachments?.length" class="mail__attachments">
          <span v-for="name in page.attachments" :key="name"><i>PDF</i>{{ name }}</span>
        </div>
        <footer><span class="mail__send" data-arx="mail:send">Send</span><span>Discard</span></footer>
      </div>
      <Transition name="mail-note"><span v-if="page.sent" class="mail__note">Message sent</span></Transition>
    </div>
  </div>
</template>

<style scoped>
.mail {
  position: absolute;
  inset: 0;
  overflow: hidden;
  background: #f6f8fc;
  color: #1d1d1f;
  font-size: 14px;
  line-height: 1.5;
}

.mail :where(b, h1) {
  color: inherit;
}

.mail :where(h1, p) {
  margin: 0;
}

.mail__bar {
  display: flex;
  gap: 18px;
  align-items: baseline;
  padding: 14px 28px;
  border-bottom: 1px solid #e3e8f0;
  background: #fff;
  color: #6b7280;
  font-size: 13px;
}

.mail__bar b {
  margin-right: 8px;
  color: #2563eb;
  font-size: 19px;
}

.mail__thread {
  display: grid;
  gap: 12px;
  max-width: 640px;
  margin: 0 auto;
  padding: 22px 24px 0;
}

.mail h1 {
  font-size: 20px;
  line-height: 1.25;
}

.mail article,
.mail__reply {
  display: grid;
  gap: 8px;
  padding: 14px 16px;
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 0 0 1px #e3e8f0;
}

.mail article header {
  display: flex;
  gap: 10px;
  align-items: center;
}

.mail article header i {
  display: grid;
  flex: none;
  place-items: center;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background: #e07a5f;
  color: #fff;
  font-size: 12px;
  font-style: normal;
  font-weight: 600;
}

.mail article.is-mine header i {
  background: #2563eb;
}

.mail article header small {
  margin-left: auto;
  color: #9ca3af;
}

/* The reply being written: the draft, with Send under it. */
.mail__reply {
  box-shadow: 0 0 0 1px #c7d2e5, 0 6px 18px rgb(37 99 235 / .08);
}

.mail__reply.is-dropping {
  box-shadow: 0 0 0 2px #2563eb, 0 6px 18px rgb(37 99 235 / .16);
  background: #f5f8ff;
}

.mail__attachments {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.mail__attachments span {
  display: flex;
  gap: 8px;
  align-items: center;
  padding: 6px 12px 6px 6px;
  border-radius: 8px;
  background: #f1f4f9;
  font-size: 13px;
}

.mail__attachments i {
  display: grid;
  place-items: center;
  width: 24px;
  height: 28px;
  border-radius: 4px;
  background: #fff;
  box-shadow: 0 0 0 1px #d6d6db;
  color: #e5484d;
  font-size: 8px;
  font-style: normal;
  font-weight: 700;
}

.mail__reply small {
  padding-bottom: 8px;
  border-bottom: 1px solid #eef1f6;
  color: #6b7280;
}

.mail__reply footer {
  display: flex;
  gap: 14px;
  align-items: center;
  margin-top: 4px;
  color: #6b7280;
  font-size: 13px;
}

.mail__send {
  padding: 7px 20px;
  border-radius: 18px;
  background: #2563eb;
  color: #fff;
  font-weight: 600;
}

.mail__note {
  justify-self: center;
  margin-top: 6px;
  padding: 7px 14px;
  border-radius: 8px;
  background: #1f2937;
  color: #fff;
  font-size: 13px;
}

.mail-note-enter-active {
  transition: opacity .2s, transform .2s;
}

.mail-note-enter-from {
  opacity: 0;
  transform: translateY(6px);
}
</style>
