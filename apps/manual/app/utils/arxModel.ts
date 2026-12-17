/*
  The state an animated Arx preview draws from.

  A scene builds one of these with `demoWorld()`, changes it step by step from its
  script, and the `Arx*` components under components/arx draw it the way Arx does.
  Sizes are Arx's own, in points, on a 1280 × 800 window (see BrowserMetrics in
  arx-browser's design system).
*/

export type ArxIcon =
  | { kind: 'arx' }
  | { kind: 'brand', name: string, color?: string }
  | { kind: 'letter', letter: string, bg: string, fg: string, serif?: boolean }
  /** One of Arx's symbols, by the name Arx's code gives it (see ArxSymbol). */
  | { kind: 'symbol', name: string }

export type ArxPage =
  | { kind: 'landing' }
  | { kind: 'article', title: string, lead: string, links?: string[], scroll?: number, selected?: boolean, corner?: boolean }
  | { kind: 'repo', org: string }
  | { kind: 'trailhead' }
  | { kind: 'chat', question: string, answer: string }
  /** Developer mode's explanation when nothing answers on a local port. */
  | { kind: 'error', host: string }
  /** A site's sign-in form; `signedIn` shows the account page instead. */
  | { kind: 'signin', site: string, user: string, password: string, signedIn: boolean, account: string, /** The site's Sign in with a passkey button. */ passkey?: boolean }
  /** A site as a signed-in account sees it. */
  | { kind: 'account', site: string, account: string, color: string }
  | { kind: 'video', title: string, playing: boolean }
  /** An extension's page in the Chrome Web Store. */
  | { kind: 'store', name: string, installed: boolean }
  | { kind: 'meet' }
  /** A news site: a promo banner, a column of ads, a box of suggestions and a cookie banner. */
  | { kind: 'news', french: boolean, cookies: boolean, ads: boolean, hidden: string[], scroll?: number }
  /** A shop's checkout form. The number shows masked: a preview never shows a whole card number. */
  | { kind: 'checkout', number: string, name: string, expiry: string, focused?: string }
  /** A design file that asks you to sign in, and the same file signed in. */
  | { kind: 'design', signedIn: boolean }
  /** An account chooser, as a "Sign in with" popup shows. */
  | { kind: 'chooser', site: string, account: string }
  /** A streaming site, shown in WebKit. */
  | { kind: 'stream' }
  /** An extension's own unlock window. `typed` is how many dots its password field shows. */
  | { kind: 'unlock', name: string, typed: number }
  /** A page that asks for a permission from a button. */
  | { kind: 'ask', site: string }
  /** A shop's product behind its "verify you're human" check; `size` is the one chosen, `added` once it's in the cart. */
  | { kind: 'product', shop: string, name: string, price: string, check: 'waiting' | 'checking' | 'passed', sizes: string[], size?: string, added?: boolean }
  /** A mail site with a reply written and ready to send; `sent` once Send was pressed. */
  | { kind: 'mail', to: string, subject: string, body: string, sent: boolean,
    /** Replies sent earlier in the thread, above the one being written. */
    replies?: string[],
    /** Files attached to the reply, and a file dragged over it. Target: `mail:reply`. */
    attachments?: string[], dropping?: boolean }
  /** A 3D model site that asks you to sign in; `choosing` once Sign in with Google was pressed. */
  | { kind: 'studio', scroll?: number, choosing?: boolean }
  | { kind: 'blank' }

export interface ArxTab {
  id: string
  title: string
  url: string
  icon: ArxIcon
  page: ArxPage
  /** A tab on this computer: the sidebar tapes it and shows its host. */
  local?: boolean
  /** Shown in WebKit: the sidebar badges its icon with a compass. */
  webkit?: boolean
  /** What the hover card of a page that isn't loaded shows: a saved picture, the site's own preview image, or none. */
  unloaded?: { picture: 'saved' | 'site' | 'none', description: string, when: string }
  /** What a Favorite's preview card lists: unread mail, or recent pages. */
  preview?: { kind: 'mail' | 'recent', items: { title: string, detail: string, time?: string }[] }
}

export type ArxItem =
  | { type: 'tab', id: string }
  | { type: 'folder', id: string, name: string, open: boolean, children: ArxItem[] }

export interface ArxSpace {
  id: string
  name: string
  icon: string
  profile: string
  favorites: string[]
  pinned: ArxItem[]
  open: string[]
}

export interface ArxMenuItem {
  label?: string
  icon?: string
  shortcut?: string
  danger?: boolean
  checked?: boolean
  submenu?: boolean
  separator?: boolean
  disabled?: boolean
  bold?: boolean
  /** A section's title over the items after it: small, and never highlighted. */
  header?: boolean
}

export interface ArxMenu {
  /** Top-left corner, in window points. */
  x: number
  y: number
  items: ArxMenuItem[]
  highlighted?: number
  sub?: { items: ArxMenuItem[], highlighted?: number }
}

export interface ArxCommandAction {
  title: string
  shortcut: string
  icon: string
  danger?: boolean
}

export interface ArxHistoryEntry {
  id: string
  day: string
  time: string
  title: string
  address: string
  icon: ArxIcon
}

/** The colors editor of a space, a profile or Arx as a whole. */
export interface ArxThemeEditor {
  level: 'space' | 'profile' | 'global'
  dots: { x: number, y: number, color: string }[]
  intensity: number
  matchSite?: { on: boolean, inherited: boolean | null }
  accent?: { inherited: boolean | null, selected: string | null }
}

export const ACCENTS: Record<string, string> = {
  Indigo: 'rgb(81 71 232)',
  Blue: 'rgb(10 122 255)',
  Purple: 'rgb(155 81 224)',
  Pink: 'rgb(235 76 145)',
  Red: 'rgb(233 66 63)',
  Orange: 'rgb(240 136 46)',
  Yellow: 'rgb(222 170 20)',
  Green: 'rgb(46 178 87)',
  Teal: 'rgb(0 165 174)',
  Graphite: 'rgb(128 128 134)',
}

export interface ArxCommandRow {
  title: string
  subtitle?: string
  icon: ArxIcon
  action?: string
}

export interface ArxChatMessage {
  role: 'user' | 'assistant'
  text: string
  attachments?: ArxAttachment[]
  /** The chip over an answer that says what the assistant did in the browser, in Arx's words:
      "Using page snapshot", "Used: page snapshot and find text", "click didn't work". */
  tools?: { label: string, failed?: boolean }
}

