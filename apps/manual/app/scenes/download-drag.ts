import { defineArxScene } from '~/utils/arxScene'
import { hide } from './helpers'

const TAB = 'w-gmail'
const REPORT = 'Quarterly report.pdf'
const NOTES = 'Release notes.pdf'

export default defineArxScene({
  caption: 'Drag a finished download from the Library onto a page: drop it on the reply and the site attaches it, as a file from Finder would be. Drag another into Finder, and Finder gets the file.',
  setup(world) {
    world.space = 2
    const tab = world.tabs[TAB]!
    tab.title = 'Design review moved to 3 pm - Gmail'
    tab.page = { kind: 'mail', to: 'Anna Petrova', subject: 'Design review moved to 3 pm', body: 'Here is the report we talked about.', sent: false, attachments: [] }
    world.selected = TAB
    world.library = {
      section: 'downloads', query: '', archive: [], restoring: null,
      downloads: [
        { name: REPORT, detail: 'PDF document from docs.example.com', progress: null },
        { name: NOTES, detail: 'PDF document from arxbrowser.net', progress: null },
      ],
    }
  },
  async run(context) {
    const { world, wait, drag } = context
    const page = world.tabs[TAB]!.page
    if (page.kind !== 'mail') return
    await wait(900)
    await drag(`download:${REPORT}`, 'mail:reply', {
      hold: 500,
      onMove: (x) => { page.dropping = x > 420 },
    })
    page.dropping = false
    page.attachments!.push(REPORT)
    await wait(1300)
    world.overlays.push({ kind: 'finder', x: 760, y: 470, w: 420, h: 250, files: [{ name: 'mockup.png', kind: 'image' }] })
    await wait(700)
    const finder = world.overlays.at(-1)
    await drag(`download:${NOTES}`, [1010, 620], { hold: 500 })
    if (finder?.kind === 'finder') finder.files.push({ name: NOTES, kind: 'pdf' })
    await wait(1500)
    hide(world, 'finder')
    await wait(900)
  },
})
