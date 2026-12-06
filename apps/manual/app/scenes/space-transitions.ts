import type { ArxSettings } from '~/utils/arxModel'
import { demoSettings } from '~/utils/arxModel'
import type { SpaceTransitionStyle } from '~/utils/arxMotion'
import { settle, SPACE_RESPONSE } from '~/utils/arxMotion'
import type { SceneContext } from '~/utils/arxScene'
import { defineArxScene } from '~/utils/arxScene'
import { windowBackground } from './appearance-parts'
import { pick } from './helpers'
import { ease, frames } from './motion-parts'

const STYLES: { style: SpaceTransitionStyle, title: string }[] = [
  { style: 'scroll', title: 'Scroll' },
  { style: 'lightweight', title: 'Lightweight' },
  { style: 'magnetic', title: 'Magnetic' },
]

/** Settings → Appearance & Sound, scrolled to Sidebar. Window material's rows are the
    appearance's own: light and dark each have theirs. */
function appearance(transition: string): ArxSettings {
  const dark = document.documentElement.dataset.theme === 'dark'
  const settings = demoSettings()
  settings.pane = 'custom'
  settings.custom = {
    pane: 'Appearance & Sound',
    title: 'Appearance & Sound',
    scroll: 560,
    sections: [
      windowBackground({ level: 'global', dots: [{ x: .3, y: .62, color: '#7a8cf5' }], intensity: .4, matchSite: { on: false, inherited: null }, accent: { inherited: null, selected: null } }),
      {
        header: 'Window material',
        caption: 'What shows behind the window\'s color while windows are see-through: the system\'s blur of the desktop, with a veil over it, black in dark appearance and white in light. Light and dark appearance each have their own.',
        rows: [
          { label: 'Edit for', segments: { options: ['Light', 'Dark'], on: dark ? 1 : 0 } },
          { label: 'State', popup: 'Always active' },
          { label: 'Veil', slider: dark ? .05 : .6, value: dark ? '5%' : '60%' },
          { label: 'Empty page', slider: dark ? .08 : .1, value: dark ? '8%' : '10%' },
        ],
      },
      {
        header: 'Sidebar',
        rows: [{ label: 'Position', segments: { options: ['Left', 'Right'], on: 0 } }, { label: 'Space transition', popup: transition }],
        footer: 'Space transition sets how the page area moves when you switch spaces: at once, or along with the sidebar. With Reduce Motion on in Accessibility settings, it always changes at once.',
      },
      {
        header: 'Sound',
        rows: [{ label: 'Sound feedback', toggle: false }],
        footer: 'Quiet sounds when a capture is copied or saved, a download finishes, or one of them doesn’t work. They follow your Mac’s alert volume and stay silent while a tab plays sound or the microphone is in use.',
      },
    ],
  }
  return settings
}

/** The track came to rest on a space. The Peek belongs to its tab's space: it's parked, not
    closed, while the window shows another, and is back at once with its page. */
async function rest({ world, wait }: SceneContext, on: number) {
  world.space = on
  if (world.peek && on !== 0) {
    // By now the page it rode with is out of sight.
    world.peek.parked = true
    await wait(20)
  }
  else if (world.peek) {
    world.peek.parked = false
  }
  world.spaceMove = null
}

/** ⌥⌘→ and ⌥⌘←: the sidebar's track goes to the space on its landing spring, critically
    damped, and the page area moves on the same frames. */
async function slide(context: SceneContext, style: SpaceTransitionStyle, to: number) {
  const { world } = context
  const from = Math.round(world.space)
  world.spaceMove = { style, from, to, progress: 0 }
  await frames(context, 300, (seconds) => {
    const left = settle(from - to, 0, seconds, SPACE_RESPONSE)
    world.space = to + left
    world.spaceMove!.progress = 1 - Math.abs(left / (from - to))
  })
  await rest(context, to)
}

export default defineArxScene({
  caption: 'Scroll, Lightweight and Magnetic, chosen in Settings → Appearance & Sound → Sidebar → Space transition and tried with ⌥⌘→ and ⌥⌘←: the page moves with the sidebar, and a Peek goes with its page. A slow swipe turned back before halfway returns the page.',
  setup(world) {
    world.selected = 'browser'
    world.peek = { tab: 'app-software', origin: [640, 330], open: true }
  },
  async run(context) {
    const { world, key, wait, click, move, zoom, label, pointer } = context
    let chosen = 'Instant'
    for (const { style, title } of STYLES) {
      await key('⌘ ,')
      world.settings = appearance(chosen)
      zoom([640, 400], 1.15)
      await wait(450)
      await click('popup:Space transition')
      await pick(context, ['Instant', ...STYLES.map(item => item.title)].map(item => ({ label: item, checked: item === chosen })), title, { leftward: true })
      chosen = title
      world.settings.custom!.sections[2]!.rows[1]!.popup = title
      await wait(450)
      await key('⌘ W')
      world.settings = null
      zoom(null)
      await wait(350)
      await key('⌥ ⌘ →')
      await slide(context, style, 1)
      await wait(700)
      await key('⌥ ⌘ ←')
      await slide(context, style, 0)
      await wait(500)
    }

    // A slow swipe toward the next space: the track goes with the fingers, and the page area
    // with it. They turn back before halfway and lift still moving, so it lands where it set
    // out, on the same spring, from the speed it had.
    const style = STYLES[STYLES.length - 1]!.style
    const REACH = .46
    const BACK = .22
    await move([215, 610])
    await wait(200)
    label('Two-finger swipe')
    world.spaceMove = { style, from: 0, to: 1, progress: 0 }
    const follow = (progress: number) => {
      world.space = progress
      world.spaceMove!.progress = progress
      pointer.fingers = { dx: -240 * progress, dy: 0 }
    }
    follow(0)
    await frames(context, 1500, (_, part) => follow(REACH * ease(part)))
    await wait(250)
    const TURN = .45
    await frames(context, TURN * 1000, (_, part) => follow(REACH - BACK * part * part))
    pointer.fingers = null
    const from = REACH - BACK
    await frames(context, 300, (seconds) => {
      const left = settle(from, -2 * BACK / TURN, seconds, SPACE_RESPONSE)
      world.space = left
      world.spaceMove!.progress = left
    })
    await rest(context, 0)
    await wait(600)
  },
})