/** The pill at the top of a page an assistant is acting on, with Stop (Resume once stopped). */
export interface ArxAgentPresence {
  client: string
  state?: 'controlling' | 'recording' | 'stopped'
  /** The tab it's on, where windows show different tabs: only that tab's window shows it. */
  tab?: string
}

/** A tab an assistant works in, as the Agents list shows it. */
export interface ArxAgentTab {
  id: string
  /** In the assistant's background space, in no window, rather than in one of your spaces. */
  background: boolean
  /** The assistant is acting on it now: its dot is the accent. */
  driven?: boolean
  /** A request about it waits for your answer: a raised hand takes the dot's place. */
  needsYou?: boolean
}

/** The Agents pill at the sidebar's foot, beside +, and the list it opens: each assistant
    with background tabs or acting on yours. */
export interface ArxAgents {
  clients: { name: string, tabs: ArxAgentTab[] }[]
  /** The list is open over the pill. */
  open?: boolean
  /** The background tab whose live picture shows; `previewLoading` until the first one arrives. */
  preview?: string | null
  previewLoading?: boolean
}

/** A refusal's note: what Arx didn't let an assistant do, in its chat for Arx's own assistant
    and at the top of the page for another, with the answers it offers. */
export interface ArxDenial {
  client: string
  /** What refused it, in Settings' words: "Not in the Read only preset of Work: Interact with pages". */
  detail: string
  /** The site Allow on names, such as www.tripo3d.ai; without it only Allow once is offered. */
  site?: string
  /** Missing access is what refused it, so Allow once and Allow on the site are offered; on unless false. */
  canAllow?: boolean
}

/** A row of a client's Permitted context: a profile, its Favorites, a space or a tab. */
export interface ArxContextRow {
  label: string
  /** How deep it sits: 0 for a profile, 1 for its Favorites and spaces, 2 for a tab. */
  level: number
  /** Its arrow, when it has rows under it. */
  arrow?: 'open' | 'closed'
  /** Its checkbox; Favorites have a star instead and no grant of their own. */
  check?: boolean
  /** Covered by its profile's grant, so its own checkbox is off limits. */
  dim?: boolean
  /** The count at the trailing edge: "1 space", "All 6 tabs, included". */
  note?: string
}

/** The approval card at the page's foot: a change an assistant asks to make in the browser. */
export interface ArxApproval {
  client: string
  /** What it asks to do, as Arx names it: "Click page reference", "Sign in with a saved password". */
  action: string
  rows?: { label: string, value: string }[]
  /** A checkbox under the rows, such as "Let agents sign in to … without asking". */
  check?: { label: string, on: boolean }
  /** A press that pays, sends, posts or deletes: what it presses and what that may do, in red. */
  consequence?: { presses?: string, effect: string }
  /** Arx's note on the change, last before the buttons. */
  warning?: string
  /** Its place among the requests waiting: [1, 3] reads "1 of 3". */
  queue?: [number, number]
  /** The press can be answered for its site: Decline gets a menu with Never on This Site. */
  siteRule?: boolean
  /**
   * The Remember choices under the request (DEV-1560): Just this once, For a while, and
   * Always in this tab, on the site, in this space, in this profile and for the assistant.
   * Every request offers them but an extension install and signing in with a saved password.
   */
  choices?: boolean
  /** The site the "Always on …" choice names, such as "mail.google.com". */
  site?: string
  /** The chosen one, as its label reads; Just this once when unset. */
  remember?: string
  /** The duration beside For a while, such as "1 hour". */
  period?: string
  /** What the chosen rule lets through: "Allows file uploads by Claude without asking, in this space." */
  covers?: string
}

/** A sign-in an assistant hands to you, on a card at the page's foot: the request, the pause
    while you sign in, then the privacy lock you end yourself. */
export interface ArxSignInHandoff {
  client: string
  /** The exact origin it asked for, with its scheme. */
  origin: string
  status: 'request' | 'paused' | 'confirmed'
  /** Once confirmed: the assistants that keep their access when the lock ends. */
  keep?: { name: string, on: boolean }[]
}

/** Needs You: an assistant's handoff or question on a card at the page's foot. */
export interface ArxNeedsYou {
  client: string
  kind: 'handoff' | 'ask'
  text: string
  detail?: string
  /** A handoff on the assistant's own tab offers Take Over; an optional one offers Skip. */
  takeOver?: boolean
  optional?: boolean
  /** A question's answers to choose from, and what's typed into Your answer. */
  options?: string[]
  answer?: string
}

export interface ArxAttachment {
  id: string
  name: string
  kind: 'image' | 'screenshot' | 'capture'
}

