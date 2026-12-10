import { openTab } from '~/utils/arxModel'
import { defineArxScene } from '~/utils/arxScene'
import { hide, show } from './helpers'
import { ROW } from './sign-in-parts'

export default defineArxScene({
  caption: 'On a site that asks for a passkey, its passkeys lead the list, and the other sources follow as one row each. Open Saved in Arx to see its suggestions, then click its name to go back.',
  setup(world) {
    openTab(world, 'signin')
    const page = world.tabs.signin!.page
    if (page.kind === 'signin') page.passkey = true
  },
  async run(context) {
    const { world, wait, click, move, rect, zoom } = context
    zoom([780, 330], 1.35)
    await click('signin:user')
    await wait(350)
    const [x, y, w, h] = rect('signin:user')
    const top = { kind: 'autofill' as const, x, y: y + h + 4, w, grouped: true }
    const list = show(world, {
      ...top,
      rows: [ROW.passkey('capturecontext'), { ...ROW.source('Typed Before', 1), divider: true }, ROW.source('Saved in Arx', 1)],
      footer: [ROW.anotherDevice, ROW.openPasswords],
      selected: null,
    })
    await wait(1100)
    await move('autofill:1')
    list.selected = 1
    await wait(400)
    await move('autofill:2')
    list.selected = 2
    await wait(450)
    await click('autofill:2', { stay: true })
    // Inside a source: its name stays at the top while its rows scroll under it.
    hide(world, 'autofill')
    show(world, { ...top, header: 'Saved in Arx', rows: [ROW.password('capturecontext')], selected: 0 })
    await wait(1500)
    await click('autofill:header', { stay: true })
    hide(world, 'autofill')
    show(world, {
      ...top,
      rows: [ROW.passkey('capturecontext'), { ...ROW.source('Typed Before', 1), divider: true }, ROW.source('Saved in Arx', 1)],
      footer: [ROW.anotherDevice, ROW.openPasswords],
      selected: 0,
    })
    await move('autofill:0')
    await wait(1800)
    hide(world, 'autofill')
    zoom(null)
    await wait(600)
  },
})
