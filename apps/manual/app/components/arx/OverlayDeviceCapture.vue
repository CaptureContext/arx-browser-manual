<script setup lang="ts">
import type { ArxOverlay } from '~/utils/arxModel'

// Device capture's popover (DeviceCapturePopover): a sketch of the shot on its gradient,
// the portrait switch, the background's hue with the hues under it, Capture, and the two
// plain captures. 264 wide, 14 around, 12 between its parts. Targets are `devcap:portrait`,
// `devcap:slider`, `devcap:handle` and `devcap:capture`.
defineProps<{ item: Extract<ArxOverlay, { kind: 'devicecapture' }> }>()
</script>

<template>
  <section class="devcap" :style="{ left: `${item.x}px`, top: `${item.y}px` }">
    <div class="devcap__preview">
      <!-- The canvas hugs the device: a window for a page, a phone for portrait. -->
      <span
        class="devcap__canvas"
        :class="{ 'is-phone': item.portrait }"
        :style="{ background: `linear-gradient(to bottom right, hsl(${item.hue * 360} 80% 72%), hsl(${item.hue * 360 + 32} 62% 46%))` }"
      >
        <span class="devcap__device">
          <span class="devcap__details"><i /><i /><i /></span>
          <span class="devcap__screen"><b /><b /><b /><b /><b /></span>
        </span>
      </span>
    </div>
    <span class="devcap__line" data-arx="devcap:portrait">Capture in Portrait Mode<ArxControlSwitch :on="item.portrait" /></span>
    <div class="devcap__background">
      <small>Background</small>
      <span class="devcap__slider" data-arx="devcap:slider" :style="{ '--at': item.hue }"><i /><b data-arx="devcap:handle" /></span>
      <span class="devcap__hues" />
    </div>
    <ArxControlButton kind="primary" class="devcap__capture" data-arx="devcap:capture">Capture</ArxControlButton>
    <span class="devcap__more">
      <ArxControlButton size="small">Plain Screenshot</ArxControlButton>
      <ArxControlButton size="small">Capture Area</ArxControlButton>
    </span>
  </section>
</template>

<style scoped>
.devcap {
  position: absolute;
  display: grid;
  justify-items: start;
  gap: 12px;
  box-sizing: border-box;
  width: 264px;
  padding: 14px;
  border-radius: 14px;
  background: var(--arx-menu);
  box-shadow: 0 0 0 .5px var(--sys-separator), 0 10px 36px rgb(0 0 0 / .24);
  backdrop-filter: blur(30px) saturate(1.6);
  color: var(--sys-label);
  font-size: 13px;
  line-height: 16px;
  animation: devcap-in .18s ease-out;
}

.devcap__preview {
  display: grid;
  place-items: center;
  width: 100%;
  height: 132px;
}

.devcap__canvas {
  position: relative;
  display: block;
  width: 183px;
  height: 132px;
  border-radius: 10px;
  transition: width .25s ease;
}

.devcap__canvas.is-phone {
  width: 77px;
}

/* The device: a window with its bar and three buttons, or a phone with its speaker. */
.devcap__device {
  --unit: 12.9px;

  position: absolute;
  inset: 12.5px 13px;
  overflow: hidden;
  border-radius: 4px;
  background: rgb(236 236 236);
  box-shadow: 0 2px 8px rgb(0 0 0 / .28);
}

:root[data-theme="dark"] .devcap__device {
  background: rgb(56 56 58);
  box-shadow: 0 2px 8px rgb(0 0 0 / .45);
}

.is-phone .devcap__device {
  --unit: 3.8px;

  inset: 14.5px 14px;
  border-radius: 7px;
}

.devcap__details {
  position: absolute;
  top: 3px;
  left: 4px;
  display: flex;
  gap: 2.5px;
}

.devcap__details i {
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: rgb(0 0 0 / .28);
}

:root[data-theme="dark"] .devcap__details i {
  background: rgb(255 255 255 / .3);
}

.is-phone .devcap__details {
  top: 2.5px;
  left: calc(50% - 3px);
}

.is-phone .devcap__details i {
  width: 6px;
  height: 2px;
  border-radius: 1px;
}

.is-phone .devcap__details i + i {
  display: none;
}

/* The page, sketched in twelfths of its width: a heading, a picture and three lines. */
.devcap__screen {
  position: absolute;
  inset: 9px 1px 1px;
  display: grid;
  align-content: start;
  justify-items: start;
  gap: calc(var(--unit) * .6);
  overflow: hidden;
  padding: var(--unit);
  border-radius: 3px;
  background: rgb(250 250 250);
  color: rgb(0 0 0 / .55);
}

:root[data-theme="dark"] .devcap__screen {
  background: rgb(41 41 41);
  color: rgb(255 255 255 / .7);
}

.is-phone .devcap__screen {
  inset: 1.5px;
  padding-top: calc(var(--unit) + 5px);
  border-radius: 6px;
}

.devcap__screen b {
  width: calc(var(--unit) * 9.5);
  height: calc(var(--unit) * .5);
  border-radius: calc(var(--unit) * .2);
  background: currentColor;
  opacity: .35;
}

.devcap__screen b:first-child {
  width: calc(var(--unit) * 5);
  height: calc(var(--unit) * .9);
  border-radius: calc(var(--unit) * .3);
  opacity: 1;
}

.devcap__screen b:nth-child(2) {
  width: 100%;
  height: calc(var(--unit) * 3);
  border-radius: calc(var(--unit) * .3);
  opacity: .5;
}

.devcap__screen b:last-child {
  width: calc(var(--unit) * 6);
}

.devcap__line {
  display: flex;
  align-items: center;
  gap: 8px;
}

.devcap__background {
  display: grid;
  gap: 6px;
  width: 100%;
}

.devcap__background small {
  color: var(--sys-secondary);
  font-size: 12px;
  line-height: 15px;
}

/* The system's small slider: a 4-point track, filled up to a pill of a thumb. */
.devcap__slider {
  position: relative;
  height: 14px;
}

.devcap__slider::before,
.devcap__slider i {
  position: absolute;
  top: 5px;
  left: 0;
  height: 4px;
  border-radius: 2px;
  content: '';
}

.devcap__slider::before {
  right: 0;
  background: var(--sys-fill);
  box-shadow: inset 0 0 0 .5px var(--sys-separator);
}

.devcap__slider i {
  width: calc(var(--at) * (100% - 18px) + 9px);
  background: var(--arx-accent);
}

.devcap__slider b {
  position: absolute;
  top: 0;
  left: calc(var(--at) * (100% - 18px));
  width: 18px;
  height: 14px;
  border-radius: 7px;
  background: #fff;
  box-shadow: 0 0 0 .5px rgb(0 0 0 / .08), 0 1px 3px rgb(0 0 0 / .22);
}

.devcap__hues {
  height: 4px;
  border-radius: 2px;
  background: linear-gradient(to right in hsl longer hue, hsl(0 80% 72%), hsl(360 80% 72%));
}

.devcap__capture,
.devcap__more {
  justify-self: center;
}

.devcap__more {
  display: flex;
  gap: 8px;
}

@keyframes devcap-in {
  from { opacity: 0; transform: scale(.96); }
}
</style>
