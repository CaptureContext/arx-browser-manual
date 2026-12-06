<script setup lang="ts">
// macOS's own switch, as `Toggle().toggleStyle(.switch)` draws it at `.controlSize(.small)`
// (Settings rows) and `.mini` (route and handler rows): a capsule track with a capsule
// thumb. On takes the accent, as the system tints it in a key window.
withDefaults(defineProps<{ on?: boolean, size?: 'small' | 'mini', disabled?: boolean }>(), { size: 'small' })
</script>

<template>
  <span class="switch" :class="[`is-${size}`, { 'is-on': on, 'is-off': disabled }]"><i /></span>
</template>

<style scoped>
.switch {
  position: relative;
  display: block;
  flex: none;
  width: 44px;
  height: 20px;
  border-radius: 10px;
  background: rgb(0 0 0 / .11);
  box-shadow: inset 0 0 0 .5px rgb(0 0 0 / .04);
  transition: background .2s;
}

:root[data-theme="dark"] .switch {
  background: rgb(255 255 255 / .1);
  box-shadow: none;
}

.switch i {
  position: absolute;
  top: 2.5px;
  left: 2px;
  width: 26px;
  height: 15px;
  border-radius: 7.5px;
  background: #fff;
  box-shadow: 0 0 0 .5px rgb(0 0 0 / .04), 0 1px 2.5px rgb(0 0 0 / .14);
  transition: left .22s cubic-bezier(.3, .7, .2, 1.1);
}

.switch.is-on,
:root[data-theme="dark"] .switch.is-on {
  background: var(--arx-accent);
}

.switch.is-on i { left: 16px; }

.switch.is-mini {
  width: 35px;
  height: 16px;
  border-radius: 8px;
}

.switch.is-mini i {
  top: 2px;
  left: 2px;
  width: 21px;
  height: 12px;
  border-radius: 6px;
}

.switch.is-mini.is-on i { left: 12px; }

.switch.is-off { opacity: .5; }
</style>
