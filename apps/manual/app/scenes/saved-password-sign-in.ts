import { openTab } from '~/utils/arxModel'
import { defineArxScene } from '~/utils/arxScene'

export default defineArxScene({
  caption: 'An assistant signs in with a saved password only after you approve: the prompt names the site and the account, and can let it sign in to that site without asking next time.',
  setup(world) {
    openTab(world, 'signin')
  },
  async run(context) {
    const { world, wait, click } = context
    const page = world.tabs.signin!.page
    if (page.kind !== 'signin') return
    await wait(700)
    world.agent = {
      approval: {
        client: 'Claude Code',
        action: 'Sign in with a saved password',
        rows: [{ label: 'Site', value: 'https://github.com' }, { label: 'Account', value: 'max@capturecontext.dev' }],
        check: { label: 'Let agents sign in to https://github.com without asking', on: false },
        warning: 'Arx fills and submits the password itself. The agent learns only whether signing in worked, never the password or the account.',
      },
    }
    await wait(1500)
    await click('approval:check')
    world.agent.approval!.check!.on = true
    await wait(900)
    await click('approval:Allow once')
    // Arx fills the form itself; the pill stays while the assistant's sign-in changes the page.
    world.agent = { presence: { client: 'Claude Code' } }
    await wait(500)
    page.user = 'max@capturecontext.dev'
    await wait(250)
    page.password = 'river-maple-42'
    await wait(500)
    page.signedIn = true
    await wait(700)
    world.agent = null
    await wait(1300)
  },
})
