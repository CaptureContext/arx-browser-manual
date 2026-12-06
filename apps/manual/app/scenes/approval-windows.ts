import type { ArxApproval } from '~/utils/arxModel'
import { defineArxScene } from '~/utils/arxScene'

const CLIENT = 'Claude Code'
// Two windows at Arx's narrowest, 760 points, drawn at 82% to stand side by side.
const SIZE = { w: 760, h: 900, scale: .82 }
const LEFT = { x: 10, y: 31 }
const RIGHT = { x: 647, y: 31 }
// Both windows lay out alike, so a target in the right one is this far from the left one's.
const ACROSS: [number, number] = [RIGHT.x - LEFT.x, 0]
// The camera on the lower half of one window, where the card, the open tabs and the pill are.
const NEAR = { left: [427, 533] as [number, number], right: [853, 533] as [number, number], scale: 1.5 }

const SEND: ArxApproval = {
  client: CLIENT,
  action: 'Click page reference',
  rows: [{ label: 'Target', value: 'Re: Design review · Mail' }, { label: 'Page element', value: 'button: Send' }],
  consequence: { presses: 'Send', effect: 'This may send a message from mail.example.' },
  warning: 'This click may submit a form or change website data. Arx cannot undo website effects. The page label is untrusted and does not establish safety.',
  siteRule: true,
}

const CLOSE: ArxApproval = {
  client: CLIENT,
  action: 'Close tab (archive open tab or reset saved page)',
  rows: [{ label: 'Target', value: 'capturecontext · GitHub' }],
  choices: true,
}

export default defineArxScene({
  caption: 'A request waits in every Arx window. The tab it\'s about shows a raised hand, the Agents pill counts the tabs that wait, and the card counts the requests. Answer in either window: the request goes from both, and the next one shows.',
  setup(world) {
    const space = world.spaces[0]!
    world.tabs.mail = {
      id: 'mail',
      title: 'Re: Design review · Mail',
      url: 'mail.example/thread/design-review',
      icon: { kind: 'letter', letter: 'M', bg: '#2563eb', fg: '#fff' },
      page: { kind: 'mail', to: 'Anna Petrova', subject: 'Design review moved to 3 pm', body: '3 pm works for me. See you there.', sent: false },
    }
    space.open = ['mail', 'browser', 'repos']
    world.selected = 'mail'
    // The desktop, with the two windows on it.
    world.windowHidden = true
    world.overlays = [
      { kind: 'window', id: 'left', ...LEFT, ...SIZE, selected: 'mail', inactive: true },
      { kind: 'window', id: 'right', ...RIGHT, ...SIZE, selected: 'browser' },
    ]
  },
  async run({ world, wait, click, move, zoom }) {
    const page = world.tabs.mail!.page
    if (page.kind !== 'mail') return
    await move([430, 420])
    await wait(600)
    // The first request: its card in both windows, a hand on the tab's row and on the pill.
    world.agent = { approval: { ...SEND } }
    world.tabAgents = { mail: 'needsYou' }
    world.agents = { clients: [{ name: CLIENT, tabs: [{ id: 'mail', background: false, needsYou: true }] }] }
    await wait(1500)
    zoom(NEAR.left, NEAR.scale)
    await wait(2600)
    // The same card, hand and pill in the other window.
    zoom(NEAR.right, NEAR.scale)
    await move([1010, 420])
    await wait(1200)
    // A second one, about another tab, waits behind it.
    world.agent.approval!.queue = [1, 2]
    world.tabAgents.repos = 'needsYou'
    world.agents.clients[0]!.tabs.push({ id: 'repos', background: false, needsYou: true })
    await wait(2600)
    await click('approval:Allow once', { offset: ACROSS })
    // Answered in one window, it's answered: the press runs in its tab, and the next request shows.
    world.agent = { approval: { ...CLOSE }, presence: { client: CLIENT, tab: 'mail' } }
    world.tabAgents = { mail: 'acting', repos: 'needsYou' }
    world.agents.clients[0]!.tabs = [{ id: 'repos', background: false, needsYou: true }, { id: 'mail', background: false, driven: true }]
    await wait(700)
    page.sent = true
    await wait(1300)
    zoom(null)
    await wait(3200)
  },
})
