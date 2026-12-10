import { defineArxScene } from '~/utils/arxScene'
import { defaultSignInPage, openSignInPage } from './sign-in-parts'

export default defineArxScene({
  caption: 'A profile\'s Passwords and Passkeys page: the sources sign-in fields suggest from, in order, how many typed-before entries show, the rows at the end of the list, where passkeys come from and the profile\'s iCloud Passwords extension.',
  setup(world) {
    openSignInPage(world, defaultSignInPage())
  },
  async run(context) {
    const { world, wait, move } = context
    const page = world.settings!.custom!
    await move([700, 330])
    await wait(2600)
    page.scroll = 150
    await wait(2400)
    page.scroll = 300
    await wait(3000)
    page.scroll = 0
    await wait(1400)
  },
})
