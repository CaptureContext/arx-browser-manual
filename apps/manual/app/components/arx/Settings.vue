<script setup lang="ts">
import type { ArxSettings } from '~/utils/arxModel'

// Arx's Settings window (900 × 680): the sidebar of panes, the pane or page on show under
// its header bar, and a profile's sheets over it: Site Settings, Passwords and Clear
// Browsing Data.
const props = defineProps<{ settings: ArxSettings }>()

type Tint = 'blue' | 'gray' | 'indigo' | 'cyan' | 'purple' | 'teal' | 'pink' | 'mint' | 'orange'
// SettingsCategory: each pane's name, glyph, tint and the line under its title.
const panes: { label: string, tint: Tint, symbol?: string, detail: string }[] = [
  { label: 'Arx', tint: 'blue', detail: 'Your local browser and how it’s set up.' },
  { label: 'General', tint: 'gray', symbol: 'gearshape.fill', detail: 'Everyday browser behavior.' },
  { label: 'Profiles', tint: 'indigo', symbol: 'person.crop.circle.fill', detail: 'Separate history, logins, cookies and extensions across Spaces.' },
  { label: 'Sync', tint: 'cyan', symbol: 'icloud.fill', detail: 'Your profiles, spaces and settings on every Mac, through your iCloud account.' },
  { label: 'Assistant', tint: 'purple', symbol: 'sparkles', detail: 'What local assistants can see and do.' },
  { label: 'Links', tint: 'teal', symbol: 'rectangle.on.rectangle', detail: 'How links are copied, rewritten and routed.' },
  { label: 'Shortcuts', tint: 'gray', symbol: 'command', detail: 'Keyboard shortcuts for commands.' },
  { label: 'Appearance & Sound', tint: 'pink', symbol: 'paintpalette.fill', detail: 'Theme, window background, sounds and icon.' },
  { label: 'Privacy', tint: 'blue', symbol: 'hand.raised.fill', detail: 'Crash reports kept on this Mac, and reporting a problem.' },
  { label: 'MCP', tint: 'mint', symbol: 'app.connected.to.app.below.fill', detail: 'Outside agents that use Arx, and what each one may reach.' },
  { label: 'Developer', tint: 'orange', symbol: 'hammer.fill', detail: 'Developer Mode and tools for building websites.' },
  { label: 'Advanced', tint: 'gray', symbol: 'slider.horizontal.3', detail: 'Low-level behavior and recovery.' },
]

const paneLabel = computed(() => props.settings.pane === 'custom'
  ? props.settings.custom?.pane
  : ({ profile: 'Profiles', links: 'Links', passwords: 'Profiles', agents: 'MCP', developer: 'Developer', applinks: 'Links', custom: '' })[props.settings.pane])
const pane = computed(() => panes.find(pane => pane.label === paneLabel.value))
// A pane's own page has its name and tile on the bar; a page inside one has Back.
const paged = computed(() => props.settings.custom?.back ?? props.settings.custom?.title !== props.settings.custom?.pane)
// Passwords is a sheet over the profile's page.
const onProfile = computed(() => props.settings.pane === 'profile' || props.settings.pane === 'passwords')
const sheet = computed(() => props.settings.pane === 'passwords' ? 'passwords' : props.settings.sheet)
const passwords = computed(() => props.settings.passwords.filter(row => !props.settings.passwordQuery || row.site.includes(props.settings.passwordQuery)))
const revealed = computed(() => props.settings.passwords.find(row => row.shown))
const apps = computed(() => {
  const picker = props.settings.appLinks?.picker
  return picker ? picker.apps.filter(app => app.name.toLowerCase().includes(picker.query.toLowerCase())) : []
})

// A route's destination dropdowns carry the symbols RoutingPresentation gives their options:
// a named profile or space has its kind's symbol.
function destination(title: string, named?: string) {
  if (title === 'Main Window') return 'macwindow'
  if (title === 'Little Arx') return 'rectangle.inset.topright.filled'
  if (title.startsWith('Most Recent')) return 'clock.arrow.circlepath'
  if (title.startsWith('Ask')) return 'questionmark.circle'
  return named
}
</script>

