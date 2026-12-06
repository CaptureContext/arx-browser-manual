import { ICON, openTab } from '~/utils/arxModel'
import { defineArxScene } from '~/utils/arxScene'

const CLIENT = 'Claude Code'
const TAB = 'ridge-boots'
const SIZES = ['EU 42', 'EU 43', 'EU 44']

export default defineArxScene({
  caption: 'An assistant meets a captcha in a background tab and hands the tab to you: it moves into your space and comes forward with what the assistant needs at its foot. Pass the check and press Done. Later it asks which size, and you pick an answer.',
  setup(world) {
    world.tabs[TAB] = {
      id: TAB,
      title: 'Ridge hiking boots · Trailgear',
      url: 'trailgear.example/boots/ridge',
      icon: ICON.shop('T', '#2f7d4f'),
      page: { kind: 'product', shop: 'Trailgear', name: 'Ridge hiking boots', price: '$159.00', check: 'waiting', sizes: SIZES },
    }
    openTab(world, 'browser')
    world.agents = { clients: [{ name: CLIENT, tabs: [{ id: TAB, background: true }] }] }
  },
  async run({ world, wait, click, move, zoom }) {
    const space = world.spaces[0]!
    const page = world.tabs[TAB]!.page
    if (page.kind !== 'product') return
    await wait(1300)
    // browser_handoff: the background tab moves to the space in front and comes forward, still
    // the assistant's own, with the line at its foot.
    world.agents = null
    space.open.push(TAB)
    world.selected = TAB
    world.tabAgents = { [TAB]: 'opened' }
    world.agent = { needsYou: { client: CLIENT, kind: 'handoff', text: 'Pass the captcha', takeOver: true } }
    await wait(2200)
    zoom([747, 467], 1.2)
    await click('captcha:check')
    page.check = 'checking'
    await wait(900)
    page.check = 'passed'
    await wait(1200)
    await click('needs-you:Done')
    world.agent.needsYou = null
    // The assistant reads the page again, which shows nothing, then asks.
    await wait(1700)
    world.agent.needsYou = { client: CLIENT, kind: 'ask', text: 'Which size?', options: SIZES }
    await wait(2200)
    await click('needs-you:EU 43')
    world.agent.needsYou = null
    await wait(700)
    zoom(null)
    // It carries on in the tab: the pill, the row's badge and the Agents pill say so.
    world.agent.presence = { client: CLIENT }
    world.tabAgents[TAB] = 'acting'
    world.agents = { clients: [{ name: CLIENT, tabs: [{ id: TAB, background: false, driven: true }] }] }
    await move([900, 560])
    await wait(600)
    page.size = 'EU 43'
    await wait(900)
    page.added = true
    await wait(2200)
  },
})