export interface ArxWorld {
  tabs: Record<string, ArxTab>
  spaces: ArxSpace[]
  /** The space on screen. During a swipe it moves by fractions. */
  space: number
  selected: string | null
  sidebarHidden: boolean
  /** A sidebar row drawn as hovered. */
  hovered: string | null
  /** The preview card beside a sidebar row; `query` is typed into a folder card's search field. */
  card: { id: string, kind: 'tab' | 'folder', query?: string } | null
  commandBar: {
    query: string
    completion: string
    rows: ArxCommandRow[]
    highlighted: number
    agent: boolean
    /** A site search in progress: the site's icon takes the field's, and the placeholder
        names the shortcut's `keyword` (Search !w). */
    chip?: { label: string, icon: ArxIcon, keyword?: string }
    /** Actions ⌘K in the corner, and the highlighted result's actions once it's open. */
    actions?: { open: boolean, query: string, items: ArxCommandAction[], highlighted: number }
  } | null
  chat: {
    width: number
    title: string
    model: string
    messages: ArxChatMessage[]
    suggestions: string[]
    thinking: boolean
    pinned?: boolean
    /** Files and captures waiting in the message box, and a drag hovering over it. */
    attachments?: ArxAttachment[]
    dropping?: boolean
    draft?: string
    /** A turn is under way: send is Stop, and "Thinking…" stays under the answer as it's written. */
    running?: boolean
    /** A kept (pinned) chat has no note that it disappears. */
    kept?: boolean
    /** A new chat's Recent Chats, under its suggestions. */
    recents?: string[]
    /** The provider the plan note names; Claude when missing. */
    provider?: string
    /** A tool Arx refused the assistant: its note under the conversation, with the answers. */
    denial?: ArxDenial | null
  } | null
  /** What an assistant connected to Arx shows over the page: its pill while it acts, its
      approval card, a sign-in handed to you, and Needs You. */
  agent?: {
    presence?: ArxAgentPresence | null
    approval?: ArxApproval | null
    signIn?: ArxSignInHandoff | null
    needsYou?: ArxNeedsYou | null
    /** A refusal's note at the top of the page, in the pill's place, for an assistant other than Arx's own. */
    denial?: ArxDenial | null
  } | null
  /** The sidebar's Agents pill and its list, while an assistant has background tabs or acts on yours. */
  agents?: ArxAgents | null
  /** What a tab's sidebar row shows of an assistant: it's acting on the tab, a request about
      the tab waits for your answer (a raised hand), or it opened the tab and nothing acts on it. */
  tabAgents?: Record<string, 'acting' | 'needsYou' | 'opened'>
  /** A Peek over the page. `pinch` is the fingers' scale while a pinch has the card or its spring
      settles it: above 1 apart, below 1 together, missing at rest. `parked`: the window shows
      another space, so the card isn't drawn, and comes back at once. */
  peek: { tab: string, origin: [number, number], open: boolean, pinch?: number, parked?: boolean } | null
  /** The page area moving between two spaces in a style of Settings → Space transition:
      `progress` of the way from the page of `from` to the page of `to`; missing at rest. */
  spaceMove?: { style: 'scroll' | 'lightweight' | 'magnetic', from: number, to: number, progress: number } | null
  /** Two panes side by side, or stacked; `ratio` is the first pane's share. */
  split: { panes: [string, string], focused: 0 | 1, ratio: number, vertical: boolean } | null
  /** The page's zoom, and the level badge Arx shows for a moment after a change. */
  pageZoom: number
  zoomBadge: string | null
  /** With the sidebar hidden, it slides back over the page while the pointer is at the left edge. */
  sidebarFloating: boolean
  dropZone: 'right' | null
  drag: { id: string, x: number, y: number } | null
  menu: ArxMenu | null
  toast: { text: string, action?: string } | null
  /** The address bar's Copy URL button shows a check for a moment after a copy. */
  copiedUrl?: boolean
  /** A folder whose name is being edited in place. */
  renaming: { id: string, text: string } | null
  /** Favorites being dragged: `index` is the tile that's lifted. */
  tileDrag: { index: number } | null
  /** The Library, in place of the sidebar. */
  library: { section: 'archive' | 'media' | 'history' | 'downloads' | null, query: string, archive: ArxArchived[], restoring: string | null, media?: string[], history?: ArxHistoryEntry[], downloads?: ArxDownload[], scroll?: number } | null
  /** While files download, the Library button is a downloads button: its tile fills with water
      to `level`, then shows a check once the last one is `done`. */
  downloading?: { level: number, done: boolean } | null
  /** The site menu under the address bar. */
  siteMenu: ArxSiteMenu | null
  /** Capture Area: the outlined block or drawn area, and the menu beside it. */
  capture: { rect: [number, number, number, number], picking: boolean, menu: boolean, highlighted?: number, device?: { portrait: boolean, hue: number } } | null
  /** A save panel, as a sheet from the window's top. */
  saveSheet: { name: string } | null
  /** Developer mode: the developer header on local pages, and DevTools docked in a page. */
  developerMode: boolean
  devtools: {
    tab: string
    panel: 'Elements' | 'Console'
    picked: boolean
    highlight: [number, number, number, number] | null
    /** Docked on the right (with its width), at the bottom, or in its own window. */
    dock?: 'right' | 'bottom' | 'window'
    width?: number
  } | null
  /** The Settings window over the browser window. */
  settings: ArxSettings | null
  /** A two-finger swipe back: the arrow's progress, then the history list beside it. */
  backSwipe: { progress: number, list: { rows: { title: string, host: string }[], selected: number } | null } | null
  /** The address bar shows the whole address instead of the site's name. */
  fullUrl: boolean
  /** Dialogs, other apps' windows and system panels over the Arx window, back to front. */
  overlays: ArxOverlay[]
  /** Hides the Arx window, for scenes that start in another app. */
  windowHidden: boolean
  /** The window is on a desktop that shows around it, with the camera zoomed out below 1: what
      floats over it (Little Arx, a tab dragged out) can reach past its edges. */
  desktop?: boolean
  /** The label at the page's bottom corner that says where a link goes. */
  linkStatus: { verb?: string, address: string, action?: string, side: 'left' | 'right' } | null
  /** The address bar's second line, such as Translation Available. */
  addressNote: string | null
  /** Reading mode: the page button in the address bar, and the article over the page. */
  readerButton: boolean
  reader: { theme: 'Light' | 'Sepia' | 'Gray' | 'Dark', size: number } | null
  /** Tabs with sound: their volume, and the tab whose volume popover is open. */
  audio: Record<string, { level: number, muted: boolean }>
  volume: string | null
  /** The homepage, when a space has no tab open. `turn` restarts the tip's progress bar. */
  homepage: { tip: number, total: number, text: string, turn: number } | null
  /** Hide Element: the outline under the pointer, the toast, and its list of hidden elements. */
  picker: {
    outline: { rect: [number, number, number, number], label: string } | null
    list: boolean
    site: string
    entries: { id: string, title: string, detail: string }[]
    canUndo: boolean
    note: boolean
  } | null
  /** How the window is colored: what shows behind it, how solid it is, its tint, and accents by level. */
  look: {
    wallpaper: boolean
    opacity: number
    tint: string | null
    ink: 'light' | 'dark' | null
    accent: { global: string | null, profiles: Record<string, string>, spaces: Record<string, string> }
  }
  /** The sidebar footer's Update pill, while an update to Arx waits; drawn hovered or pressed. */
  update?: { hovered?: boolean, pressed?: boolean } | null
  /** Sparkle's window for the update it found, in front of the Arx window. */
  updateAlert?: ArxUpdateAlert | null
  /** macOS's menu bar along the top of the screen, above the window: the Arx menu's items, and whether it's open. */
  menuBar?: { items: ArxMenuItem[], open: boolean, highlighted?: number } | null
  /** A help tag, macOS's tooltip: its top-left corner on the screen, in window points. */
  helpTag?: { x: number, y: number, text: string } | null
  /** An extension's popup in a small window of its own, above the Arx window. */
  extensionPopup?: ArxExtensionPopup | null
}

