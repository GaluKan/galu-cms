'use client'

import { useAuth, useTheme, useTranslation } from '@payloadcms/ui'
import { type ReactNode, useEffect, useRef } from 'react'

type Ui = { accentColor?: string | null; theme?: 'auto' | 'light' | 'dark' | null; language?: 'fr' | 'en' | null; textSize?: string | null }

/** Texte lisible (blanc ou noir) sur la couleur d'accent. */
const onColor = (hex: string) => {
  const n = parseInt(hex.slice(1), 16)
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b
  return lum > 0.4 ? '#111111' : '#ffffff'
}

const ZOOM: Record<string, number> = { normal: 1, large: 1.12, xlarge: 1.25 }

/**
 * Applique les préférences de l'utilisateur connecté (enregistrées dans son compte) :
 * couleur d'accent, mode clair/sombre, langue et taille du texte.
 */
export const AdminPreferences = ({ children }: { children?: ReactNode }) => {
  const { user } = useAuth()
  const { setTheme } = useTheme()
  const { i18n, switchLanguage } = useTranslation()
  const ui = ((user as { ui?: Ui } | null)?.ui ?? {}) as Ui
  const lastTheme = useRef<string | null>(null)

  // Mode clair / sombre
  useEffect(() => {
    if (!user || !ui.theme || ui.theme === lastTheme.current) return
    lastTheme.current = ui.theme
    setTheme(ui.theme as never)
  }, [user, ui.theme, setTheme])

  // Langue
  useEffect(() => {
    if (!user || !ui.language || !switchLanguage || i18n.language === ui.language) return
    void switchLanguage(ui.language)
  }, [user, ui.language, i18n.language, switchLanguage])

  const accent = ui.accentColor && /^#[0-9a-f]{6}$/i.test(ui.accentColor) ? ui.accentColor : null
  const zoom = ZOOM[ui.textSize ?? 'normal'] ?? 1

  const css = [
    // Les réglages de langue et de mode sont dans « Personnalisation de l'administration » :
    // on masque le doublon natif de Payload pour éviter deux réglages contradictoires.
    '.payload-settings{display:none}',
    accent &&
      `:root{--galu-accent:${accent};--galu-on-accent:${onColor(accent)}}
.btn--style-primary:not(.btn--disabled){--bg-color:var(--galu-accent);--color:var(--galu-on-accent);--hover-bg:color-mix(in srgb,var(--galu-accent) 82%,#000);--hover-color:var(--galu-on-accent)}
:focus-visible{outline-color:var(--galu-accent)!important}
::selection{background:color-mix(in srgb,var(--galu-accent) 30%,transparent)}
.nav a[aria-current="page"],.nav__link--active{color:var(--galu-accent)!important;box-shadow:inset 3px 0 0 var(--galu-accent)}
.tabs-field__tab-button--active,.doc-tab--active{box-shadow:inset 0 -2px 0 var(--galu-accent)}
input[type="checkbox"]{accent-color:var(--galu-accent)}`,
    zoom !== 1 && `body{zoom:${zoom}}`,
  ]
    .filter(Boolean)
    .join('\n')

  return (
    <>
      {css && <style data-galu-preferences="">{css}</style>}
      {children}
    </>
  )
}
