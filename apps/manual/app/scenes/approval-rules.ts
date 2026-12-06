import type { ArxApproval } from '~/utils/arxModel'
import { demoSettings, ICON, openTab } from '~/utils/arxModel'
import { defineArxScene } from '~/utils/arxScene'
import { ALLOW_MENU, browse, cardMenu, CLICK_WARNING, clientPage } from './agent-parts'

const CLIENT = 'Claude Code'
const TAB = 'ridge-boots'
const TITLE = 'Ridge hiking boots · Trailgear'

const press = (element: string): ArxApproval => ({
  client: CLIENT,
  action: 'Click page reference',
  rows: [{ label: 'Target', value: TITLE }, { label: 'Page element', value: element }],
  warning: CLICK_WARNING,
  choices: true,
})

export default defineArxScene({
  caption: 'Allow once has a menu of other answers. Allow for 1 hour lets this assistant make changes in this profile without asking, so its next click runs with no card. The rule is on the client\'s page in Settings with the time it has left. Remove it, and the next click asks again.',
  setup(world) {
    world.tabs[TAB] = {
      id: TAB,
      title: TITLE,
      url: 'trailgear.example/boots/ridge',
      icon: ICON.shop('T', '#2f7d4f'),
      page: { kind: 'product', shop: 'Trailgear', name: 'Ridge hiking boots', price: '$159.00', check: 'passed', sizes: ['EU 42', 'EU 43', 'EU 44'] },
    }
    openTab(world, TAB)
  },
  async run(context) {
    const { world, wait, click, move, key, zoom } = context
    const page = world.tabs[TAB]!.page
    if (page.kind !== 'product') return
    await move([900, 420])
    await wait(600)
    world.agent = { approval: press('button: EU 43') }
    world.tabAgents = { [TAB]: 'needsYou' }
    await wait(1200)
    zoom([779, 590], 1.3)
    await cardMenu(context, 'approval:Allow once', ALLOW_MENU)
    await browse(context, ['Always on This Site', 'Always in This Space', 'Always in This Profile', 'Always Allow'])
    await browse(context, ['Allow for 1 hour'], 450)
    await click('menu:Allow for 1 hour', { stay: true })
    world.menu = null
    // The click runs, and for the next hour its changes in this profile don't ask.
    world.agent = { presence: { client: CLIENT } }
    world.tabAgents = { [TAB]: 'acting' }
    zoom(null)
    await wait(500)
    page.size = 'EU 43'
    await wait(900)
    page.added = true
    await wait(1200)
    world.agent = null
    world.tabAgents = {}

    // Settings → MCP → Clients → the assistant: the rule and the time it has left, with Remove.
    await key('⌘ ,')
    world.settings = demoSettings()
    const settings = world.settings
    settings.pane = 'agents'
    settings.agents = [{ name: CLIENT, detail: 'Connected, Ask first' }]
    await wait(700)
    await click(`agent:${CLIENT}`)
    const rule = [{
      header: 'Allowed Without Asking',
      rows: [{ label: 'All of Personal', detail: 'Changes\n59 min left', button: 'Remove' }],
      footer: 'What you allowed this client from an approval card’s other options. Uploads, payments, posts, deletions, downloads, scripts and site permissions still ask every time.',
    }]
    const sections = (rules: typeof rule) => clientPage({
      sessions: 1,
      allowed: rules,
      granted: 'Personal',
      preset: 'From Settings',
      presetDetail: 'Ask first\nReads pages, acts on them, organizes tabs, downloads and signs in. Asks before every change.',
    })
    settings.pane = 'custom'
    settings.custom = { pane: 'MCP', title: CLIENT, subtitle: 'MCP › Clients', back: true, sections: sections(rule) }
    await wait(1500)
    await click('act:Remove')
    settings.custom.sections = sections([])
    await wait(900)
    await key('⌘ W')
    world.settings = null
    await wait(400)
    // Without the rule, its next click asks again.
    world.agent = { approval: press('link: Cart (1)') }
    world.tabAgents = { [TAB]: 'needsYou' }
    await move([900, 420])
    await wait(2000)
  },
})
