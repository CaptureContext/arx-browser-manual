import { openTab } from '~/utils/arxModel'
import { defineArxScene } from '~/utils/arxScene'
import { hide } from './helpers'

export default defineArxScene({
  caption: 'A link clicked in Messages opens in Little Arx, over the app, and it stays on top while you click Messages. Click the pin before the address and it\'s a regular window that Messages can cover. ⌘O moves the page into a space in your Arx window.',
  setup(world) {
    world.windowHidden = true
    world.overlays.push({ kind: 'messages', x: 300, y: 150, w: 560, h: 420 })
  },
  async run(context) {
    const { world, wait, click, key, move, label } = context
    const front = (kind: 'messages' | 'little') => {
      const at = world.overlays.findIndex(item => item.kind === kind)
      if (at >= 0) world.overlays.push(...world.overlays.splice(at, 1))
    }
    await wait(900)
    await click('message-link')
    world.overlays.push({ kind: 'little', x: 620, y: 70, w: 560, h: 640, tab: 'release' })
    const little = world.overlays.at(-1)!
    await move([900, 400])
    await wait(1400)
    await click([420, 480])
    label('Stays on top')
    await wait(1500)
    await click('little:pin')
    if (little.kind === 'little') little.floats = false
    await wait(1100)
    await click([420, 480])
    front('messages')
    label('A regular window')
    await wait(1600)
    await click([1040, 520])
    front('little')
    await wait(900)
    await key('⌘ O')
    hide(world, 'little')
    hide(world, 'messages')
    world.windowHidden = false
    world.space = 2
    openTab(world, 'release')
    await wait(2200)
  },
})