/** Sparkle's update window: the version found, the one installed, and the release notes the feed carries. */
export interface ArxUpdateAlert {
  version: string
  installed: string
  notes: { lead: string, sections: { title: string, items: { name: string, text: string }[] }[] }
}

/** An extension's popup window: its top-left corner and its page's size, in window points. */
export interface ArxExtensionPopup {
  name: string
  color: string
  x: number
  y: number
  w: number
  h: number
  /** Whether it has the keyboard: its page's field shows the caret. */
  key: boolean
  /** The extension's own page: a translator's field, a locked password manager, or its logins. */
  page:
    | { kind: 'translate', text: string }
    | { kind: 'locked' }
    | { kind: 'vault', logins: { site: string, user: string, color: string }[], selected: number, copied: boolean }
}

/** A row of the Library's Downloads: a ring of its progress round its icon while it runs. */
export interface ArxDownload {
  name: string
  detail: string
  /** 0 to 1 while it runs; `null` once it's finished. */
  progress: number | null
  /** Just finished: the ring is full, with a check. */
  done?: boolean
}

export interface ArxDialogRow {
  label: string
  detail?: string
  icon?: string
  value?: string
  toggle?: boolean
  check?: boolean
  popup?: string
}

/** A row of a settings-style card: a label with whatever controls it carries. */
export interface ArxFormRow {
  label: string
  detail?: string
  icon?: string
  favicon?: ArxIcon
  tone?: 'orange' | 'green' | 'red'
  toggle?: boolean
  check?: boolean
  value?: string
  popup?: string
  button?: string
  link?: string
  spinner?: boolean
  progress?: number
  field?: string
  placeholder?: string
  focused?: boolean
  mark?: boolean
  selected?: boolean
  dim?: boolean
  fresh?: boolean
  mono?: boolean
  slider?: number
  swatches?: { color: string, on?: boolean }[]
  /** A segmented picker, as Settings draws a choice of two or three: its options and the one that's on. */
  segments?: { options: string[], on: number }
  /** A status dot where a row's symbol goes: connected, paused, or neither. */
  dot?: 'green' | 'orange' | 'gray'
  /** One of a long list's rows, as a client's access classes are: 34 high, with a small switch. */
  compact?: boolean
  /** It opens a page, so its chevron shows after its `value` too: Clients, 2 clients. */
  drill?: boolean
  /** A green check before its button, as an agent app that already has Arx shows. */
  done?: boolean
  /** A handle to drag the row by, as a sign-in source has. Target: `grip:<label>`. */
  grip?: boolean
  /** A sign-in icon in place of the symbol: an app's icon, with a badge's glyph (ArxSignInIcon). */
  signIn?: { app: 'arx' | 'passwords', badge?: string }
  /** The switch at the mini size, as a sign-in source's. */
  mini?: boolean
}

export interface ArxFormSection {
  header?: string
  caption?: string
  editor?: ArxThemeEditor
  action?: string
  rows: ArxFormRow[]
  /** A client's Permitted context, under the section's rows on the same card. */
  tree?: ArxContextRow[]
  footer?: string
}

export interface ArxFormButton {
  label: string
  primary?: boolean
  danger?: boolean
  plain?: boolean
  left?: boolean
  disabled?: boolean
  hint?: string
}

/** A sheet, popover or assistant window built the way Arx builds its settings. */
export interface ArxForm {
  id: string
  chrome?: 'sheet' | 'window' | 'popover' | 'plain'
  title?: string
  subtitle?: string
  icon?: ArxIcon
  close?: boolean
  trailing?: string
  hero?: { title: string, message: string }
  tiles?: { name: string, status: string, color: string, on?: boolean, disabled?: boolean }[]
  lead?: string
  sections: ArxFormSection[]
  note?: string
  buttons?: ArxFormButton[]
  /** Icon buttons at the right of the header bar. */
  tools?: { icon: string, id: string, spinning?: boolean }[]
  /** A list beside the sections, as the Extensions sheet has. */
  aside?: { title: string, detail: string, warning?: string, mark?: boolean, selected?: boolean, color: string }[]
}

/** One row of the list under a form field (AutofillSuggestionRow). */
export interface ArxAutofillRow {
  title: string
  /** Its type and where it's from: Password • Arx, Typed before, 2 suggestions. */
  subtitle?: string
  /** The leading icon where the row comes from: Arx's icon or the Passwords app's (ArxSignInIcon). */
  app?: 'arx' | 'passwords'
  /** The leading symbol, for a row of no store: a card, the page's own list, Manage. */
  icon?: string
  /** What the row is, as a glyph at its trailing edge: touchid, person.badge.key.fill and so on. */
  glyph?: string
  /** A source, which opens to its rows: a chevron at the trailing edge. */
  opens?: boolean
  /** A line above it: the sources that follow results. */
  divider?: boolean
}

