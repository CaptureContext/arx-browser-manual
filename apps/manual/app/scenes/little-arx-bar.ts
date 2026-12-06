import type { ArxCommandRow } from '~/utils/arxModel'
import { ICON } from '~/utils/arxModel'
import { defineArxScene } from '~/utils/arxScene'
import { hide, show, typedRows } from './helpers'

// The bar's window is the bar and 8 points around it, 12 in from the screen's top right
// corner (LittleArxPanel.launcherFrame); the bar is 490 wide.
const BAR = { x: 1280 - 12 - 8 - 490, y: 12 + 8 }
// Expanded, the window keeps its top edge and its middle, kept on the screen: 1200 × 800 at
// most, less 40 across and 60 down of the screen (resizeContent, browserSize).
const WINDOW = { x: 80, y: 12, w: 1200, h: 740 }

// An empty bar lists the profile's recent history, then its open tabs (littleArxSuggestions).
const SUGGESTIONS: ArxCommandRow[] = [
  { title: 'Swift.org', subtitle: 'swift.org/', icon: ICON.swift },
  { title: 'Web browser - Wikipedia', subtitle: 'en.wikipedia.org/wiki/Web_browser', icon: ICON.wiki },
  { title: 'Apple Developer', subtitle: 'developer.apple.com/', icon: ICON.apple },
  { title: 'Arx: a free, open-source browser for Mac', subtitle: 'arxbrowser.net/', icon: ICON.arx },
  { title: 'capturecontext · GitHub', subtitle: 'github.com/capturecontext', icon: ICON.github },
]
// Typing narrows them; a suggestion keeps its address without the scheme.
const MATCHES: ArxCommandRow[] = [
  { title: 'Swift.org', subtitle: 'swift.org/', icon: ICON.swift },
  { title: 'Swift Forums', subtitle: 'forums.swift.org/', icon: ICON.swift },
]

export default defineArxScene({
  caption: 'With the global shortcut on, ⌥⌘A opens Little Arx\'s bar over another app, at the top right: the search field, and under it what the profile visited lately, with the profile at one corner and Actions ⌘K at the other. Type a site and press Return, and the bar becomes a Little Arx window, the pin before the address.',
  setup(world) {
    world.windowHidden = true
    world.desktop = true
    world.overlays.push({
      kind: 'app', id: 'notes', x: 120, y: 130, w: 600, h: 440, title: 'Notes', heading: 'Talk outline',
      lines: [
        { text: 'Why structured concurrency' },
        { text: 'Tasks, groups and cancellation' },
        { text: 'Actors, and what they protect' },
        { text: 'Check the evolution proposals for the exact wording' },
      ],
    })
  },
  async run(context) {
    const { world, wait, key, type, move, zoom } = context
    await move([470, 400])
    await wait(700)
    await key('⌥ ⌘ A')
    const launcher = show(world, {
      kind: 'launcher', ...BAR, profile: 'Personal',
      bar: { query: '', completion: '', rows: SUGGESTIONS, highlighted: 0, agent: false },
    })
    zoom([1015, 200], 1.45)
    await wait(2400)
    await type('swift.org', (value) => {
      launcher.bar.query = value
      launcher.bar.rows = [...MATCHES, ...typedRows(value)]
    }, { cps: 11 })
    await wait(1100)
    await key('↩ Return')
    // The same window, resized at once: no spring, and nothing opens.
    hide(world, 'launcher')
    show(world, { kind: 'little', ...WINDOW, tab: 'swift', inPlace: true })
    zoom(null)
    await move([330, 120])
    await wait(3200)
  },
})
