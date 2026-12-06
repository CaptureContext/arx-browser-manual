import type { ArxDenial } from '~/utils/arxModel'
import { demoSettings } from '~/utils/arxModel'
import { defineArxScene } from '~/utils/arxScene'
import { CLICK_WARNING, clientPage } from './agent-parts'

const ASSISTANT = 'Arx Assistant · Work'
const SITE = 'www.tripo3d.ai'
// Work's own preset is Read only, the most any assistant may do there, whatever its own access says.
const REFUSED = 'Not in the Read only preset of Work: Interact with pages'
const denial = (client: string, site = SITE): ArxDenial => ({ client, detail: REFUSED, site })

export default defineArxScene({
  caption: 'Arx refuses a click that the Work profile\'s Read only preset leaves out, and the chat says so while the page stays yours to use. Allow on the site tells the assistant, and its click asks before it runs. The site is listed on the client\'s page in Settings until you remove it. Another assistant\'s refusal shows at the top of the page and fades.',
  setup(world) {
    world.space = 2
    world.tabs.tripo = {
      id: 'tripo',
      title: 'Tripo AI',
      url: SITE,
      icon: { kind: 'letter', letter: 'T', bg: '#1d1d1f', fg: '#f6d04d' },
      page: { kind: 'studio' },
    }
    world.spaces[2]!.open = ['tripo', 'w-repos']
    world.selected = 'tripo'
    world.chat = {
      width: 440,
      title: 'Sign in with Google',
      model: 'Claude Opus',
      messages: [{ role: 'user', text: 'Sign in with Google on this page' }],
      suggestions: [],
      thinking: false,
      running: true,
    }
  },
  async run({ world, wait, click, move, swipe, key, zoom }) {
    const chat = world.chat!
    const page = world.tabs.tripo!.page
    if (page.kind !== 'studio') return
    await move([560, 470])
    await wait(700)
    // The click is refused: the tool's chip says it didn't work, and the note says what refused it.
    chat.running = false
    chat.messages.push({ role: 'assistant', text: 'I couldn\'t press **Sign in with Google**: Arx refused the click.', tools: { label: 'click didn\'t work', failed: true } })
    chat.denial = denial(ASSISTANT)
    await wait(1500)
    // Nothing waits for an answer: the page scrolls as before.
    await swipe([0, -90], { at: [560, 470], ms: 600 })
    page.scroll = 230
    await wait(800)
    await swipe([0, 90], { at: [560, 470], ms: 600 })
    page.scroll = 0
    await wait(300)
    zoom([1010, 560], 1.4)
    await wait(300)
    await click('denial:Allow on site')
    // The note goes, the chat says what was allowed, and the assistant gets a turn to retry.
    chat.denial = null
    chat.messages.push({ role: 'user', text: `Allowed Interact with pages on ${SITE}` })
    chat.running = true
    await wait(1000)
    zoom(null)
    // Read only asks before every change, so the click it may now make asks first.
    world.agent = {
      approval: {
        client: ASSISTANT,
        action: 'Click page reference',
        rows: [{ label: 'Target', value: 'Tripo AI' }, { label: 'Page element', value: 'button: Sign in with Google' }],
        warning: CLICK_WARNING,
        choices: true,
      },
    }
    await wait(1300)
    await click('approval:Allow once')
    world.agent = { presence: { client: ASSISTANT } }
    await wait(500)
    page.choosing = true
    chat.running = false
    chat.messages.push({ role: 'assistant', text: 'Google asks which account to use.', tools: { label: 'Used: click' } })
    await wait(1100)
    world.agent = null

    // Settings → MCP → Clients → the assistant: the site, with Remove.
    await key('⌘ ,')
    world.settings = demoSettings()
    const settings = world.settings
    settings.pane = 'agents'
    settings.agents = [{ name: ASSISTANT, detail: 'Standard' }, { name: 'Claude Code', detail: 'Connected, Standard' }]
    await wait(700)
    await click(`agent:${ASSISTANT}`)
    const allowed = [{ header: 'Allowed on sites', rows: [{ label: `${SITE} in Work`, detail: 'Interact with pages', button: 'Remove' }] }]
    const sections = (rules: typeof allowed) => clientPage({
      sessions: 0,
      allowed: rules,
      granted: 'Work',
      preset: 'Standard',
      presetDetail: 'Reads pages, acts on them, organizes tabs, downloads and signs in. Asks before closing or removing.\nLimited to Read only in Work',
    })
    settings.pane = 'custom'
    settings.custom = { pane: 'MCP', title: ASSISTANT, subtitle: 'MCP › Clients', back: true, sections: sections(allowed) }
    await wait(1400)
    await click('act:Remove')
    settings.custom.sections = sections([])
    await wait(900)
    await key('⌘ W')
    world.settings = null
    await wait(300)
    await click('chat:hide')
    world.chat = null
    await click('tab:w-repos')
    world.selected = 'w-repos'
    await wait(500)
    // Another assistant, refused on this page: its note takes its pill's place, and fades.
    world.agent = { denial: denial('Claude Code', 'github.com') }
    await move([760, 330])
    await wait(2500)
    world.agent.denial = null
    await wait(700)
  },
})
