import { reactive } from 'vue'
import { removeTab } from '~/utils/arxModel'
import { defineArxScene } from '~/utils/arxScene'
import { command, searchRow } from './helpers'

const LOGINS = [
  { site: 'GitHub', user: 'max@capturecontext.dev', color: '#24292f' },
  { site: 'Linear', user: 'max@capturecontext.dev', color: '#5e6ad2' },
  { site: 'Figma', user: 'max@capturecontext.dev', color: '#a259ff' },
]

export default defineArxScene({
  caption: 'With no tab open, press ⌘K, type "1pass" and choose Open 1Password: its popup opens under the top of the window. Copy a password from it, then press Escape to close it.',
  setup(world) {
    world.spaces[0]!.open = ['arx']
    world.extensionPopup = null
  },
  async run(context) {
    const { world, wait, move, click, key, zoom } = context
    await move('tab:arx')
    world.hovered = 'tab:arx'
    await wait(600)
    await click('close:arx')
    world.hovered = null
    removeTab(world.spaces[0]!, 'arx')
    world.selected = null
    world.homepage = { tip: 3, total: 99, text: '⌘K opens the command bar: tabs, folders, spaces and commands, all in one search.', turn: 1 }
    await move([820, 560])
    await wait(1300)
    zoom([640, 300], 1.35)
    await command(context, '1pass', [
      { title: 'Open 1Password', subtitle: 'Extension', icon: { kind: 'symbol', name: 'puzzlepiece.extension' }, action: 'Open' },
      searchRow('1pass'),
    ], { combo: '⌘ K' })
    await wait(700)
    await key('↩ Return')
    world.commandBar = null
    // Hung by the middle of its top edge from the top of the window's content, under the title bar.
    const page = reactive({ kind: 'vault' as const, logins: LOGINS, selected: 0, copied: false })
    world.extensionPopup = { name: '1Password', color: '#1a66d6', x: 460, y: 28, w: 360, h: 282, key: true, page }
    await wait(1700)
    await click('vault:copy')
    page.copied = true
    await wait(1900)
    await key('esc')
    world.extensionPopup = null
    zoom(null)
    await move([820, 560])
    await wait(1200)
  },
})
