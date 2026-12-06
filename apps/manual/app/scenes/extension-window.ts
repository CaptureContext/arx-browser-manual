import { defineArxScene } from '~/utils/arxScene'
import { hide, show } from './helpers'

export default defineArxScene({
  caption: 'Click 1Password in the site menu: its popup opens, locked. Click Unlock, and the extension\'s own window opens in a Little Arx in front, ready to type in. When 1Password unlocks and closes it, the Little Arx goes too.',
  setup(world) {
    world.selected = 'repos'
    world.extensionPopup = null
  },
  async run(context) {
    const { world, wait, click, type, move, zoom, rect } = context
    zoom([330, 330], 1.4)
    await click('site-info')
    world.siteMenu = {
      host: 'github.com', confirmClear: false,
      extensions: [{ name: 'Emoji', color: '#e3743c' }, { name: 'Units', color: '#2e9d6a' }, { name: '1Password', color: '#1a66d6' }],
      permissions: [
        { label: 'Camera', icon: 'video', value: 'Ask' },
        { label: 'Microphone', icon: 'mic', value: 'Ask' },
        { label: 'Notifications', icon: 'bell', value: 'Ask' },
      ],
    }
    await wait(1100)
    await move('extension:1Password')
    await wait(350)
    // The popup's window hangs by the middle of its top edge from the foot of the tile.
    const [x, y, w, h] = rect('extension:1Password')
    await click('extension:1Password', { stay: true })
    world.siteMenu = null
    world.extensionPopup = { name: '1Password', color: '#1a66d6', x: x + w / 2 - 150, y: y + h, w: 300, h: 170, key: true, page: { kind: 'locked' } }
    await wait(1300)
    await click('vault:unlock')
    world.extensionPopup = null
    zoom(null)
    show(world, { kind: 'little', x: 340, y: 90, w: 620, h: 520, tab: 'unlock', space: 'Personal', profile: 'Personal' })
    const page = world.tabs.unlock!.page
    if (page.kind !== 'unlock') return
    await wait(400)
    await move('unlock:field')
    await wait(700)
    // Dots only: the preview counts keystrokes and never holds a password.
    await type('············', (value) => { page.typed = value.length }, { cps: 14 })
    await wait(500)
    context.label('Unlocked')
    await wait(700)
    hide(world, 'little')
    page.typed = 0
    await move([780, 430])
    await wait(1800)
  },
})
