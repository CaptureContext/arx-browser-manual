import { demoSettings } from '~/utils/arxModel'
import { defineArxScene } from '~/utils/arxScene'
import { hide, pick, show } from './helpers'

export default defineArxScene({
  caption: 'Add a route so meet.google.com opens in Little Arx: choose the window first, then the profile and the space. Check it with the tester, then click a Meet link in Calendar.',
  setup(world) {
    world.settings = demoSettings()
    world.settings.pane = 'links'
  },
  async run(context) {
    const { world, wait, click, type, key, move, zoom } = context
    const settings = world.settings!
    zoom([640, 300], 1.2)
    await wait(700)
    await click('setting:new-route')
    settings.routes.push({ pattern: '', match: 'Domain', window: 'Main Window', space: 'Most Recent Space', focused: true })
    const route = settings.routes.at(-1)!
    await wait(500)
    await type('meet.google.com', (value) => { route.pattern = value })
    await key('↩ Return')
    route.focused = false
    await wait(600)
    await click('route-window:1')
    await pick(context, [{ label: 'Main Window' }, { label: 'Little Arx' }], 'Little Arx')
    route.window = 'Little Arx'
    route.profile = 'Most Recent Profile'
    await wait(900)
    await click('setting:tester')
    await type('https://meet.google.com/abc-defg-hij', (value) => { settings.tester.text = value }, { cps: 28 })
    await wait(400)
    settings.tester.result = 'meet.google.com'
    settings.tester.destination = 'Most Recent Space · Little Arx'
    await wait(1800)
    zoom(null)
    world.settings = null
    world.windowHidden = true
    const calendar = show(world, { kind: 'calendar', x: 300, y: 110, w: 640, h: 420, popover: false })
    await wait(900)
    await click('calendar-event')
    calendar.popover = true
    await wait(900)
    await click('meet-link')
    hide(world, 'calendar')
    show(world, { kind: 'little', x: 380, y: 90, w: 600, h: 520, tab: 'meet' })
    await move([700, 650])
    await wait(2200)
  },
})