<template>
  <div class="settings" data-arx="settings">
    <aside class="settings__sidebar">
      <!-- The window only closes, so its other two buttons are off. -->
      <span class="settings__lights"><i /><i /><i /></span>
      <span class="settings__search"><i><ArxSymbol name="magnifyingglass" weight="medium" /></i><span>Search…</span></span>
      <span v-for="item in panes" :key="item.label" class="settings__pane" :class="{ 'is-on': item.label === paneLabel }" :data-arx="`pane:${item.label}`">
        <ArxControlGlyphTile :tint="item.tint" :symbol="item.symbol" :mark="!item.symbol" />{{ item.label }}
      </span>
    </aside>

    <main class="settings__main">
      <!-- A profile's page -->
      <template v-if="onProfile">
        <ArxControlHeaderBar class="settings__bar" title="Personal" subtitle="Profiles" :height="52" back />
        <div class="settings__view">
          <div class="settings__column" :style="{ transform: `translateY(${-settings.scroll}px)` }">
            <section>
              <h3>Search</h3>
              <div class="group">
                <div class="row"><span class="row__text">Search engine</span><ArxControlPopup native :width="128">Google</ArxControlPopup></div>
                <div class="row"><span class="row__text">Search suggestions</span><ArxControlSwitch on /></div>
              </div>
              <p class="footer">Sends what you type in the command bar to this profile’s search engine for suggestions, if supported. Private windows never do.</p>
            </section>
            <section>
              <h3>Tabs</h3>
              <div class="group">
                <div class="row"><span class="row__text">Automatically archive tabs<small>Regular tabs you haven’t looked at for this long move to the Tab Archive, where you can find and reopen them. Pinned tabs, Favorites and tabs playing media stay. The default is 6 hours.</small></span><ArxControlPopup native :width="132">After 6 hours</ArxControlPopup></div>
                <div class="row" data-arx="setting:full-url"><span class="row__text">Show the full URL in the toolbar<small>Instead of the site’s name. Editing always shows the whole address.</small></span><ArxControlSwitch :on="settings.fullUrl" /></div>
                <div class="row"><span class="row__text">Unread badges<small>A site or a tab can choose otherwise.</small></span><ArxControlPopup native :width="138">Default (Show)</ArxControlPopup></div>
              </div>
            </section>
            <section>
              <h3>Window background</h3>
              <div class="group is-editor"><ArxThemeEditor :editor="{ level: 'profile', dots: [], intensity: .18 }" wide /></div>
            </section>
            <section>
              <h3>Downloads</h3>
              <div class="group">
                <div class="row">
                  <span class="row__text">Save files to</span>
                  <span class="row__folder"><ArxSymbol name="folder.fill" />{{ settings.downloadsFolder }}</span>
                  <ArxControlButton v-if="settings.downloadsFolder !== 'Downloads'">Use Downloads</ArxControlButton>
                  <ArxControlButton data-arx="setting:change-folder">Change…</ArxControlButton>
                </div>
                <div class="row" data-arx="setting:ask"><span class="row__text">Ask where to save each file<small>Private windows opened from this profile follow these settings.</small></span><ArxControlSwitch :on="settings.askWhereToSave" /></div>
              </div>
            </section>
            <section>
              <h3>Browsing History</h3>
              <div class="group">
                <div class="row"><span class="row__text">Clear History</span><ArxControlButton kind="destructive">Clear History</ArxControlButton></div>
              </div>
              <p class="footer">Pages you visit appear in command-bar search. Private windows and previews aren’t saved.</p>
            </section>
            <section>
              <h3>Your Data and Settings</h3>
              <div class="group">
                <div class="row is-drill" data-arx="settings:site"><i><ArxSymbol name="hand.raised" /></i><span class="row__text">Site Settings</span><ArxSymbol name="chevron.right" weight="semibold" class="row__chevron" /></div>
                <div class="row is-drill" data-arx="settings:passwords"><i><ArxSymbol name="key" /></i><span class="row__text">Passwords</span><ArxSymbol name="chevron.right" weight="semibold" class="row__chevron" /></div>
                <div class="row is-drill"><i><ArxSymbol name="creditcard" /></i><span class="row__text">Addresses and Cards</span><ArxSymbol name="chevron.right" weight="semibold" class="row__chevron" /></div>
                <div class="row is-drill" data-arx="settings:extensions"><i><ArxSymbol name="puzzlepiece.extension" /></i><span class="row__text">Extensions</span><ArxSymbol name="chevron.right" weight="semibold" class="row__chevron" /></div>
                <div class="row is-drill" data-arx="settings:clear"><i><ArxSymbol name="trash" /></i><span class="row__text">Clear browsing data</span><ArxSymbol name="chevron.right" weight="semibold" class="row__chevron" /></div>
              </div>
            </section>
          </div>
        </div>
      </template>

      <!-- A pane drawn from sections -->
      <template v-else-if="settings.pane === 'custom' && settings.custom">
        <ArxControlHeaderBar
          class="settings__bar"
          :title="settings.custom.title"
          :subtitle="settings.custom.subtitle ?? (paged ? undefined : pane?.detail)"
          :height="52"
          :back="paged"
          :tint="paged ? undefined : pane?.tint"
          :symbol="pane?.symbol"
          :mark="!pane?.symbol"
        />
        <div class="settings__view">
          <div class="settings__column" :style="{ transform: `translateY(${-(settings.custom.scroll ?? 0)}px)` }">
            <ArxForm :form="{ id: 'settings', chrome: 'plain', sections: settings.custom.sections }" />
          </div>
        </div>
      </template>

      <!-- Links › App Links -->
      <template v-else-if="settings.pane === 'applinks' && settings.appLinks">
        <ArxControlHeaderBar class="settings__bar" title="App Links" subtitle="Links" :height="52" back>
          <ArxControlRaised symbol="plus" data-arx="applinks:new" />
        </ArxControlHeaderBar>
        <div class="settings__view">
          <div class="settings__column">
            <section>
              <div v-if="settings.appLinks.card" class="group handler">
                <div class="handler__line">
                  <span class="handler__app" data-arx="applinks:app">
                    <i v-if="settings.appLinks.saved" :style="{ background: settings.appLinks.picker?.apps[0]?.color ?? '#d97757' }">{{ settings.appLinks.name[0] }}</i>
                    <ArxSymbol v-else-if="settings.appLinks.name" name="app.dashed" class="is-dashed" />
                    <ArxSymbol v-else name="plus.circle" />
                  </span>
                  <ArxControlField caption="Name" :value="settings.appLinks.name" prompt="Claude" />
                  <ArxControlField caption="Scheme" :value="settings.appLinks.scheme" prompt="claude" />
                  <span class="handler__remove"><ArxSymbol name="minus.circle.fill" /></span>
                </div>
                <div class="handler__line">
                  <ArxControlField caption="Host" prompt="Any host" />
                  <ArxControlField caption="Path prefix" prompt="Any path" />
                </div>
                <code v-if="settings.appLinks.scheme" class="handler__catches">Catches {{ settings.appLinks.scheme }}://…</code>
                <template v-if="settings.appLinks.saved">
                  <div class="handler__line">
                    <ArxControlButton size="small" data-arx="applinks:add-profile">Add profile</ArxControlButton>
                    <i class="handler__gap" />
                    <span class="handler__enabled">Enabled</span>
                    <ArxControlSwitch on size="mini" />
                  </div>
                  <div v-for="route in settings.appLinks.routes" :key="route.title" class="handler__route is-new">
                    <div class="handler__line">
                      <i class="glyph"><ArxSymbol name="arrow.turn.down.right" /></i>
                      <span>{{ route.title }}</span>
                      <i class="handler__gap" />
                      <ArxControlPopup :data-arx="`route:${route.title}`">{{ route.handling }}</ArxControlPopup>
                      <ArxControlButton v-if="route.title !== 'Otherwise'" size="small">Remove</ArxControlButton>
                    </div>
                    <div v-if="route.script" class="handler__script">
                      <ArxControlField :value="route.script.text" prompt="fxclaude open-url work &quot;$1&quot;" :focused="route.script.focused" mono data-arx="applinks:script" />
                      <div class="handler__line">
                        <small v-if="route.script.focused && !route.script.text">Tab to use the example</small>
                        <small v-else>The link is <code>$1</code>. Quote it.</small>
                        <i class="handler__gap" />
                        <ArxControlButton size="small" :disabled="!route.script.text">Test</ArxControlButton>
                      </div>
                    </div>
                  </div>
                </template>
                <!-- The app picker, a popover under the app's tile -->
                <div v-if="settings.appLinks.picker" class="picker" data-arx="applinks:picker">
                  <div class="picker__search"><ArxControlField symbol="magnifyingglass" :value="settings.appLinks.picker.query" prompt="Search apps" :focused="!!settings.appLinks.picker.query" /></div>
                  <div class="picker__list">
                    <small>Apps with Links</small>
                    <span v-for="(app, index) in apps" :key="app.name" class="picker__option" :class="{ 'is-on': index === settings.appLinks.picker.highlighted }">
                      <i :style="{ background: app.color }">{{ app.name[0] }}</i>{{ app.name }}<code>{{ app.scheme }}://</code>
                    </span>
                  </div>
                  <div class="picker__footer"><ArxControlButton size="small">Choose…</ArxControlButton></div>
                </div>
              </div>
              <div v-else class="group"><p class="group__empty">No handlers. Links for other apps ask with Chrome's dialog.</p></div>
              <p class="footer">When a page opens a link for another app, such as a sign-in that ends in Claude, a handler decides what happens: open the app, or run your script. The page's profile picks the handling.</p>
            </section>
          </div>
        </div>
      </template>

      <!-- Links › Air Traffic Control: each route is a card of its own, its URL and how it
           matches, then Open in a window first and where in it; Otherwise last, then the tester. -->
      <template v-else-if="settings.pane === 'links'">
        <ArxControlHeaderBar class="settings__bar" title="Air Traffic Control" subtitle="Links" :height="52" back>
          <ArxControlRaised symbol="plus" data-arx="setting:new-route" />
        </ArxControlHeaderBar>
        <div class="settings__view">
          <div class="settings__column">
            <p class="footer is-flush">Choose where links from other apps, and pages sent with Route Current URL, open: a space and a main window or Little Arx, which uses that space's profile.</p>
            <section class="routes">
              <h3>Routes</h3>
              <div v-for="(route, index) in settings.routes" :key="index" class="group route" :data-arx="`route-card:${index}`">
                <div class="route__line">
                  <i class="glyph"><ArxSymbol name="link" /></i><span>URL</span>
                  <ArxControlPopup>{{ route.match }}</ArxControlPopup>
                  <ArxControlField :value="route.pattern" prompt="github.com/capturecontext" :focused="route.focused" :data-arx="`route-pattern:${index}`" />
                  <ArxControlSwitch v-if="!route.focused" on size="mini" />
                  <span class="route__remove"><ArxSymbol name="minus.circle.fill" /></span>
                </div>
                <div class="route__line is-indented">
                  <i class="glyph"><ArxSymbol name="arrow.turn.down.right" /></i><span>Open in</span>
                  <span class="route__pickers">
                    <ArxControlPopup :symbol="destination(route.window)" :data-arx="`route-window:${index}`">{{ route.window }}</ArxControlPopup>
                    <ArxControlPopup v-if="route.profile" :symbol="destination(route.profile, 'person.crop.circle')" :data-arx="`route-profile:${index}`">{{ route.profile }}</ArxControlPopup>
                    <ArxControlPopup :symbol="destination(route.space, 'square.stack')" :data-arx="`route-space:${index}`">{{ route.space }}</ArxControlPopup>
                  </span>
                </div>
              </div>
              <div class="group route">
                <div class="route__line">
                  <i class="glyph"><ArxSymbol name="arrow.turn.down.right" /></i><span>Otherwise</span>
                  <span class="route__pickers">
                    <ArxControlPopup symbol="rectangle.inset.topright.filled">Little Arx</ArxControlPopup>
                    <ArxControlPopup symbol="clock.arrow.circlepath">Most Recent Profile</ArxControlPopup>
                    <ArxControlPopup symbol="clock.arrow.circlepath">Most Recent Space</ArxControlPopup>
                  </span>
                </div>
              </div>
              <p class="footer">A route matches a domain, with an optional port and path, such as localhost:3000 or github.com/capturecontext. The first matching route that's on wins; Otherwise takes every other link.</p>
            </section>
            <section class="tester">
              <ArxControlField caption="Test a link" :value="settings.tester.text" prompt="https://capturecontext.dev/post?key=value#section" data-arx="setting:tester" />
              <p class="footer">Shows where a link would open from the space in front, without opening it.</p>
              <p v-if="settings.tester.result" class="tester__result is-new">{{ settings.tester.result }}<span v-if="settings.tester.destination">{{ settings.tester.destination }}</span></p>
            </section>
          </div>
        </div>
      </template>

      <!-- MCP › Clients -->
      <template v-else-if="settings.pane === 'agents'">
        <ArxControlHeaderBar class="settings__bar" title="Clients" subtitle="MCP" :height="52" back>
          <ArxControlRaised symbol="plus" />
        </ArxControlHeaderBar>
        <div class="settings__view">
          <div class="settings__column">
            <section>
              <p class="lead">Connect a trusted assistant on this Mac to selected browser context. New clients have no access until you grant it.</p>
              <div class="group">
                <div v-for="agent in settings.agents" :key="agent.name" class="row is-drill is-new" :data-arx="`agent:${agent.name}`">
                  <i><ArxSymbol name="app.connected.to.app.below.fill" /></i><span class="row__text">{{ agent.name }}</span><small class="row__summary">{{ agent.detail }}</small><ArxSymbol name="chevron.right" weight="semibold" class="row__chevron" />
                </div>
              </div>
            </section>
          </div>
        </div>
      </template>

      <!-- Developer -->
      <template v-else>
        <ArxControlHeaderBar class="settings__bar" title="Developer" :subtitle="pane?.detail" :height="52" tint="orange" symbol="hammer.fill" />
        <div class="settings__view">
          <div class="settings__column">
            <section>
              <div class="group">
                <div class="row" data-arx="setting:developer-mode"><span class="row__text">Developer mode<small>Shows Developer Tools and Inspect Element for pages in every profile. Each inspector opens in its own window.</small></span><ArxControlSwitch :on="settings.developerMode" /></div>
                <div class="row"><span class="row__text">Developer header on local pages<small>Pages on a local address with a port show their full address and developer buttons above the page.</small></span><ArxControlSwitch on /></div>
                <div class="row"><span class="row__text">Developer tools on local development pages<small>With developer mode off, pages on localhost, *.localhost, 127.0.0.1 and [::1] still get Developer Tools, Inspect Element and the JavaScript Console while they’re shown.</small></span><ArxControlSwitch on /></div>
                <div class="row"><span class="row__text">Allow JavaScript from AppleScript<small>Scripts can run JavaScript in your tabs with execute. Private windows never allow it.</small></span><ArxControlSwitch /></div>
                <div class="row"><span class="row__text">Highlight local tabs<small>Sidebar tabs on localhost, 127.0.0.1, [::1], *.localhost, *.local, *.test or a private-network address get a yellow and black border and show their host and port.</small></span><ArxControlSwitch on /></div>
                <div class="row"><span class="row__text">Open Developer Tools</span><span class="row__keys">⌥⌘I</span></div>
              </div>
              <p class="footer">Developer mode never turns off certificate checks, same-origin protections or Chromium's sandbox.</p>
            </section>
            <section>
              <div class="group">
                <div class="row"><span class="row__text">Reloading<small>Reload Ignoring Cache revalidates the page and its resources; Clear Cache and Reload also clears the profile’s HTTP cache.</small></span></div>
                <div class="row"><span class="row__text">Local development<small>Arx doesn’t trust self-signed certificates: use http on localhost, or add your development certificate to Keychain Access.</small></span></div>
              </div>
            </section>
          </div>
        </div>
      </template>
    </main>

    <!-- A profile's sheets -->
    <Transition name="sheet">
      <div v-if="sheet" class="dim">
        <div v-if="sheet === 'site'" class="sheet is-site">
          <ArxControlHeaderBar title="Site Settings" subtitle="Profiles › Personal" tint="indigo" symbol="hand.raised" close>
            <ArxControlRaised symbol="magnifyingglass" />
          </ArxControlHeaderBar>
          <div class="sheet__body is-site">
            <p class="sheet__intro">Permissions and page zoom for Personal. Other profiles keep their own.</p>
            <section>
              <h4>By Default</h4>
              <p class="sheet__caption">What a site gets when it hasn't got its own setting. Sites that ask show a prompt first.</p>
              <div class="group is-compact">
                <div v-for="row in settings.defaults" :key="row.label" class="line"><span>{{ row.label }}</span><ArxControlPopup native :width="81" :data-arx="`default:${row.label}`">{{ row.value }}</ArxControlPopup></div>
              </div>
            </section>
            <section>
              <h4>Sites<ArxControlButton kind="native" data-arx="add-site">Add Site…</ArxControlButton></h4>
              <div v-if="settings.sites.length" class="group is-compact">
                <div v-for="site in settings.sites" :key="site.host" class="site is-new">
                  <div class="line"><ArxSymbol name="globe" class="site__globe" /><span>https://{{ site.host }}</span><ArxControlButton kind="native">Remove</ArxControlButton></div>
                  <div class="line is-exception"><span>{{ site.permission }}</span><ArxControlPopup native :width="81">{{ site.value }}</ArxControlPopup><ArxSymbol name="minus.circle" class="site__minus" /></div>
                </div>
              </div>
              <p v-else class="sheet__empty">No site has its own permissions yet. Sites you allow or block from a prompt appear here.</p>
            </section>
            <section>
              <h4>Page Zoom<ArxControlButton kind="native">Add Site…</ArxControlButton></h4>
              <div class="group is-compact"><div class="line"><span>Default zoom</span><ArxControlPopup native :width="84" data-arx="default-zoom">{{ settings.defaultZoom }}</ArxControlPopup></div></div>
            </section>
            <section>
              <h4>Devices</h4>
              <p class="sheet__caption">USB, HID, serial and Bluetooth devices sites in this profile may use. Forget one and the site has to ask again.</p>
              <div class="group is-compact"><div class="line is-dim"><span>No site may use a device.</span></div></div>
            </section>
          </div>

          <Transition name="sheet">
            <div v-if="settings.addSite" class="dim is-inner">
              <div class="sheet is-small">
                <b class="sheet__title">Add a Site Permission</b>
                <ArxControlField caption="Site" :value="settings.addSite.text" prompt="example.com" focused />
                <div class="group">
                  <div class="row"><span class="row__text">Permission</span><ArxControlPopup native :width="150">Camera</ArxControlPopup></div>
                  <div class="row"><span class="row__text">Setting</span><ArxControlPopup native :width="81">Allow</ArxControlPopup></div>
                </div>
                <div class="sheet__buttons"><ArxControlButton size="large" hint="esc">Cancel</ArxControlButton><ArxControlButton kind="primary" size="large" hint="↩" data-arx="add-site:add">Add</ArxControlButton></div>
              </div>
            </div>
          </Transition>
        </div>

        <div v-else-if="sheet === 'passwords'" class="sheet is-passwords">
          <ArxControlHeaderBar title="Passwords" subtitle="Profiles › Personal" tint="indigo" symbol="key" close>
            <ArxControlRaised shape="capsule" data-arx="passwords:add">Add Password…</ArxControlRaised>
            <ArxControlRaised shape="capsule" data-arx="passwords:import">Import…</ArxControlRaised>
            <!-- ArxHeaderSearch: a tile that opens into a field 260 wide. -->
            <span class="search" :class="{ 'is-open': settings.passwordQuery }" data-arx="passwords:search">
              <ArxSymbol name="magnifyingglass" weight="medium" />
              <template v-if="settings.passwordQuery"><span>{{ settings.passwordQuery }}<i /></span><ArxSymbol name="xmark.circle.fill" class="search__clear" /></template>
            </span>
          </ArxControlHeaderBar>
          <div class="sheet__body is-passwords">
            <p class="sheet__intro">Saved in Personal only. Other profiles can't see or use them.</p>
            <div v-if="passwords.length" class="group is-compact">
              <div v-for="row in passwords" :key="row.site" class="line is-password is-new" :data-arx="`password:${row.site}`">
                <ArxSymbol name="key.fill" class="password__key" />
                <span class="password__text">{{ row.site }}<small>{{ row.user }}</small></span>
                <ArxControlButton kind="native" :data-arx="`password-copy:${row.site}`">Copy Password</ArxControlButton>
                <span class="password__more" :data-arx="`password-more:${row.site}`"><ArxSymbol name="ellipsis.circle" /><ArxSymbol name="chevron.down" weight="bold" class="password__arrow" /></span>
              </div>
            </div>
            <p v-else class="sheet__empty is-tall">No passwords match</p>
          </div>
          <p v-if="settings.passwordNotice" class="sheet__notice">{{ settings.passwordNotice }}</p>

          <!-- Show Password, after Touch ID -->
          <Transition name="sheet">
            <div v-if="revealed" class="dim is-inner">
              <div class="sheet is-small is-reveal">
                <b class="sheet__title">Password for {{ revealed.site }}</b>
                <span class="reveal__user">{{ revealed.user }}</span>
                <code class="reveal__password">river-maple-42!</code>
                <small class="reveal__note">Arx hides it again when you close this.</small>
                <div class="sheet__buttons"><ArxControlButton kind="primary" size="large" hint="↩" data-arx="password-close">Close</ArxControlButton></div>
              </div>
            </div>
          </Transition>
        </div>

        <div v-else class="sheet is-clear">
          <ArxControlHeaderBar title="Clear Browsing Data" subtitle="Profiles › Personal" tint="indigo" symbol="trash" close />
          <div class="sheet__body is-clear">
            <p class="sheet__intro">Removes data from the Personal profile on this Mac.</p>
            <div class="group is-compact"><div class="line"><span>Time range</span><ArxControlPopup native :width="130" data-arx="range">{{ settings.range }}</ArxControlPopup></div></div>
            <div class="group is-compact">
              <div v-for="row in settings.rows" :key="row.label" class="check" :data-arx="`clear:${row.label}`">
                <ArxControlCheckbox :on="row.checked" />
                <span>{{ row.label }}<small>{{ row.detail }}</small><small class="check__count">{{ row.count }}</small></span>
              </div>
            </div>
            <p class="sheet__note">Saved passwords aren’t cleared here. Manage them in Passwords.</p>
          </div>
          <div class="sheet__footer"><ArxControlButton kind="primary" role="destructive" size="large" hint="↩" data-arx="clear-data">Clear Data</ArxControlButton></div>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
