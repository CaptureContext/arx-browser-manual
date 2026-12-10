import type { ArxAutofillRow, ArxFormRow, ArxFormSection, ArxWorld } from '~/utils/arxModel'
import { demoSettings } from '~/utils/arxModel'

/*
  A profile's Passwords and Passkeys page (SettingsSignInSourcesPage in arx-browser), and the
  rows the list under a sign-in field draws for it (AutofillRowContent). Names, details and
  order are the app's; the icons are its sign-in icon set: the source's store, Arx's icon or
  the Passwords app's, with a badge naming what it holds.
*/

export type SignInSource = 'Typed Before' | 'Passkeys' | 'Saved in Arx' | 'From This Page'

export interface SignInPage {
  order: SignInSource[]
  off: SignInSource[]
  /** Typed-before suggestions: 0 to 5, or All. */
  typed: string
  asksFirst: boolean
  /** The profile has its own sources: a Custom row with Use Default heads the page. */
  custom: boolean
  anotherDevice: boolean
  manage: boolean
  openPasswords: boolean
  iCloud: boolean
  /** The source being dragged, drawn faded. */
  dragged?: SignInSource
}

/** A new profile's page: the default sources, in the default order. */
export const defaultSignInPage = (): SignInPage => ({
  order: ['Typed Before', 'Passkeys', 'Saved in Arx', 'From This Page'],
  off: [],
  typed: '1',
  asksFirst: false,
  custom: false,
  anotherDevice: true,
  manage: false,
  openPasswords: true,
  iCloud: false,
})

/** The source's icon in Settings (SignInSource.icon): passkeys are the Passwords app's while Use passkeys from isn't Chromium. */
const SOURCE_ICON: Record<SignInSource, Pick<ArxFormRow, 'signIn' | 'icon'>> = {
  'Typed Before': { signIn: { app: 'arx', badge: 'clock.arrow.circlepath' } },
  'Passkeys': { signIn: { app: 'passwords', badge: 'key.fill' } },
  'Saved in Arx': { signIn: { app: 'arx' } },
  'From This Page': { icon: 'list.bullet' },
}

export function signInSections(page: SignInPage): ArxFormSection[] {
  const header: ArxFormSection = page.custom
    ? { rows: [{ label: 'Custom', button: 'Use Default' }] }
    : { caption: 'This profile uses the default from Settings › General until you change something here.', rows: [] }
  return [
    header,
    {
      header: 'Sources',
      rows: page.order.map(source => ({
        label: source,
        grip: true,
        ...SOURCE_ICON[source],
        toggle: !page.off.includes(source),
        mini: true,
        dim: page.dragged === source,
      })),
      footer: 'Sign-in fields suggest from the sources that are on, in this order. Drag a source to move it.',
    },
    {
      rows: [
        { label: 'Typed-before suggestions', detail: 'How many of a field’s earlier entries show.', popup: page.typed },
        { label: 'Ask which source first', detail: 'Sign-in fields list the sources first; nothing fills until you choose one.', toggle: page.asksFirst },
      ],
    },
    {
      header: 'At the End of the List',
      rows: [
        { label: 'Passkey from Another Device', detail: 'A row to sign in with a passkey on a phone, tablet or security key.', toggle: page.anotherDevice },
        { label: 'Manage Passwords', detail: 'A row that opens the passwords saved in Arx, while “Saved in Arx” is on.', toggle: page.manage },
        { label: 'Open Passwords', detail: 'A row that opens the Passwords app.', toggle: page.openPasswords },
      ],
    },
    {
      rows: [{
        label: 'Use passkeys from',
        detail: 'Always Ask shows Arx’s sheet with every way to use a passkey. Apple Passwords goes straight to the macOS passkey prompt, which can also use a nearby iPhone or iPad. Chromium offers a phone, a tablet or a security key, and never Apple Passwords.',
        popup: 'Default (Always Ask)',
      }],
    },
    {
      rows: [
        {
          label: 'iCloud Passwords',
          signIn: { app: 'passwords', badge: 'icloud.fill' },
          detail: page.iCloud
            ? 'The extension fills sign-in fields in this profile; Arx’s key beside a field opens the sources above.'
            : 'Off in this profile: sign-in fields show Arx’s list from the sources above.',
          toggle: page.iCloud,
        },
        { label: 'Passwords', icon: 'key', drill: true },
      ],
    },
  ]
}

/** Settings on a profile's Passwords and Passkeys page. */
export function openSignInPage(world: ArxWorld, page: SignInPage) {
  world.settings = demoSettings()
  world.settings.pane = 'custom'
  world.settings.custom = { pane: 'Profiles', title: 'Passwords and Passkeys', subtitle: 'Profiles › Personal', back: true, sections: signInSections(page), scroll: 0 }
  return world.settings.custom
}

/** The list's rows for a sign-in field, as AutofillRowContent draws them. */
export const ROW = {
  password: (title: string, site = 'Arx'): ArxAutofillRow => ({ title, subtitle: `Password • ${site}`, app: 'arx', glyph: 'touchid' }),
  passkey: (title: string): ArxAutofillRow => ({ title, subtitle: 'Passkey • Apple Passwords', app: 'passwords', glyph: 'person.badge.key.fill' }),
  typed: (title: string): ArxAutofillRow => ({ title, subtitle: 'Typed before', app: 'arx', glyph: 'clock.arrow.circlepath' }),
  source: (title: 'Typed Before' | 'Saved in Arx', count: number): ArxAutofillRow => ({ title, subtitle: `${count} ${count === 1 ? 'suggestion' : 'suggestions'}`, app: 'arx', opens: true }),
  anotherDevice: { title: 'Passkey from Another Device', app: 'arx', glyph: 'laptopcomputer.and.iphone' } as ArxAutofillRow,
  managePasswords: { title: 'Manage Passwords', app: 'arx', glyph: 'gear' } as ArxAutofillRow,
  openPasswords: { title: 'Open Passwords', app: 'passwords' } as ArxAutofillRow,
}
