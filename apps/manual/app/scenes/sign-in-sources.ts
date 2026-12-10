import type { SignInSource } from './sign-in-parts'
import { defineArxScene } from '~/utils/arxScene'
import { pick } from './helpers'
import { defaultSignInPage, openSignInPage, signInSections } from './sign-in-parts'

const LIMITS = ['0', '1', '2', '3', '4', '5', 'All']

export default defineArxScene({
  caption: 'Drag a source to change the order the list follows, turn one off with its switch, and choose how many typed-before entries show. Once you change something, the profile has its own choices, and Use Default goes back.',
  setup(world) {
    openSignInPage(world, defaultSignInPage())
  },
  async run(context) {
    const { world, wait, click, drag, rect, zoom } = context
    const view = world.settings!.custom!
    const page = defaultSignInPage()
    const redraw = () => { view.sections = signInSections(page) }
    zoom([640, 330], 1.2)
    await wait(900)

    // Saved in Arx to the top: the list moves as the pointer passes the other sources.
    const source = 'Saved in Arx' as SignInSource
    page.dragged = source
    const [gx, , gw] = rect('grip:Typed Before')
    const [, top] = rect('row:Typed Before')
    await drag(`grip:${source}`, [gx + gw / 2, top + 8], {
      hold: 350,
      onMove: (_, y) => {
        page.dragged = source
        const others = page.order.filter(item => item !== source)
        const at = others.findIndex(item => {
          const [, top, , height] = rect(`row:${item}`)
          return y < top + height / 2
        })
        const next: SignInSource[] = [...others]
        next.splice(at === -1 ? others.length : at, 0, source)
        if (next.join() !== page.order.join()) {
          page.order = next
          redraw()
        }
      },
    })
    page.dragged = undefined
    page.custom = true
    redraw()
    await wait(900)

    await click('switch:From This Page')
    page.off = ['From This Page']
    redraw()
    await wait(800)

    await click('popup:Typed-before suggestions')
    await pick(context, LIMITS.map(label => ({ label, checked: label === page.typed })), '3', { leftward: true })
    page.typed = '3'
    redraw()
    await wait(2200)
    zoom(null)
    await wait(600)
  },
})