/* The window is 900 × 680 with a 220 sidebar, centered over the browser window. Its ground
   is the browser window's own material; a group is white at 75% on it in light and at 6%
   in dark, with a hairline; a sheet is the system's window background. */
.settings {
  --arx-group: rgb(255 255 255 / .75);
  --arx-group-edge: rgb(0 0 0 / .08);
  --arx-divider: rgb(0 0 0 / .1);
  --arx-sheet: rgb(236 236 236);
  --arx-red: rgb(235 76 70);

  position: absolute;
  top: 60px;
  left: 190px;
  display: flex;
  width: 900px;
  height: 680px;
  overflow: hidden;
  border-radius: 16px;
  background: var(--arx-window-tint), var(--arx-wallpaper), var(--arx-desktop);
  box-shadow: 0 0 0 .5px rgb(0 0 0 / .25), 0 24px 70px rgb(0 0 0 / .32);
  color: var(--arx-text);
  font-size: 13px;
  line-height: 16px;
}

:root[data-theme="dark"] .settings {
  --arx-group: rgb(255 255 255 / .06);
  --arx-group-edge: rgb(255 255 255 / .07);
  --arx-divider: rgb(255 255 255 / .1);
  --arx-sheet: rgb(30 30 30);
  --arx-red: rgb(235 83 78);
}

