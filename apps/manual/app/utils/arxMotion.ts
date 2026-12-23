/*
  Arx's motion that follows the fingers, as its code computes it: the page area moving between
  spaces (SpaceTransitionMath and SpaceTransitionLayout in arx-browser's design system), a pinch
  over a Peek (BrowserPeekPinch) and the springs both settle on. A scene sets a progress or a
  scale frame by frame; the components draw what these say for it.
*/

export type SpaceTransitionStyle = 'scroll' | 'lightweight' | 'magnetic'

/** Where a page area is drawn during a space transition: moved sideways and scaled about its centre, under black at `dim`. */
export interface SpaceCard {
  translation: number
  scale: number
  dim: number
}

const clamp = (value: number, low = 0, high = 1) => Math.min(Math.max(value, low), high)
const smooth = (x: number) => x * x * (3 - 2 * x)

// SpaceTransitionMath: Interspace's values.
const SCALE_INSET = .06
const SCALE_DISTANCE = .36
const DIM = .3
const GAP = 28
const MAGNETIC_INSET = .22
// SpaceTransitionLayout: Scroll keeps the page card's margin on both sides of the gap, and darkens less.
const SCROLL_GAP = 16
const SCROLL_DARKNESS = .25

const magneticScale = (offset: number) => 1 - MAGNETIC_INSET * smooth(Math.min(Math.abs(offset), 1))

// Two neighbours always have the gap between their edges, though both change size as they move.
function magneticPosition(offset: number, gap: number) {
  const t = Math.abs(offset)
  const sign = offset < 0 ? -1 : 1
  if (t <= 1) return sign * t * ((magneticScale(t) + magneticScale(1 - t)) / 2 + gap)
  const far = magneticScale(1)
  return sign * ((1 + far) / 2 + gap + (t - 1) * (far + gap))
}

function spaceCard(style: SpaceTransitionStyle, offset: number, progress: number, width: number): SpaceCard {
  if (style === 'scroll') return { translation: offset * (width + SCROLL_GAP), scale: 1, dim: SCROLL_DARKNESS * Math.min(Math.abs(offset), 1) }
  if (style === 'lightweight') {
    // Smallest in the middle of the way, full size at both ends.
    const travel = Math.abs(progress - Math.round(progress))
    const scale = 1 - SCALE_INSET * smooth(clamp(travel / SCALE_DISTANCE))
    return { translation: offset * (width * scale + GAP), scale, dim: DIM * clamp(Math.abs(offset)) }
  }
  return { translation: magneticPosition(offset, GAP / Math.max(width, 1)) * width, scale: magneticScale(offset), dim: DIM * clamp(Math.abs(offset)) }
}

/** The page area the window showed and the one it's going to, `progress` of the way (0 to 1),
    `direction` 1 toward a later space and -1 toward an earlier one, each `width` points wide. */
export function spaceCards(style: SpaceTransitionStyle, progress: number, direction: number, width: number) {
  const signed = progress * direction
  return {
    outgoing: spaceCard(style, -signed, signed, width),
    incoming: spaceCard(style, direction - signed, signed, width),
  }
}

/** A critically damped spring `seconds` after it set out `offset` from its stop at `velocity`
    a second: what is left of the offset. A speed that would carry it past the stop is held to
    the fastest that doesn't (SidebarTrack's landing, BrowserPeekPinchSpring). */
export function settle(offset: number, velocity: number, seconds: number, response: number) {
  const rate = 2 * Math.PI / response
  let slope = velocity + rate * offset
  if (slope * offset < 0) slope = 0
  return (offset + slope * seconds) * Math.exp(-rate * seconds)
}

/** The sidebar's spring between spaces, and a Peek's after a pinch: their responses, in seconds. */
export const SPACE_RESPONSE = .2
export const PINCH_RESPONSE = .32

/** BrowserMetrics.Peek.Pinch, in the fingers' scale: 1 where they started. */
export const PINCH = { expand: 1.15, full: 1.3, dismiss: .8, restored: .7, minimum: .5, maximum: 1.6 }

/** A Peek's card and the page behind it at the fingers' `scale` (BrowserPeekPinch.appearance and
    underlay): apart, the card grows to the pane, its corners become the page card's and its
    buttons and shadow fade; together, it shrinks and fades while the page behind comes back. */
export function peekPinch(scale = 1) {
  const expansion = clamp((scale - 1) / (PINCH.full - 1))
  const recede = 1 - clamp((1 - scale) / (1 - PINCH.restored))
  return {
    expansion,
    radius: 12.86 + (10 - 12.86) * expansion,
    chrome: 1 - Math.min(expansion / .5, 1),
    shadow: 1 - expansion,
    cardScale: scale >= 1 ? 1 : Math.max(scale, PINCH.minimum),
    cardOpacity: scale >= 1 ? 1 : 1 - .65 * Math.min((1 - scale) / (1 - PINCH.dismiss), 1),
    behind: { scale: 1 - .025 * recede, blur: 10 * recede * recede, opacity: 1 - .3 * recede },
  }
}