export type ArxOverlay =
  | { kind: 'form', form: ArxForm, width: number, height?: number, at?: [number, number], dim?: boolean }
  /**
   * The list under a form field (AutofillSuggestionList): its rows, then the footer of rows
   * that end it. `selected` counts the rows, then the footer's. `header` is the source a list
   * opened into, pinned at its top. A sign-in list grouped by source (`grouped`) draws its
   * footer rows full height.
   */
  | { kind: 'autofill', x: number, y: number, w: number, rows: ArxAutofillRow[], footer?: ArxAutofillRow[], header?: string, grouped?: boolean, selected: number | null }
  /** A prompt card on a window: an icon, a question, and stacked buttons with the main one last. */
  | {
      kind: 'prompt'
      id: string
      icon: ArxIcon
      badge?: { icon: string }
      title: string
      body?: string
      link?: string
      note?: string
      check?: { label: string, on: boolean }
      buttons: { label: string, primary?: boolean, hint?: string }[]
      busy?: string
      /** The passkey sheet's ways to sign in, one row each: a symbol and a name. Targets are `prompt:<name>`. */
      ways?: { name: string, icon: string }[]
      /** The passkey sheet's QR code step: Safari's plain header, a leading title and one line, no icon. */
      plain?: boolean
      /** A QR code across the card, with the passkey glyph in its middle. */
      qr?: boolean
      /** The card's center, in window points; the window's center when missing. */
      at?: [number, number]
    }
  /** The Runway: Air Traffic Control's list of profiles for a link from another app. */
  | { kind: 'runway', x: number, y: number, link: string, rows: { profile: string, space: string, icon: string, incognito?: boolean }[], selected: number, compact?: boolean }
  /** Another app's window, drawn as a title and a few lines. */
  | {
      kind: 'app'
      id: string
      x: number
      y: number
      w: number
      h: number
      title: string
      heading?: string
      lines: { text: string, detail?: string, link?: boolean, toggle?: boolean, value?: string, tone?: 'green', icon?: string, button?: string }[]
    }
  /** Device capture's popover under the developer header's Capture button. */
  | { kind: 'devicecapture', x: number, y: number, portrait: boolean, hue: number }
  | {
      kind: 'dialog'
      id: string
      title: string
      subtitle?: string
      icon?: ArxIcon
      body?: string
      fields?: { label: string, value: string, secure?: boolean, focused?: boolean }[]
      rows?: ArxDialogRow[]
      list?: { title: string, detail?: string, icon?: ArxIcon, badge?: string }[]
      buttons?: { label: string, primary?: boolean, danger?: boolean }[]
      note?: string
      /** Top-left in window points; centered when missing. */
      at?: [number, number]
      width?: number
      dim?: boolean
      /**
       * An Arx sheet when missing. `popup` is a page pop-up at the foot of the page: the
       * icon, the title, the subtitle and the note, then the buttons. `system` is macOS's
       * own alert or panel.
       */
      style?: 'popup' | 'system'
    }
  | { kind: 'terminal', x: number, y: number, w: number, h: number, lines: string[], typing: string }
  | { kind: 'messages', x: number, y: number, w: number, h: number }
  | { kind: 'calendar', x: number, y: number, w: number, h: number, popover: boolean }
  | { kind: 'finder', x: number, y: number, w: number, h: number, files: { name: string, kind: 'image' | 'csv' | 'pdf' }[], lifted?: string }
  | { kind: 'panel', title: string, items: string[], selected: number, action: string }
  | { kind: 'touchid', reason: string }
  | { kind: 'little', x: number, y: number, w: number, h: number, tab: string, space?: string, profile?: string, /** Keep Window on Top; on unless set to false. */ floats?: boolean, /** Lit while a tab dragged over it would move into it on drop. */ dropTarget?: boolean, /** It takes the place of something already there (its own bar, a torn-off tab's window), so it doesn't open like a new window. */ inPlace?: boolean }
  /** A tab dragged out of Arx's windows: the small window under the pointer at `x`, `y`. It's `w` by `h` while it
      follows, folded away while `shown` is false, and grows into `frame` (x, y, width, height) once dropped. */
  | { kind: 'tearoff', tab: string, x: number, y: number, w: number, h: number, shown: boolean, frame?: [number, number, number, number] }
  /** Little Arx's bar before it shows a page, its top-left corner at `x`, `y`; `profile` is the picker at its bottom-left corner. */
  | { kind: 'launcher', x: number, y: number, bar: NonNullable<ArxWorld['commandBar']>, profile?: string }
  | { kind: 'pip', x: number, y: number, w: number, h: number, title: string }
  | { kind: 'banner', text: string, action: string }
  | { kind: 'onboarding', step: 'welcome' | 'browsers' | 'review' | 'done', selected?: string, title?: string }
  /** Another Arx window of the same browser, for scenes with two side by side: `w` by `h`
      points drawn at `scale`, on the tab and space it names (the world's when missing).
      `inactive` is a window that isn't the key one: its window buttons are gray. */
  | { kind: 'window', id: string, x: number, y: number, w: number, h: number, scale?: number, selected?: string, space?: number, inactive?: boolean }

export interface ArxArchived {
  id: string
  when: string
}

export interface ArxSiteMenu {
  /** Block ads and trackers, for this site. Shown as the first row of Site Settings when set. */
  blocking?: boolean
  /** The profile's extensions as tiles; the demo three when missing. */
  extensions?: { name: string, color: string, dot?: boolean }[]
  host: string
  /** Each permission's pop-up shows the value the site gets, such as Ask; `set` when it's the site's own. */
  permissions: { label: string, icon: string, value: string, set?: boolean }[]
  confirmClear: boolean
  /** The page shows in WebKit, so the engine key says Switch to Chromium; and the Dark page button's state. Off when missing. */
  webKit?: boolean
  darkPage?: boolean
}

export interface ArxSettingsRow {
  label: string
  detail: string
  count: string
  checked: boolean
}

/** An App Links handler card in Settings → Links, with its app picker. */
export interface ArxAppLinks {
  /** Whether a handler card is there yet. */
  card: boolean
  name: string
  scheme: string
  saved: boolean
  picker: { query: string, apps: { name: string, scheme: string, color: string }[], highlighted: number } | null
  routes: { title: string, handling: string, script?: { text: string, focused: boolean } }[]
}

export interface ArxSettings {
  /** A pane drawn from sections, as most of Settings is: General, Appearance & Sound and so on. */
  custom?: { pane: string, title: string, subtitle?: string, back?: boolean, sections: ArxFormSection[], scroll?: number }
  appLinks?: ArxAppLinks
  /** The pane on show: a profile's page, or Links, Passwords, MCP, Developer. */
  pane: 'profile' | 'links' | 'passwords' | 'agents' | 'developer' | 'custom' | 'applinks'
  /** How far the profile pane is scrolled, in points; 717 puts Downloads at the top. */
  scroll: number
  downloadsFolder: string
  askWhereToSave: boolean
  fullUrl: boolean
  developerMode: boolean
  /** Air Traffic Control's routes: the URL and how it matches, then the window and where in it. */
  routes: { pattern: string, match: 'Domain' | 'Domain and Subdomains', window: 'Main Window' | 'Little Arx', profile?: string, space: string, focused?: boolean }[]
  tester: { text: string, result: string, destination?: string }
  passwords: { site: string, user: string, shown: boolean }[]
  passwordQuery: string
  /** The line under the saved passwords, such as the note that one was copied. */
  passwordNotice?: string
  agents: { name: string, detail: string }[]
  sheet: null | 'site' | 'clear'
  addSite: { text: string } | null
  defaults: { label: string, value: string }[]
  sites: { host: string, permission: string, value: string }[]
  defaultZoom: string
  range: string
  rows: ArxSettingsRow[]
}