/* The sidebar: the search field 40 from the top, then rows 30 high, 2 apart. */
.settings__sidebar {
  position: relative;
  display: flex;
  flex: none;
  flex-direction: column;
  gap: 2px;
  box-sizing: border-box;
  width: 221px;
  padding: 0 12px 12px;
  border-right: 1px solid var(--arx-divider);
  background: color-mix(in srgb, var(--arx-text) 3%, transparent);
}

.settings__lights {
  position: absolute;
  top: 13px;
  left: 13px;
  display: flex;
  gap: 8px;
}

.settings__lights i {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: color-mix(in srgb, var(--arx-text) 14%, transparent);
  box-shadow: inset 0 0 0 .5px rgb(0 0 0 / .12);
}

.settings__lights i:first-child { background: #ff5f57; }

.settings__search {
  display: flex;
  flex: none;
  align-items: center;
  gap: 15px;
  height: 36px;
  margin: 40px 0 6px;
  padding-left: 13px;
  border-radius: 10.08px;
  background: color-mix(in srgb, var(--arx-text) 5%, transparent);
  color: color-mix(in srgb, var(--arx-text) 62%, transparent);
  font-size: 14px;
  font-weight: 500;
}

.settings__search i {
  display: grid;
  flex: none;
  place-items: center;
  width: 16px;
}

.settings__pane {
  display: flex;
  flex: none;
  align-items: center;
  gap: 10px;
  height: 30px;
  padding: 0 8px;
  border-radius: 8.4px;
}

.settings__pane.is-on {
  background: color-mix(in srgb, var(--arx-text) 10%, transparent);
}

/* The pane: its bar 32 from the top and 52 high, a hairline under it, and under that a
   column 620 wide that scrolls. */
.settings__main {
  position: relative;
  flex: 1;
  min-width: 0;
}

.settings__bar {
  margin-top: 32px;
  box-shadow: 0 1px 0 var(--arx-divider);
}

.settings__view {
  position: absolute;
  inset: 84px 0 0;
  overflow: hidden;
}

.settings__column {
  display: flex;
  flex-direction: column;
  gap: 22px;
  width: 620px;
  margin: 0 auto;
  padding: 16px 0 24px;
  transition: transform .5s cubic-bezier(.3, .7, .2, 1);
}

section {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

h3 {
  margin: 0;
  padding: 0 14px 2px;
  font-size: 13px;
  font-weight: 600;
  line-height: 16px;
}

.footer,
.lead {
  margin: 0;
  padding: 0 14px;
  color: var(--arx-secondary);
  font-size: 11px;
  line-height: 14px;
}

.lead {
  font-size: 13px;
  line-height: 16px;
}

/* A page's own description lines up with its cards' edges. */
.footer.is-flush {
  padding: 0;
}

/* SettingsGroup: rows at least 52 high with 8 above and below, on a card that pads them
   14 at each side, so the dividers stop short of its edges. */
.group {
  position: relative;
  padding: 0 14px;
  border-radius: 10px;
  background: var(--arx-group);
  box-shadow: 0 0 0 .5px var(--arx-group-edge);
}

.group.is-editor {
  padding: 0;
}

.group__empty {
  margin: 0;
  padding: 10px 0;
  color: var(--arx-secondary);
}

.row {
  display: flex;
  align-items: center;
  gap: 12px;
  box-sizing: border-box;
  min-height: 52px;
  padding: 8px 0;
}

.row + .row,
.line + .line,
.site + .site,
.check + .check {
  border-top: 1px solid var(--arx-divider);
}

.row__text {
  display: grid;
  flex: 1;
  gap: 2px;
  min-width: 0;
  /* Spacer(minLength: 16) between the text and the control */
  margin-right: 28px;
}

.row small {
  color: var(--arx-secondary);
  font-size: 11px;
  line-height: 14px;
}

.row__folder {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--arx-secondary);
}

.row__keys {
  color: var(--arx-secondary);
}

/* A drill-down row: its symbol in a 20 frame, and a chevron at the end. */
.row.is-drill {
  gap: 10px;
}

.row.is-drill i,
.glyph {
  display: grid;
  flex: none;
  place-items: center;
  width: 20px;
  color: var(--arx-secondary);
}

.glyph {
  width: 18px;
}

.row__chevron {
  color: var(--arx-tertiary);
  font-size: 11px;
}

.is-new {
  animation: row-in .35s ease-out;
}

@keyframes row-in {
  from { opacity: 0; }
}

/* Air Traffic Control: a route's two lines, 8 apart, with 10 above and below. */
.routes {
  gap: 22px;
}

.routes h3 {
  margin-bottom: -16px;
}

.routes .footer {
  margin-top: -16px;
}

.route {
  display: grid;
  gap: 8px;
  padding: 10px 14px;
}

.route__line,
.handler__line {
  display: flex;
  align-items: center;
  gap: 8px;
}

.route__line.is-indented {
  padding-left: 26px;
}

.route__pickers {
  display: flex;
  gap: 8px;
  margin-left: auto;
}

.route__remove,
.handler__remove {
  display: grid;
  flex: none;
  place-items: center;
  width: 22px;
  height: 22px;
  color: var(--arx-secondary);
}

/* A route's Remove is a small plain Arx button around the symbol. */
.route__remove {
  width: 29px;
  font-size: 11.5px;
}

.tester__result {
  display: grid;
  gap: 2px;
  margin: 4px 0 0;
  padding: 0 14px;
}

/* An App Links handler card */
.handler {
  display: grid;
  gap: 8px;
  padding: 10px 14px;
}

.handler__app {
  display: grid;
  flex: none;
  place-items: center;
  width: 52px;
  height: 52px;
  border-radius: 14.56px;
  background: var(--arx-group);
  box-shadow: inset 0 0 0 .5px var(--arx-group-edge);
  color: var(--arx-secondary);
  font-size: 20px;
}

.handler__app .is-dashed {
  font-size: 22px;
}

/* The chosen app's own icon, 30 across. */
.handler__app i {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 7px;
  color: #fff;
  font-size: 16px;
  font-style: normal;
  font-weight: 700;
}

.handler__catches {
  color: var(--arx-secondary);
  font-family: ui-monospace, "SF Mono", Menlo, monospace;
  font-size: 11px;
  line-height: 14px;
}

.handler__gap {
  flex: 1;
}

.handler__enabled {
  color: var(--arx-secondary);
}

.handler__route {
  display: grid;
  gap: 6px;
}

.handler__script {
  display: grid;
  gap: 6px;
  padding-left: 26px;
}

.handler__script small {
  color: var(--arx-secondary);
  font-size: 11px;
}

.handler__script code {
  font-family: ui-monospace, "SF Mono", Menlo, monospace;
}

/* The app picker: a popover 320 wide with a search field, the apps, and Choose…. */
.picker {
  position: absolute;
  top: 68px;
  left: 14px;
  z-index: 2;
  width: 320px;
  border-radius: 12px;
  background: var(--arx-menu);
  box-shadow: var(--arx-panel-shadow);
  backdrop-filter: blur(30px) saturate(1.6);
  animation: row-in .2s ease-out;
}

.picker__search {
  display: flex;
  padding: 10px;
  border-bottom: 1px solid var(--arx-divider);
}

.picker__list {
  display: grid;
  gap: 2px;
  padding: 6px;
}

.picker__list small {
  padding: 6px 8px 2px;
  color: var(--arx-secondary);
  font-size: 11px;
  font-weight: 600;
  line-height: 14px;
}

.picker__option {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 5px 8px;
  border-radius: 8.4px;
  line-height: 20px;
}

.picker__option.is-on {
  background: color-mix(in srgb, var(--arx-accent) 24%, transparent);
}

.picker__option i {
  display: grid;
  flex: none;
  place-items: center;
  width: 20px;
  height: 20px;
  border-radius: 5px;
  color: #fff;
  font-size: 11px;
  font-style: normal;
  font-weight: 700;
}

.picker__option code {
  margin-left: auto;
  color: var(--arx-secondary);
  font-family: ui-monospace, "SF Mono", Menlo, monospace;
  font-size: 11px;
}

.picker__footer {
  display: flex;
  gap: 8px;
  padding: 10px;
  border-top: 1px solid var(--arx-divider);
}

/* A sheet drops over the window, which dims under it. Settings' sheets are 620 wide. */
.dim {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  border-radius: inherit;
  background: rgb(0 0 0 / .2);
}

:root[data-theme="dark"] .dim {
  background: rgb(0 0 0 / .4);
}

.sheet {
  position: relative;
  display: flex;
  flex-direction: column;
  width: 620px;
  overflow: hidden;
  border-radius: 20px;
  background: var(--arx-sheet);
  box-shadow: 0 0 0 .5px rgb(0 0 0 / .22), 0 22px 60px rgb(0 0 0 / .32);
}

:root[data-theme="dark"] .sheet {
  box-shadow: inset 0 0 0 .5px rgb(255 255 255 / .14), 0 0 0 .5px rgb(0 0 0 / .6), 0 22px 60px rgb(0 0 0 / .5);
}

.sheet.is-site { height: 620px; }
.sheet.is-passwords { height: 560px; }
.sheet.is-clear { height: 640px; }

.sheet__body {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 16px;
  min-height: 0;
  padding: 4px 24px 24px;
  overflow: hidden;
}

.sheet__body.is-site { gap: 18px; }
.sheet__body.is-clear { gap: 14px; }

.sheet__intro,
.sheet__empty {
  margin: 0;
  color: var(--arx-secondary);
}

.sheet__empty {
  display: grid;
  place-items: center;
  min-height: 48px;
  text-align: center;
}

.sheet__empty.is-tall {
  min-height: 80px;
}

h4 {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 0;
  font-size: 11px;
  font-weight: 600;
  line-height: 14px;
}

.sheet__caption,
.sheet__note,
.sheet__notice {
  margin: 0;
  color: var(--arx-secondary);
  font-size: 11px;
  line-height: 14px;
}

.sheet__notice {
  padding: 12px 24px;
}

.sheet__footer,
.sheet__buttons {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

.sheet__footer {
  padding: 12px 24px;
}

/* A sheet's own rows: the control and 4 above and below. */
.line {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 24px;
  padding: 4px 0;
}

.line > span:first-of-type {
  flex: 1;
  min-width: 0;
}

.line.is-dim {
  color: var(--arx-secondary);
}

.site__globe {
  color: var(--arx-secondary);
}

.line.is-exception {
  padding-left: 26px;
  border-top: 0;
  color: var(--arx-secondary);
}

.line.is-exception > :deep(.popup) {
  color: var(--arx-text);
}

.site__minus {
  width: 22px;
  color: var(--arx-secondary);
}

.password__key {
  color: var(--arx-secondary);
}

.password__text {
  display: grid;
  gap: 2px;
}

.password__text small {
  color: var(--arx-secondary);
  font-size: 11px;
  line-height: 14px;
}

.password__more {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  padding: 4px 2px;
  color: color-mix(in srgb, var(--arx-text) 80%, transparent);
}

.password__arrow {
  color: var(--arx-secondary);
  font-size: 7px;
}

/* Clear Browsing Data: a checkbox, then the name over what it removes and how much. */
.check {
  display: flex;
  align-items: flex-start;
  gap: 5px;
  padding: 6px 0;
}

.check span {
  display: grid;
  gap: 2px;
}

.check small {
  color: var(--arx-secondary);
  font-size: 11px;
  line-height: 14px;
}

.check__count {
  font-variant-numeric: tabular-nums;
}

/* ArxHeaderSearch: a raised tile that opens into a field. */
.search {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: center;
  gap: 7px;
  box-sizing: border-box;
  width: 36px;
  height: 36px;
  border-radius: 13.5px;
  background: linear-gradient(rgb(255 255 255 / .74), rgb(255 255 255 / .58));
  box-shadow: 0 0 0 .5px rgb(0 0 0 / .08), inset 0 1px 0 rgb(255 255 255 / .9), 0 2px 5px rgb(0 0 0 / .08);
  color: color-mix(in srgb, var(--arx-text) 85%, transparent);
  font-size: 14px;
  transition: width .25s cubic-bezier(.3, .7, .2, 1);
}

:root[data-theme="dark"] .search {
  background: linear-gradient(rgb(255 255 255 / .11), rgb(255 255 255 / .075));
  box-shadow: 0 0 0 .5px rgb(255 255 255 / .06), inset 0 1px 0 rgb(255 255 255 / .1), 0 2px 5px rgb(0 0 0 / .3);
}

.search.is-open {
  justify-content: flex-start;
  width: 260px;
  padding: 0 10px 0 13px;
  font-size: 13px;
}

.search.is-open > :first-child {
  color: var(--arx-secondary);
}

.search span {
  display: flex;
  flex: 1;
  align-items: center;
  color: var(--arx-text);
}

.search span i {
  width: 1.5px;
  height: 15px;
  margin-left: 1px;
  background: var(--arx-accent);
}

.search__clear {
  color: var(--arx-secondary);
}

/* A sheet over a sheet: Add a Site Permission (440), and a shown password (400). */
.dim.is-inner {
  border-radius: 20px;
}

.sheet.is-small {
  gap: 14px;
  width: 440px;
  padding: 20px;
  box-sizing: border-box;
}

.sheet.is-reveal {
  gap: 12px;
  width: 400px;
}

.sheet__title {
  font-size: 15px;
  font-weight: 700;
  line-height: 20px;
}

.reveal__user,
.reveal__note {
  color: var(--arx-secondary);
}

.reveal__note {
  font-size: 11px;
  line-height: 14px;
}

.reveal__password {
  min-height: 24px;
  font-family: ui-monospace, "SF Mono", Menlo, monospace;
  font-size: 15px;
  line-height: 24px;
}

.sheet-enter-active,
.sheet-leave-active {
  transition: opacity .25s;
}

.sheet-enter-active > .sheet,
.sheet-leave-active > .sheet {
  transition: transform .3s cubic-bezier(.2, .9, .3, 1);
}

.sheet-enter-from,
.sheet-leave-to {
  opacity: 0;
}

.sheet-enter-from > .sheet,
.sheet-leave-to > .sheet {
  transform: translateY(-24px);
}
</style>
