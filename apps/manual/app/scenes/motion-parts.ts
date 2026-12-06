/* Gestures the window follows frame by frame, shared by the scenes about them. */
import type { SceneContext } from '~/utils/arxScene'

/** Calls `draw` on every frame for `ms`, with the seconds played so far and the part of the
    way (0 to 1). It holds still with a paused preview and keeps pace with a sped-up one. */
export async function frames({ wait }: SceneContext, ms: number, draw: (seconds: number, part: number) => void) {
  const speed = () => (window as { __arxSpeed?: number }).__arxSpeed ?? 1
  let played = 0
  let last = performance.now()
  while (played < ms) {
    await wait(16)
    const now = performance.now()
    played = Math.min(ms, played + Math.min(now - last, 100) * speed())
    last = now
    draw(played / 1000, played / ms)
  }
}

/** Slow at both ends, as fingers that start and stop on the trackpad are. */
export const ease = (part: number) => part < .5 ? 2 * part * part : 1 - (-2 * part + 2) ** 2 / 2
