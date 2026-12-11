/* What the approval card's menus and Settings → MCP show, for the scenes about an assistant's access. */
import type { ArxContextRow, ArxFormSection, ArxMenuItem } from '~/utils/arxModel'
import type { SceneContext } from '~/utils/arxScene'

export const CLICK_WARNING = 'This click may submit a form or change website data. Arx cannot undo website effects. The page label is untrusted and does not establish safety.'

/** Allow once's menu: the lasting answers, then Allow for each period. */
export const ALLOW_MENU: ArxMenuItem[] = [
  { label: 'Always on This Site' },
  { label: 'Always in This Space' },
  { label: 'Always in This Profile' },
  { label: 'Always Allow' },
  { separator: true },
  ...['15 minutes', '30 minutes', '1 hour', '3 hours', '6 hours', '12 hours', '1 day'].map(period => ({ label: `Allow for ${period}` })),
]

/** Presses the arrow of a card's button and opens its menu over the button: the card sits at the window's foot. */
export async function cardMenu({ world, click, rect, wait }: SceneContext, button: string, items: ArxMenuItem[]) {
  const [x, y, width, height] = rect(button)
  await click([x + width - 11, y + height / 2])
  const tall = items.reduce((sum, item) => sum + (item.separator ? 11 : 24), 10)
  world.menu = { x, y: y - tall - 3, items }
  await wait(500)
}

/** Moves over a menu's items in turn, each lighting as the pointer reaches it. */
export async function browse({ world, move, wait }: SceneContext, labels: string[], rest = 220) {
  for (const label of labels) {
    await move(`menu:${label}`, { ms: 260 })
    if (world.menu) world.menu.highlighted = world.menu.items.findIndex(item => item.label === label)
    await wait(rest)
  }
}

/** A client's Permitted context in the demo browser, with the whole of one profile granted. */
export function contextTree(granted: 'Personal' | 'Work'): ArxContextRow[] {
  const profile = (name: string, rows: [label: string, tabs: number][]): ArxContextRow[] => {
    const whole = name === granted
    return [
      { label: `All of ${name}`, level: 0, arrow: 'open', check: whole, note: '1 space' },
      ...rows.map(([label, tabs]): ArxContextRow => ({
        label,
        level: 1,
        arrow: 'closed',
        check: label === 'Favorites' ? undefined : false,
        dim: whole && label !== 'Favorites',
        note: whole ? `All ${tabs} tabs, included` : `${tabs} tabs`,
      })),
    ]
  }
  return [
    ...profile('Personal', [['Favorites', 8], ['Personal', 8]]),
    ...profile('Shops', [['Shops', 6]]),
    ...profile('Work', [['Favorites', 6], ['Work', 5]]),
  ]
}

/** A client's page in Settings → MCP → Clients: its status, its sessions while it has any, what you
 *  allowed it (`allowed`, shown only while there is any), its Permitted context, preset and classes. */
export function clientPage(options: { sessions: number, allowed: ArxFormSection[], granted: 'Personal' | 'Work', preset: string, presetDetail: string }): ArxFormSection[] {
  const connected = options.sessions > 0
  return [
    { rows: [{ label: 'Status', detail: connected ? `Connected, ${options.sessions} session` : 'Not connected', dot: connected ? 'green' : 'gray', button: 'Pause' }] },
    ...(connected
      ? [{
          header: 'Sessions',
          rows: [{ label: 'Agent session', icon: 'terminal', button: 'Disconnect' }],
          footer: 'Each agent session, such as a Claude Code conversation, connects on its own. Disconnect ends one you no longer use and frees its place; the agent connects again when it next starts.',
        }]
      : []),
    ...options.allowed,
    {
      header: 'Permitted context',
      rows: [
        { label: 'All profiles', detail: 'Every profile, including ones you create later. Private windows are never included.', icon: 'person.2', toggle: false },
        { label: 'Background tabs only', detail: 'It works only in tabs of its own that no window shows, never in your spaces and tabs.', icon: 'square.stack.3d.down.right', toggle: false },
      ],
      tree: contextTree(options.granted),
      footer: 'A profile grant covers all of its spaces, folders, tabs and Favorites, including spaces created later. Space access includes its folders and tabs. Favorites otherwise need their own tab grants. Private windows are never exposed.',
    },
    { rows: [{ label: 'Preset', detail: options.presetDetail, icon: 'slider.horizontal.3', popup: options.preset }] },
    {
      header: 'What it can see',
      rows: [
        { label: 'Read browser organization', icon: 'list.bullet.indent', toggle: true, compact: true },
        { label: 'Read page text and semantic elements', icon: 'doc.text', toggle: true, compact: true },
        { label: 'Allow page screenshots', icon: 'camera.viewfinder', toggle: true, compact: true },
        { label: 'Allow page recordings', icon: 'record.circle', toggle: false, compact: true },
        { label: 'Search browsing history', icon: 'clock.arrow.circlepath', toggle: false, compact: true },
        { label: 'See and control downloads', icon: 'arrow.down.circle', toggle: true, compact: true },
      ],
    },
  ]
}

/** The MCP pane: the switch, Clients, the presets, agent tabs, then your Always and Never answers
 *  (`siteRules`, shown only while there is any) over the agent apps. */
export function mcpPane(siteRules: ArxFormSection[]): ArxFormSection[] {
  return [
    { rows: [{ label: 'Let outside agents use Arx', detail: 'On. Only agents you add can connect.', toggle: true }] },
    { rows: [{ label: 'Clients', icon: 'person.2', value: '1 client', drill: true }] },
    {
      header: 'Permission presets',
      rows: [
        { label: 'All profiles', detail: 'Reads pages, acts on them, organizes tabs, downloads and signs in. Asks before closing or removing.', popup: 'Standard' },
        { label: 'Replaces access set by hand with the presets.', button: 'Use presets for all clients' },
      ],
      footer: 'Clients set to From Settings get each profile\'s preset. A preset chosen in a profile\'s own settings is also the most any client may do there, whatever its own access says. Every preset asks before paying, sending, posting or deleting on a website, and before each file upload. Extensive and Full include scripts and logs while developer mode is on.',
    },
    {
      header: 'Agent tabs',
      rows: [{ label: 'Tidy unused agent tabs', popup: 'After 15 minutes' }],
      footer: 'A tab an agent opened goes to the archive once nothing has used it for this long, not counting time the Mac is asleep. Tabs on screen, pinned, picked in the sidebar, kept, or with something typed into a form stay.',
    },
    ...siteRules,
    {
      header: 'Agent apps',
      rows: [
        { label: 'Claude Code', detail: 'Added. Restart it to see Arx\'s tools.', done: true, button: 'Add…' },
        { label: 'Claude Desktop', detail: 'Found', button: 'Add…' },
        { label: 'Codex', detail: 'Not found on this Mac', dim: true, button: 'Add…' },
        { label: 'Cursor', detail: 'Found', button: 'Add…' },
        { label: 'Antigravity', detail: 'Found', button: 'Add…' },
        { label: 'Antigravity CLI', detail: 'Found', button: 'Add…' },
      ],
    },
  ]
}
