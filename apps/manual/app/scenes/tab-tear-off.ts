import { removeTab } from '~/utils/arxModel'
import { defineArxScene } from '~/utils/arxScene'
import { show } from './helpers'

// The camera's scale while a tab is out of the window: far enough back to show the desktop
// beside and under it, where a Little Arx window fits.
const SCALE = .66
// A tab's small window is 26% of the window it leaves (TabTearOffController.miniScale).
const MINI = { w: 1280 * .26, h: 800 * .26 }
// Little Arx opens 1200 × 800 with its toolbar under the pointer, centered on it
// (LittleArxPanel.droppedFrame).
const dropped = (x: number, y: number): [number, number, number, number] => [x - 600, y - 20, 1200, 800]
const within = (x: number, y: number, [left, top, w, h]: [number, number, number, number]) => x >= left && x <= left + w && y >= top && y <= top + h
const WINDOW_FRAME: [number, number, number, number] = [0, 0, 1280, 800]
// Where the first tab is let go: on the desktop, right of the window.
const DROP: [number, number] = [1440, 480]

export default defineArxScene({
  caption: 'Drag a tab out of the window: a small window with its page follows the pointer, and folds away back over the sidebar. Let go over the desktop and it grows into a Little Arx window. Drop another tab on Little Arx and it moves in, while the page that was there goes back to the sidebar.',
  setup(world) {
    world.desktop = true
  },
  async run(context) {
    const { world, wait, move, drag, zoom } = context
    const space = world.spaces[0]!

    // One drag: inside the window the sidebar's own pill follows the pointer; outside every
    // window the small window does; over a Little Arx the window lights up instead.
    const carry = (id: string) => {
      const tear = show(world, { kind: 'tearoff', tab: id, x: 0, y: 0, w: MINI.w, h: MINI.h, shown: false })
      return {
        tear,
        follow(x: number, y: number) {
          const little = world.overlays.find(item => item.kind === 'little')
          const overLittle = little?.kind === 'little' && within(x, y, [little.x, little.y, little.w, little.h])
          const inside = !overLittle && within(x, y, WINDOW_FRAME)
          if (little?.kind === 'little') little.dropTarget = overLittle
          // The row stays lifted for the whole drag; its pill is drawn only in the window.
          world.drag = { id, x: inside ? x : -9999, y: inside ? y : -9999 }
          Object.assign(tear, { x, y, shown: !inside && !overLittle })
        },
      }
    }

    await wait(500)
    await move('tab:repos')
    await wait(400)
    zoom([640, 400], SCALE)
    await wait(700)

    const first = carry('repos')
    await drag('tab:repos', DROP, {
      hold: 350,
      onMove: first.follow,
      via: [
        { to: [215, 905], hold: 1100 },
        { to: [190, 705], hold: 900 },
        { to: [250, 915], hold: 250 },
        { to: [1350, 890] },
      ],
    })
    // Dropped outside every window: the tab leaves the sidebar and its small window grows
    // into the Little Arx window's frame, which then shows there.
    world.drag = null
    removeTab(space, 'repos')
    first.tear.frame = dropped(...DROP)
    await wait(760)
    const [x, y, w, h] = first.tear.frame
    world.overlays.splice(world.overlays.indexOf(first.tear), 1, { kind: 'little', x, y, w, h, tab: 'repos', inPlace: true })
    await wait(1500)

    const second = carry('browser')
    await drag('tab:browser', [1260, 870], {
      hold: 1000,
      onMove: second.follow,
      via: [{ to: [240, 900], hold: 450 }],
    })
    // Dropped on Little Arx: the tab takes its place, and the page it showed goes back to its
    // space as the first open tab, selected.
    world.drag = null
    world.overlays = world.overlays.filter(item => item !== second.tear)
    const little = world.overlays.find(item => item.kind === 'little')
    if (little?.kind === 'little') Object.assign(little, { tab: 'browser', dropTarget: false })
    removeTab(space, 'browser')
    space.open.unshift('repos')
    world.selected = 'repos'
    await move([1560, 1010])
    await wait(2400)
  },
})
