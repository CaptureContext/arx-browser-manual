import { reactive } from 'vue'
import { defineArxScene } from '~/utils/arxScene'

const TRANSLATE = { name: 'Google Translate', color: '#4285f4' }

export default defineArxScene({
  caption: 'Click Google Translate in the site menu: its popup opens in a small window of its own, just under where you clicked, ready to type in. Click the page and it stays above the window. Drag it by its top to move it, and click Close when you\'re done.',
  setup(world) {
    world.selected = 'repos'
    world.extensionPopup = null
  },
  async run({ world, wait, move, click, drag, type, zoom, rect, point }) {
    zoom([330, 330], 1.4)
    await click('site-info')
    world.siteMenu = {
      host: 'github.com', confirmClear: false,
      extensions: [{ name: '1Password', color: '#1a66d6' }, { name: 'Units', color: '#2e9d6a' }, TRANSLATE],
      permissions: [
        { label: 'Camera', icon: 'video', value: 'Ask' },
        { label: 'Microphone', icon: 'mic', value: 'Ask' },
        { label: 'Notifications', icon: 'bell', value: 'Ask' },
      ],
    }
    await wait(1100)
    await move(`extension:${TRANSLATE.name}`)
    await wait(350)
    // The window hangs by the middle of its top edge from the foot of the tile.
    const [x, y, w, h] = rect(`extension:${TRANSLATE.name}`)
    await click(`extension:${TRANSLATE.name}`, { stay: true })
    world.siteMenu = null
    const page = reactive({ kind: 'translate' as const, text: '' })
    world.extensionPopup = { ...TRANSLATE, x: x + w / 2 - 160, y: y + h, w: 320, h: 140, key: true, page }
    const popup = world.extensionPopup
    await wait(900)
    await type('Guten Morgen', (value) => { page.text = value }, { cps: 11 })
    await wait(900)
    await click([820, 470])
    popup.key = false
    await wait(1300)
    await move('extension-popup:header')
    const [fromX, fromY] = point('extension-popup:header')
    const grip = { x: fromX - popup.x, y: fromY - popup.y }
    await drag('extension-popup:header', [fromX + 250, fromY + 90], {
      hold: 250,
      onMove: (toX, toY) => {
        popup.key = true
        popup.x = toX - grip.x
        popup.y = toY - grip.y
      },
    })
    await wait(900)
    await click('extension-popup:close')
    world.extensionPopup = null
    zoom(null)
    await wait(1200)
  },
})