export const ICON = {
  arx: { kind: 'arx' } as ArxIcon,
  github: { kind: 'brand', name: 'brand-github' } as ArxIcon,
  google: { kind: 'brand', name: 'brand-google', color: '#4285f4' } as ArxIcon,
  apple: { kind: 'brand', name: 'brand-apple' } as ArxIcon,
  youtube: { kind: 'brand', name: 'brand-youtube', color: '#ff0033' } as ArxIcon,
  x: { kind: 'brand', name: 'brand-x' } as ArxIcon,
  figma: { kind: 'brand', name: 'brand-figma', color: '#a259ff' } as ArxIcon,
  slack: { kind: 'brand', name: 'brand-slack', color: '#e01e5a' } as ArxIcon,
  swift: { kind: 'brand', name: 'brand-swift', color: '#f05138' } as ArxIcon,
  jira: { kind: 'brand', name: 'brand-jira', color: '#2684ff' } as ArxIcon,
  linkedin: { kind: 'brand', name: 'brand-linkedin', color: '#0a66c2' } as ArxIcon,
  vercel: { kind: 'brand', name: 'brand-vercel' } as ArxIcon,
  wiki: { kind: 'letter', letter: 'W', bg: '#fff', fg: '#111', serif: true } as ArxIcon,
  trailhead: { kind: 'letter', letter: 'T', bg: '#1f3d2b', fg: '#fff' } as ArxIcon,
  gmail: { kind: 'letter', letter: 'M', bg: '#fff', fg: '#ea4335' } as ArxIcon,
  linear: { kind: 'letter', letter: 'L', bg: '#5e6ad2', fg: '#fff' } as ArxIcon,
  shop: (letter: string, bg: string): ArxIcon => ({ kind: 'letter', letter, bg, fg: '#fff' }),
}

function tab(id: string, title: string, url: string, icon: ArxIcon, page: ArxPage = { kind: 'blank' }, local = false): ArxTab {
  return { id, title, url, icon, page, local }
}

const article = (title: string, lead: string): ArxPage => ({ kind: 'article', title, lead })

