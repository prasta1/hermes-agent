/**
 * The redesign's chat sidebar look: `cards` (the default, Figma's two-line agent cards), `slim`
 * (one-line 36px cards) or `rows` (28px cards and 32px chats). Slim and rows also put each agent's
 * chat count in one right-hand column and fold away chrome that repeats what the sidebar already
 * shows (the filter button behind search, the "Connected" label beside its dot). Saved and painted
 * like ./portal-density.ts: a machine-level UI preference (`lib/ui-preferences/keys.ts`) mirrored as
 * `data-portal-sidebar` on `<html>` (absent at the default), read by `app/redesign/tokens/sidebar.css`
 * and `app/chat/sidebar/portal/portal-sidebar.css`.
 */

import { persistentAtom } from '@/lib/persisted'

export const PORTAL_SIDEBAR_STYLES = ['cards', 'slim', 'rows'] as const

export type PortalSidebarStyle = (typeof PORTAL_SIDEBAR_STYLES)[number]

export const $portalSidebarStyle = persistentAtom<PortalSidebarStyle>('hermes.desktop.portalSidebarStyle.v1', 'cards', {
  decode: raw => (raw === 'slim' || raw === 'rows' ? raw : 'cards'),
  encode: value => (value === 'cards' ? null : value)
})

export function setPortalSidebarStyle(style: PortalSidebarStyle): void {
  $portalSidebarStyle.set(style)
}

/**
 * Whether the sidebar pins this machine's own section (the `local` machine of
 * store/portal-agent-order.ts) to the bottom of the pane — below every other machine's list —
 * instead of rendering it in machine order. Saved and shared like $portalSidebarStyle: a
 * machine-level UI preference (lib/ui-preferences/keys.ts), absent at the default.
 */
export const $portalSidebarPinLocalMachine = persistentAtom<boolean>(
  'hermes.desktop.portalSidebarPinLocalMachine.v1',
  false,
  {
    decode: raw => raw === 'true',
    encode: value => (value ? 'true' : null)
  }
)

export function setPortalSidebarPinLocalMachine(pinned: boolean): void {
  $portalSidebarPinLocalMachine.set(pinned)
}

/** When the pin is on, lift the local machine (machine-order's `local` key) out of the list order:
 *  it docks below the list and the other machines keep their saved order. */
export function splitPinnedLocalMachine<T>(
  entries: readonly [string, T][],
  pinned: boolean
): { list: readonly [string, T][]; local: null | readonly [string, T] } {
  if (!pinned) {
    return { list: entries, local: null }
  }

  const local = entries.find(([key]) => key === 'local') ?? null

  return { list: local ? entries.filter(([key]) => key !== 'local') : entries, local }
}

/** Slim and rows: one-line cards with a bare count, and the chrome the cards repeat folded away. */
export function isCondensedSidebarStyle(style: PortalSidebarStyle): boolean {
  return style !== 'cards'
}

/** main.tsx, before first render: mirror the choice onto `<html>` and follow every change. */
export function installPortalSidebarStyleAttribute(root: HTMLElement = document.documentElement): () => void {
  return $portalSidebarStyle.subscribe(style => {
    if (style === 'cards') {
      delete root.dataset.portalSidebar
    } else {
      root.dataset.portalSidebar = style
    }
  })
}
