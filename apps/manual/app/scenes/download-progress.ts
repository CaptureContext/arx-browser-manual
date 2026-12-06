import { defineArxScene } from '~/utils/arxScene'

export default defineArxScene({
  caption: 'While a file downloads, the Library button turns into a downloads button whose tile fills with water. Click it for the Library\'s Downloads, where the file\'s icon is a ring of its progress. The last one to finish fills the tile and shows a check, then the Library button comes back.',
  setup(world) {
    world.selected = 'browser'
  },
  async run(context) {
    const { world, wait, click, move, zoom } = context
    await wait(800)
    await click('link:download')
    world.downloading = { level: .08, done: false }
    await wait(300)
    zoom([220, 690], 1.8)
    await move('library')
    for (const level of [.2, .32, .41]) {
      world.downloading.level = level
      await wait(500)
    }
    await click('library')
    zoom(null)
    world.library = {
      section: 'downloads', query: '', archive: [], restoring: null,
      downloads: [
        { name: 'Web browser.pdf', detail: 'Downloading… 1.9 of 4.6 MB', progress: .41 },
        { name: 'Release notes.pdf', detail: 'PDF document from arxbrowser.net', progress: null },
      ],
    }
    const row = world.library.downloads![0]!
    for (const [progress, done] of [[.58, 2.7], [.76, 3.5], [.92, 4.2]] as const) {
      await wait(550)
      row.progress = progress
      row.detail = `Downloading… ${done} of 4.6 MB`
      world.downloading.level = progress
    }
    await wait(550)
    row.progress = 1
    row.done = true
    row.detail = 'PDF document from en.wikipedia.org'
    world.downloading = { level: 1, done: true }
    await wait(1400)
    row.done = false
    row.progress = null
    await click('library:exit')
    world.library = null
    await wait(700)
    world.downloading = null
    await move([760, 520])
    await wait(1400)
  },
})
