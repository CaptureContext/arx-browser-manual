import { demoSettings } from '~/utils/arxModel'
import { defineArxScene } from '~/utils/arxScene'
import { browse, cardMenu, CLICK_WARNING, clientPage } from './agent-parts'

const CLIENT = 'Claude Code'
const TAB = 'w-gmail'
const TITLE = 'Design review moved to 3 pm - Gmail'
const FIRST = '3 pm works for me. See you there.'
const SECOND = 'I\'ll bring the new sidebar mockups.'

export default defineArxScene({
  caption: 'A press that sends a message asks every time, until you say otherwise. Decline\'s menu holds Never on This Site. Remember › Always on mail.google.com covers sending messages by this assistant on that site, with a warning in red, and the next Send there runs with no card. The rule is on the client\'s page in Settings until you remove it.',
  setup(world) {
    world.space = 2
    const tab = world.tabs[TAB]!
    tab.title = TITLE
    tab.page = { kind: 'mail', to: 'Anna Petrova', subject: 'Design review moved to 3 pm', body: FIRST, sent: false }
    world.selected = TAB
  },
  async run(context) {
    const { world, wait, click, move, key, zoom } = context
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
        choices: true,
        site: 'mail.google.com',
        covers: 'Allows sending messages by Claude Code without asking, on mail.google.com.',
      },
    }
    world.tabAgents = { [TAB]: 'needsYou' }
    await wait(1700)
    zoom([779, 560], 1.3)
    // Decline's arrow: the lasting no.
    const never = [{ label: 'Never on This Site' }]
    await cardMenu(context, 'approval:Decline', never)
    await browse(context, ['Never on This Site'], 900)
    await key('esc')
    world.menu = null
    await wait(400)
    await click('approval:remember:Always on mail.google.com')
    world.agent!.approval!.remember = 'Always on mail.google.com'
    await wait(1800)
    await click('approval:Allow')
    // The press goes, and from now on this assistant's sending on this site doesn't ask.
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

    // Settings → MCP → Clients → the assistant: the rule, with Remove.
    await key('⌘ ,')
    world.settings = demoSettings()
    const settings = world.settings
    const rule = [{
      header: 'Allowed Without Asking',
      rows: [{ label: 'mail.google.com in Work', detail: 'Allows sending messages without asking', button: 'Remove' }],
      footer: 'What you allowed this client on approval cards. Each rule covers one kind of action: allowing changes never allows uploads or payments.',
    }]
    const sections = (rules: typeof rule) => clientPage({
      sessions: 1,
      allowed: rules,
      granted: 'Work',
      preset: 'From Settings',
      presetDetail: 'Ask first\nReads pages, acts on them, organizes tabs, downloads and signs in. Asks before every change.',
    })
    settings.pane = 'custom'
    settings.custom = { pane: 'MCP', title: CLIENT, subtitle: 'MCP › Clients', back: true, sections: sections(rule), scroll: 0 }
    await wait(900)
    await wait(1500)
    await click('act:Remove')
    settings.custom.sections = sections([])
    await move([760, 330])
    await wait(1100)
  },
})