/** The demo browser every scene starts from: three spaces, each in its own profile. */
export function demoWorld(): ArxWorld {
  const tabs: ArxTab[] = [
    tab('arx', 'Arx: a free, open-source browser for Mac', 'arxbrowser.net', ICON.arx, { kind: 'landing' }),
    tab('browser', 'Web browser - Wikipedia', 'en.wikipedia.org/wiki/Web_browser', ICON.wiki, article('Web browser', 'A web browser is an application for accessing websites. When a user requests a web page from a particular website, the browser retrieves its files from a web server and then displays the page on the screen.')),
    tab('swift', 'Swift.org', 'swift.org', ICON.swift, article('Swift', 'Swift is a general-purpose programming language that’s approachable for newcomers and powerful for experts. It is fast, modern, safe, and a joy to write.')),
    tab('apple-dev', 'Apple Developer', 'developer.apple.com', ICON.apple, article('Apple Developer', 'There’s never been a better time to develop for Apple platforms. Explore the latest tools, frameworks and sessions.')),
    tab('repos', 'capturecontext · GitHub', 'github.com/capturecontext', ICON.github, { kind: 'repo', org: 'capturecontext' }),
    tab('forums', 'Swift Forums', 'forums.swift.org', ICON.swift, article('Swift Forums', 'Discussion about the Swift language, its evolution and the projects around it.')),
    tab('talks', 'WWDC sessions', 'youtube.com/@apple', ICON.youtube, article('WWDC sessions', 'Sessions and labs from Apple’s Worldwide Developers Conference.')),
    tab('trailers', 'Trailers', 'youtube.com/feed/trailers', ICON.youtube, article('Trailers', 'The newest trailers, all in one place.')),
    // Favorites, Personal
    tab('fav-cc', 'CaptureContext', 'capturecontext.dev', ICON.arx, { kind: 'landing' }),
    tab('fav-github', 'GitHub', 'github.com', ICON.github, { kind: 'repo', org: 'capturecontext' }),
    tab('fav-youtube', 'YouTube', 'youtube.com', ICON.youtube),
    tab('fav-x', 'X', 'x.com', ICON.x),
    tab('fav-figma', 'Figma', 'figma.com', ICON.figma),
    tab('fav-slack', 'Slack', 'app.slack.com', ICON.slack),
    tab('fav-swift', 'Swift', 'swift.org', ICON.swift),
    tab('fav-google', 'Google', 'google.com', ICON.google),
    // Shops
    tab('boots', 'Hiking boots', 'trailgear.example/boots', ICON.shop('T', '#2f7d4f')),
    tab('jackets', 'Rain jackets', 'trailgear.example/jackets', ICON.shop('T', '#2f7d4f')),
    tab('boards', 'Snowboards', 'snowshop.example', ICON.shop('S', '#2a6fdb')),
    tab('bindings', 'Bindings', 'snowshop.example/bindings', ICON.shop('S', '#2a6fdb')),
    tab('rings', 'Silver rings', 'silverhouse.example', ICON.shop('S', '#9a7b4f')),
    tab('snowboard', 'Snowboard - Wikipedia', 'en.wikipedia.org/wiki/Snowboard', ICON.wiki, article('Snowboard', 'Snowboards are boards where both feet are secured to the same board, which are wider than skis, with the ability to glide on snow.')),
    // Work
    tab('w-slack', 'Slack', 'app.slack.com', ICON.slack),
    tab('w-jira', 'Jira', 'jira.example', ICON.jira),
    tab('w-figma', 'Figma', 'figma.com', ICON.figma),
    tab('w-github', 'GitHub', 'github.com', ICON.github, { kind: 'repo', org: 'capturecontext' }),
    tab('w-vercel', 'Vercel', 'vercel.com', ICON.vercel),
    tab('w-linkedin', 'LinkedIn', 'linkedin.com', ICON.linkedin),
    tab('pr-mine', 'Pull requests · Mine', 'github.com/pulls', ICON.github),
    tab('pr-review', 'Pull requests · Review', 'github.com/pulls/review-requested', ICON.github),
    tab('dashboard', 'Status dashboard', 'status.example', ICON.vercel),
    tab('w-repos', 'capturecontext · GitHub', 'github.com/capturecontext', ICON.github, { kind: 'repo', org: 'capturecontext' }),
    // Opened during scenes
    tab('app-software', 'Application software - Wikipedia', 'en.wikipedia.org/wiki/Application_software', ICON.wiki, article('Application software', 'Application software is any computer program intended for end-user use, such as a word processor, a game or a browser.')),
    tab('web-page', 'Web page - Wikipedia', 'en.wikipedia.org/wiki/Web_page', ICON.wiki, article('Web page', 'A web page is a document on the World Wide Web, delivered by a web server and displayed in a browser.')),
    tab('browser-utm', 'Web browser - Wikipedia', 'en.wikipedia.org/wiki/Web_browser?utm_source=newsletter&utm_medium=email', ICON.wiki, article('Web browser', 'A web browser is an application for accessing websites. When a user requests a web page from a particular website, the browser retrieves its files from a web server and then displays the page on the screen.')),
    tab('gh-search', 'Search · swift-composable-architecture', 'github.com/search?q=swift-composable-architecture', ICON.github, { kind: 'repo', org: 'pointfreeco' }),
    tab('chromium', 'Chromium (web browser) - Wikipedia', 'en.wikipedia.org/wiki/Chromium_(web_browser)', ICON.wiki, article('Chromium', 'Chromium is a free and open-source web browser project, mainly developed and maintained by Google. Its source code is the basis of many browsers.')),
    tab('hiking', 'Hiking - Wikipedia', 'en.wikipedia.org/wiki/Hiking', ICON.wiki, article('Hiking', 'Hiking is a long, vigorous walk, usually on trails or footpaths in the countryside.')),
    tab('chat-tab', 'Summarize this page', 'chat', { kind: 'symbol', name: 'arx.face' }, { kind: 'chat', question: 'Summarize this page', answer: '' }),
    tab('w-gmail', 'Gmail', 'mail.google.com', ICON.gmail),
    tab('w-linear', 'Linear', 'linear.app', ICON.linear),
    tab('gh-personal', 'GitHub', 'github.com', ICON.github, { kind: 'account', site: 'GitHub', account: 'capturecontext', color: '#2da44e' }),
    tab('gh-work', 'GitHub', 'github.com', ICON.github, { kind: 'account', site: 'GitHub', account: 'max-capturecontext', color: '#8250df' }),
    tab('signin', 'Sign in to GitHub', 'github.com/login', ICON.github, { kind: 'signin', site: 'GitHub', user: '', password: '', signedIn: false, account: 'capturecontext' }),
    tab('talk', 'Swift concurrency, explained', 'youtube.com/watch?v=swift', ICON.youtube, { kind: 'video', title: 'Swift concurrency, explained', playing: false }),
    tab('store', 'Focus Reader - Chrome Web Store', 'chromewebstore.google.com/detail/focus-reader', ICON.google, { kind: 'store', name: 'Focus Reader', installed: false }),
    tab('meet', 'Design review - Meet', 'meet.google.com/abc-defg-hij', { kind: 'letter', letter: 'M', bg: '#00897b', fg: '#fff' }, { kind: 'meet' }),
    tab('release', 'Arx 0.9 release notes', 'capturecontext.dev/blog/arx-0-9', ICON.arx, article('Arx 0.9', 'Spaces sync their order, Peek opens from Favorites, and the command bar finds closed tabs.')),
    // Sites for the newer scenes
    tab('news', 'The Daily Ledger', 'dailyledger.example', { kind: 'letter', letter: 'D', bg: '#111', fg: '#fff', serif: true }, { kind: 'news', french: false, cookies: false, ads: false, hidden: [] }),
    tab('checkout', 'Checkout · Trailgear', 'trailgear.example/checkout', ICON.shop('T', '#2f7d4f'), { kind: 'checkout', number: '', name: '', expiry: '' }),
    tab('design', 'Onboarding flow – Figma', 'figma.com/design/onboarding-flow', ICON.figma, { kind: 'design', signedIn: false }),
    tab('chooser', 'Sign in – Google Accounts', 'accounts.google.com', ICON.google, { kind: 'chooser', site: 'Figma', account: 'max.krouk@example.com' }),
    tab('stream', 'Netflix', 'netflix.com', { kind: 'symbol', name: 'play.fill' }, { kind: 'stream' }),
    tab('unlock', '1Password', '1Password', { kind: 'letter', letter: '1', bg: '#1a66d6', fg: '#fff' }, { kind: 'unlock', name: '1Password', typed: 0 }),
    tab('ask', 'Notifications · GitHub', 'github.com/settings/notifications', ICON.github, { kind: 'ask', site: 'GitHub' }),
    // Developer
    tab('local', 'Trailhead — local', 'localhost:3000', ICON.trailhead, { kind: 'trailhead' }, true),
  ]
  const t = (id: string): ArxItem => ({ type: 'tab', id })
  return {
    tabs: Object.fromEntries(tabs.map(item => [item.id, item])),
    spaces: [
      {
        id: 'personal', name: 'Personal', icon: 'house', profile: 'Personal',
        favorites: ['fav-cc', 'fav-github', 'fav-youtube', 'fav-x', 'fav-figma', 'fav-slack', 'fav-swift', 'fav-google'],
        pinned: [
          { type: 'folder', id: 'code', name: 'Swift', open: true, children: [t('swift'), t('forums')] },
          { type: 'folder', id: 'watch', name: 'Watch later', open: true, children: [t('talks'), t('trailers')] },
          t('apple-dev'),
        ],
        open: ['arx', 'browser', 'repos'],
      },
      {
        id: 'shops', name: 'Shops', icon: 'cart.fill', profile: 'Shops',
        favorites: [],
        pinned: [
          { type: 'folder', id: 'hiking', name: 'Hiking', open: true, children: [t('boots'), t('jackets')] },
          { type: 'folder', id: 'snow', name: 'Snowboarding', open: true, children: [t('boards'), t('bindings')] },
          t('rings'),
        ],
        open: ['snowboard'],
      },
      {
        id: 'work', name: 'Work', icon: 'desktopcomputer', profile: 'Work',
        favorites: ['w-gmail', 'w-slack', 'w-linear', 'w-figma', 'w-github', 'w-jira'],
        pinned: [
          { type: 'folder', id: 'prs', name: 'Pull Requests', open: true, children: [t('pr-mine'), t('pr-review')] },
          t('dashboard'),
        ],
        open: ['w-repos'],
      },
    ],
    space: 0,
    selected: 'arx',
    sidebarHidden: false,
    hovered: null,
    card: null,
    commandBar: null,
    chat: null,
    peek: null,
    spaceMove: null,
    split: null,
    pageZoom: 1,
    zoomBadge: null,
    sidebarFloating: false,
    dropZone: null,
    drag: null,
    menu: null,
    toast: null,
    renaming: null,
    tileDrag: null,
    library: null,
    siteMenu: null,
    capture: null,
    saveSheet: null,
    developerMode: false,
    devtools: null,
    settings: null,
    backSwipe: null,
    fullUrl: false,
    overlays: [],
    windowHidden: false,
    linkStatus: null,
    addressNote: null,
    readerButton: false,
    reader: null,
    audio: {},
    volume: null,
    homepage: null,
    picker: null,
    look: { wallpaper: false, opacity: 1, tint: null, ink: null, accent: { global: null, profiles: {}, spaces: {} } },
  }
}

