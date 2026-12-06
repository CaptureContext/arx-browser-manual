import { demoSettings } from '~/utils/arxModel'
import { defineArxScene } from '~/utils/arxScene'
import { browse, cardMenu, CLICK_WARNING, mcpPane } from './agent-parts'

const CLIENT = 'Claude Code'
const TAB = 'w-gmail'
const TITLE = 'Design review moved to 3 pm - Gmail'
const FIRST = '3 pm works for me. See you there.'
const SECOND = 'I\'ll bring the new sidebar mockups.'

export default defineArxScene({
  caption: 'A press that sends a message asks every time. Decline\'s menu holds Never on This Site; Always on This Site lets the press go, and the next Send on this site runs with no card. Your answer is in Settings → MCP, under Always and Never on Sites, until you remove it.',
  setup(world) {
    world.space = 2
    const tab = world.tabs[TAB]!
    tab.title = TITLE
    tab.page = { kind: 'mail', to: 'Anna Petrova', subject: 'Design review moved to 3 pm', body: FIRST, sent: false }
    world.selected = TAB
  },
  async run(context) {
    const { world, wait, click, move, key, swipe, zoom } = context
    const page = world.tabs[TAB]!.page
    if (page.kind !== 'mail') return
    await move([900, 330])
    await wait(600)
    world.agent = {
      approval: {
        client: CLIENT,
        action: 'Click page reference',
        rows: [{ label: 'Target', value: TITLE }, { label: 'Page element', value: 'button: Send' }],
        consequence: { presses: 'Send', effect: 'This may send a message from mail.google.com.' },
        warning: CLICK_WARNING,
        siteRule: true,
      },
    }
    world.tabAgents = { [TAB]: 'needsYou' }
    await wait(1700)
    zoom([779, 610], 1.3)
    // Decline's arrow: the lasting no.
    const never = [{ label: 'Never on This Site' }]
    await cardMenu(context, 'approval:Decline', never)
    await browse(context, ['Never on This Site'], 900)
    await key('esc')
    world.menu = null
    await wait(400)
    await click('approval:Always on This Site')
    // The press goes, and from now on Send on this site follows the client's own approval setting.
    world.agent = { presence: { client: CLIENT } }
    world.tabAgents = { [TAB]: 'acting' }
    zoom(null)
    await wait(500)
    page.sent = true
    await wait(1600)
    // A second message: written and sent with no card.
    page.replies = [FIRST]
    page.body = ''
    page.sent = false
    await wait(500)
    for (const word of SECOND.match(/\S+\s*/g) ?? []) {
      page.body += word
      await wait(70)
    }
    await wait(600)
    page.sent = true
    await wait(1600)
    world.agent = null
    world.tabAgents = {}

    // Settings → MCP: the answer, with Remove.
    await key('⌘ ,')
    world.settings = demoSettings()
    const settings = world.settings
    const rule = [{
      header: 'Always and Never on Sites',
      rows: [{ label: 'mail.google.com in Work', detail: 'Always allow “Send”', button: 'Remove' }],
      footer: 'Your answers on the approval card, for every assistant in that profile. Payments always ask.',
    }]
    settings.pane = 'custom'
    settings.custom = { pane: 'MCP', title: 'MCP', sections: mcpPane(rule), scroll: 0 }
    await wait(900)
    await swipe([0, -90], { at: [760, 470], ms: 600 })
    settings.custom.scroll = 150
    await wait(1500)
    await click('act:Remove')
    settings.custom.sections = mcpPane([])
    await move([760, 330])
    await wait(1100)
  },
})
