import type { ArxMenuItem } from '~/utils/arxModel'
import { defineArxScene } from '~/utils/arxScene'

// The Arx menu while an update waits: its second item reads Install Update… instead of
// Check for Updates….
const ARX_MENU: ArxMenuItem[] = [
  { label: 'About Arx' },
  { label: 'Install Update…' },
  { separator: true },
  { label: 'Settings…', shortcut: '⌘,' },
  { label: 'Welcome to Arx…' },
  { separator: true },
  { label: 'Services', submenu: true },
  { separator: true },
  { label: 'Hide Arx', shortcut: '⌘H' },
  { label: 'Hide Others', shortcut: '⌥⌘H' },
  { label: 'Show All', disabled: true },
  { separator: true },
  { label: 'Quit Arx', shortcut: '⌘Q' },
]

// The Arx title in the menu bar, above the window's top left corner.
const ARX_TITLE: [number, number] = [-26, -47]

export default defineArxScene({
  caption: 'When Arx finds a new version, an Update button appears at the foot of the sidebar. Rest the pointer on it to read what a click will do, then click: the update opens in its own window. Remind Me Later closes it and the button stays, and the Arx menu reads Install Update….',
  setup(world) {
    world.selected = 'browser'
    world.update = null
    world.updateAlert = null
    world.helpTag = null
    world.menuBar = { items: ARX_MENU, open: false }
  },
  async run({ world, wait, move, click, zoom, pointer }) {
    zoom([150, 740], 1.5)
    await move([560, 560])
    await wait(900)
    world.update = {}
    await wait(1300)
    await move('update')
    world.update.hovered = true
    // A help tag takes a moment to show, under the pointer.
    await wait(900)
    world.helpTag = { x: pointer.x + 2, y: pointer.y + 20, text: 'A new version of Arx is available. Click to install it.' }
    await wait(2400)
    world.helpTag = null
    world.update.pressed = true
    await click('update', { stay: true })
    world.update.pressed = false
    await wait(150)
    zoom([640, 330], 1.5)
    world.updateAlert = {
      version: '0.4.0',
      installed: '0.3.0',
      notes: {
        lead: 'Arx 0.4.0 lets you drag a tab out of the sidebar into a window of its own, and Little Arx can now float on top or sit among your windows. Downloads fill the sidebar\'s Library button as they run, and the command bar and launcher have a new look. Assistants get background tabs of their own, pages that render with no window, page recordings, and better ways to ask for you when they need you. The engine moves to Helium 0.22.7.',
        sections: [{
          title: '✨ New',
          items: [
            { name: 'Tab Tear-Off', text: 'Drag a tab out of Arx\'s windows and a small window with its page follows the pointer. Let go over the desktop and it grows into a Little Arx window, or drop it on a Little Arx window to move the tab in' },
          ],
        }],
      },
    }
    world.update.hovered = false
    await move([760, 560])
    await wait(2800)
    await click('update-alert:Remind Me Later')
    world.updateAlert = null
    zoom(null)
    await wait(1300)
    zoom([0, 0], 1.6)
    await move(ARX_TITLE)
    await wait(250)
    await click(ARX_TITLE, { stay: true })
    world.menuBar!.open = true
    await wait(3200)
    await click(ARX_TITLE, { stay: true })
    world.menuBar!.open = false
    zoom(null)
    await move([640, 420])
    await wait(900)
  },
})
