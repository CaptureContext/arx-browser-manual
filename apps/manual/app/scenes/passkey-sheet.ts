import { ICON, openTab } from '~/utils/arxModel'
import { defineArxScene } from '~/utils/arxScene'
import { hide, show } from './helpers'

export default defineArxScene({
  caption: 'A site\'s Sign in with a passkey button opens Arx\'s sheet on the window, with the ways to go on. A phone, tablet or security key shows the QR code to scan; Cancel ends the request.',
  setup(world) {
    openTab(world, 'signin')
    const page = world.tabs.signin!.page
    if (page.kind === 'signin') page.passkey = true
  },
  async run(context) {
    const { world, wait, click, move } = context
    await wait(500)
    await click('signin:passkey')
    await wait(250)
    const sheet = show(world, {
      kind: 'prompt', id: 'passkey',
      icon: ICON.arx, badge: { icon: 'person.badge.key.fill' },
      title: 'Use a saved passkey for github.com',
      ways: [{ name: 'Apple Passwords', icon: 'key.fill' }, { name: 'Use a phone, tablet, or security key', icon: 'iphone' }],
      buttons: [{ label: 'Cancel', hint: 'esc' }],
    })
    await wait(1300)
    await move('prompt:Apple Passwords')
    await wait(500)
    await click('prompt:Use a phone, tablet, or security key')
    // The QR code step speaks as Safari's sheet does: a plain header, and the code across the sheet.
    // The way offered a security key too, so a line under the code says it still works (DEV-1504).
    Object.assign(sheet, {
      plain: true, qr: true, ways: undefined,
      title: 'Scan QR Code',
      body: 'Scan this QR code with a compatible device to sign in to “github.com”.',
      note: 'You can also use a security key.',
    })
    await wait(2600)
    await click('prompt:Cancel')
    hide(world, 'prompt')
    await wait(1200)
  },
})
