import { openTab } from '~/utils/arxModel'
import { defineArxScene } from '~/utils/arxScene'

export default defineArxScene({
  caption: 'An assistant asks you to sign in: Arx names the exact site, pauses every assistant while you type, and asks before handing the tab back, with the assistant\'s access kept.',
  setup(world) {
    openTab(world, 'signin')
  },
  async run(context) {
    const { world, wait, click, type, move, zoom } = context
    const page = world.tabs.signin!.page
    if (page.kind !== 'signin') return
    await wait(600)
    world.agent = { signIn: { client: 'Claude Code', origin: 'https://github.com', status: 'request' } }
    await wait(1600)
    await click('handoff:Pause assistants and continue')
    world.agent.signIn!.status = 'paused'
    await wait(500)
    zoom([780, 330], 1.35)
    await click('signin:user')
    await type('capturecontext', (value) => { page.user = value })
    await click('signin:password')
    await type('river-maple-42', (value) => { page.password = value }, { cps: 22 })
    await click('signin:submit')
    page.signedIn = true
    await wait(1100)
    zoom(null)
    await click('handoff:I confirm this session is signed in')
    world.agent.signIn = { client: 'Claude Code', origin: 'https://github.com', status: 'confirmed', keep: [{ name: 'Claude Code', on: true }] }
    await wait(1500)
    await click('handoff:End privacy lock')
    world.agent = null
    await move([760, 520])
    await wait(1500)
  },
})
