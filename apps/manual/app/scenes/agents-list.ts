import type { ArxTab } from '~/utils/arxModel'
import { ICON, findFolder, openTab } from '~/utils/arxModel'
import { defineArxScene } from '~/utils/arxScene'

const CLIENT = 'Claude Code'

// The pages the assistant reads in the background, in the Personal profile.
const PAGES: ArxTab[] = [
  { id: 'evolution', title: 'Swift Evolution', url: 'swift.org/swift-evolution', icon: ICON.swift, page: { kind: 'article', title: 'Swift Evolution', lead: 'Swift changes through proposals that are written, discussed and reviewed in the open before they are accepted.' } },
  { id: 'install', title: 'Install Swift', url: 'swift.org/install', icon: ICON.swift, page: { kind: 'article', title: 'Install Swift', lead: 'Swift comes with Xcode on the Mac, and as a toolchain for Linux and Windows.' } },
]

export default defineArxScene({
  caption: 'While an assistant works in background tabs, the Agents pill at the foot of the sidebar counts them. Its list shows each tab with Show Preview, for a live picture of the page, and Take Over, which moves the tab into your space.',
  setup(world) {
    const space = world.spaces[0]!
    for (const page of PAGES) world.tabs[page.id] = { ...page }
    findFolder(space.pinned, 'code')!.open = false
    findFolder(space.pinned, 'watch')!.open = false
    openTab(world, 'browser')
  },
  async run({ world, wait, click, move, zoom }) {
    const space = world.spaces[0]!
    await wait(500)
    // Background tabs are in no window: only the pill says they're there.
    world.agents = { clients: [{ name: CLIENT, tabs: [{ id: 'evolution', background: true }] }] }
    const agents = world.agents
    const tabs = agents.clients[0]!.tabs
    await wait(900)
    tabs.push({ id: 'install', background: true })
    await wait(1100)
    // It starts acting on one: the pill's symbol becomes a pointer.
    tabs[1]!.driven = true
    await wait(900)
    zoom([230, 600], 1.4)
    await click('agents')
    agents.open = true
    await wait(2200)
    await click('agents:preview:evolution')
    agents.preview = 'evolution'
    agents.previewLoading = true
    await wait(500)
    agents.previewLoading = false
    await wait(2400)
    // Take Over: the tab joins the space in front as its last open tab and comes forward.
    await click('agents:take-over:evolution')
    agents.preview = null
    tabs.shift()
    space.open.push('evolution')
    world.selected = 'evolution'
    await wait(2200)
    zoom(null)
    await click('agents')
    agents.open = false
    await move([760, 430])
    await wait(1600)
  },
})