/** A tab's speaker, as SidebarItem.Audio.symbol names it: more waves the louder it is, none
 *  at silence, crossed out when muted. An ArxSymbol name. */
export function speakerIcon(audio: { level: number, muted: boolean }) {
  if (audio.muted) return 'speaker.slash.fill'
  if (audio.level <= 0) return 'speaker.fill'
  if (audio.level < 1 / 3) return 'speaker.wave.1.fill'
  if (audio.level < 2 / 3) return 'speaker.wave.2.fill'
  return 'speaker.wave.3.fill'
}

/** The tab a space shows: its selected tab when it's in that space, otherwise its first open tab. */
export function selectedIn(world: ArxWorld, space: ArxSpace): string | null {
  if (world.homepage) return null
  const ids = new Set<string>([...space.favorites, ...space.open])
  const walk = (items: ArxItem[]) => items.forEach(item => item.type === 'tab' ? ids.add(item.id) : walk(item.children))
  walk(space.pinned)
  if (world.selected && ids.has(world.selected)) return world.selected
  return space.open[0] ?? space.favorites[0] ?? null
}

/** Selects a tab, adding it to the current space's open tabs when it isn't in the sidebar yet. */
export function openTab(world: ArxWorld, id: string) {
  const space = world.spaces[Math.round(world.space)]!
  const ids = new Set<string>([...space.favorites, ...space.open])
  const walk = (items: ArxItem[]) => items.forEach(item => item.type === 'tab' ? ids.add(item.id) : walk(item.children))
  walk(space.pinned)
  if (!ids.has(id)) space.open.push(id)
  world.selected = id
}

/** Settings as a fresh demo profile has them. */
export function demoSettings(): ArxSettings {
  return {
    pane: 'profile',
    scroll: 717,
    downloadsFolder: 'Downloads',
    askWhereToSave: false,
    fullUrl: false,
    developerMode: false,
    routes: [{ pattern: 'figma.com', match: 'Domain and Subdomains', window: 'Main Window', space: 'Work' }],
    tester: { text: '', result: '' },
    passwords: [
      { site: 'github.com', user: 'max@capturecontext.dev', shown: false },
      { site: 'linear.app', user: 'max@capturecontext.dev', shown: false },
      { site: 'figma.com', user: 'max@capturecontext.dev', shown: false },
      { site: 'swift.org', user: 'maxk', shown: false },
    ],
    passwordQuery: '',
    agents: [{ name: 'Claude Code', detail: 'Connected, Standard' }],
    sheet: null,
    addSite: null,
    defaults: [
      { label: 'Camera', value: 'Ask' },
      { label: 'Microphone', value: 'Ask' },
      { label: 'Location', value: 'Ask' },
      { label: 'Notifications', value: 'Ask' },
      { label: 'Pop-ups and redirects', value: 'Block' },
      { label: 'Clipboard', value: 'Ask' },
    ],
    sites: [],
    defaultZoom: '100%',
    range: 'Last hour',
    rows: [
      { label: 'Browsing history', detail: 'Pages you visited, as Arx lists them in History and suggestions.', count: 'Pages: 4', checked: true },
      { label: 'Download history', detail: 'Finished downloads in the Downloads list. The files stay where they are.', count: 'Downloads: 0', checked: false },
      { label: 'Cookies and other site data', detail: 'Signs you out of most sites.', count: 'Sites: 3', checked: true },
      { label: 'Cached images and files', detail: 'Some sites may load more slowly the next time you visit.', count: '1.2 MB', checked: true },
      { label: 'Autofill form data', detail: 'Saved form entries, addresses and payment cards.', count: 'Entries: 0', checked: false },
      { label: 'Site settings', detail: 'Permissions and page zoom you set for sites.', count: 'Sites: 0', checked: false },
    ],
  }
}

/** Removes a tab from wherever it is in a space's sidebar. */
export function removeTab(space: ArxSpace, id: string) {
  space.open = space.open.filter(item => item !== id)
  space.favorites = space.favorites.filter(item => item !== id)
  // In place, so a scene's references to folders stay valid.
  const walk = (items: ArxItem[]) => {
    for (let index = items.length - 1; index >= 0; index--) {
      const item = items[index]!
      if (item.type === 'tab' && item.id === id) items.splice(index, 1)
      else if (item.type === 'folder') walk(item.children)
    }
  }
  walk(space.pinned)
}

/** Finds a folder anywhere in a space's pinned items. */
export function findFolder(items: ArxItem[], id: string): Extract<ArxItem, { type: 'folder' }> | undefined {
  for (const item of items) {
    if (item.type !== 'folder') continue
    if (item.id === id) return item
    const found = findFolder(item.children, id)
    if (found) return found
  }
}

/** Unread mail and recent pages for the Work Favorites' preview cards. */
export function withPreviews(world: ArxWorld) {
  world.tabs['w-gmail']!.preview = {
    kind: 'mail',
    items: [
      { title: 'Design review moved to 3 pm', detail: 'Anna Petrova', time: '7 minutes ago' },
      { title: 'Your invoice for November', detail: 'Vercel', time: '2 hours ago' },
      { title: 'Re: Arx beta feedback', detail: 'Jonas Weber', time: 'yesterday' },
    ],
  }
  world.tabs['w-linear']!.preview = {
    kind: 'recent',
    items: [
      { title: 'DEV-796 Prepare the manual\u2019s clips', detail: 'Arx · In Progress' },
      { title: 'DEV-809 Site icons for unloaded tabs', detail: 'Arx · Done' },
      { title: 'Public beta', detail: 'Project · 72%' },
    ],
  }
}
