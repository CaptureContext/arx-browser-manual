import { openTab } from '~/utils/arxModel'
import { defineArxScene } from '~/utils/arxScene'
import { hide, show, touchID } from './helpers'
import { ROW } from './sign-in-parts'

export default defineArxScene({
  caption: 'Click the username field: what you typed there before and the saved account are listed right below it, each with where it comes from and what it is. Pick the saved password, confirm with Touch ID, and Arx fills the username and the password.',
  setup(world) {
    openTab(world, 'signin')
  },
  async run(context) {
    const { world, wait, click, key, move, rect, zoom } = context
    const page = world.tabs.signin!.page
    if (page.kind !== 'signin') return
    zoom([780, 330], 1.35)
    await click('signin:user')
    await wait(350)
    const [x, y, w, h] = rect('signin:user')
    const list = show(world, {
      kind: 'autofill', x, y: y + h + 4, w, grouped: true,
      // The default sources' order: Typed Before, then Saved in Arx; Open Passwords ends the list.
      rows: [
        ROW.typed('hello@capturecontext.dev'),
        ROW.password('capturecontext'),
      ],
      footer: [ROW.openPasswords],
      selected: null,
    })
    await wait(900)
    await move('autofill:0')
    list.selected = 0
    await wait(450)
    await move('autofill:1')
    list.selected = 1
    await wait(500)
    await click('autofill:1', { stay: true })
    hide(world, 'autofill')
    await touchID(context, 'Arx is trying to fill a saved password.')
    page.user = 'capturecontext'
    // The page shows dots for whatever fills its password field; a preview never holds a real one.
    page.password = '············'
    await wait(1200)
    await key('↩ Return')
    await wait(300)
    page.signedIn = true
    zoom(null)
    await wait(1800)
  },
})
