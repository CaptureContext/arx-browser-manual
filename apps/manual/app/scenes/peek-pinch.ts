import { PINCH, PINCH_RESPONSE, settle } from '~/utils/arxMotion'
import { defineArxScene } from '~/utils/arxScene'
import { ease, frames } from './motion-parts'

export default defineArxScene({
  caption: 'Pinch apart over a Peek and it grows with your fingers; let go most of the way and it carries on to the page’s size and is the tab. Pinch together over another and it shrinks and fades while the page behind comes back: let go well shrunk and it closes.',
  setup(world) {
    world.selected = 'browser'
    world.peek = { tab: 'app-software', origin: [640, 330], open: true }
  },
  async run(context) {
    const { world, move, wait, click, key, label, pointer, point } = context
    // The card and the page behind follow the fingers' scale on every frame.
    const follow = (scale: number) => {
      world.peek!.pinch = scale
      pointer.fingers = { dx: 0, dy: 0, spread: scale }
    }
    const pinch = (from: number, to: number, ms: number) => frames(context, ms, (_, part) => follow(from + (to - from) * ease(part)))

    await wait(500)
    await move([779, 430])
    await wait(250)

    // Apart: the card grows toward the pane, laid out again at each width, its buttons and
    // shadow fading. Let go past the threshold and its spring carries it the rest of the way.
    label('Pinch')
    follow(1)
    await wait(250)
    await pinch(1, 1.24, 1500)
    await wait(200)
    pointer.fingers = null
    const lifted = world.peek!.pinch!
    await frames(context, 420, (seconds) => {
      world.peek!.pinch = PINCH.full + settle(lifted - PINCH.full, 0, seconds, PINCH_RESPONSE)
    })
    // At its size the card hands its page to the tab under it, and goes at once. The tab is
    // directly after the one the Peek was over.
    world.peek!.pinch = PINCH.full
    const open = world.spaces[0]!.open
    open.splice(open.indexOf('browser') + 1, 0, 'app-software')
    world.selected = 'app-software'
    await wait(450)
    world.peek = null
    await wait(1300)

    // Another Peek, over the new tab.
    await move('link:web-page')
    await key('⇧ Click')
    await click('link:web-page', { stay: true })
    world.peek = { tab: 'web-page', origin: point('link:web-page'), open: true }
    await wait(1200)
    await move([779, 430])
    await wait(250)

    // Together, halfway: the card shrinks and fades, and the page behind starts back. Apart
    // again and it's as it was. Together past the threshold, and letting go closes it.
    label('Pinch')
    follow(1)
    await wait(250)
    await pinch(1, .9, 800)
    await wait(200)
    await pinch(.9, 1, 700)
    await wait(200)
    label('Pinch')
    await pinch(1, .72, 1000)
    await wait(200)
    pointer.fingers = null
    world.peek!.open = false
    await wait(500)
    world.peek = null
    await wait(1100)
  },
})
