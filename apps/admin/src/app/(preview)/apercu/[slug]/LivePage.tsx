'use client'

import {
  PageView,
  type FooterData,
  type HeaderData,
  type Section,
  type SiteSettingsData,
  type ThemeData,
} from '@galu-cms/render'
import { useLivePreview } from '@payloadcms/live-preview-react'

import type { Page } from '@/payload-types'

/** Se met à jour à chaque frappe dans le panneau de gauche. */
export const LivePage = ({
  initialData,
  theme,
  settings,
  header,
  footer,
}: {
  initialData: Page
  theme: ThemeData
  settings: SiteSettingsData
  header: HeaderData
  footer: FooterData
}) => {
  const { data } = useLivePreview<Page>({
    initialData,
    serverURL: typeof window !== 'undefined' ? window.location.origin : '',
    depth: 2,
  })
  return (
    <PageView
      layout={(data?.layout ?? []) as Section[]}
      theme={theme}
      settings={settings}
      header={header}
      footer={footer}
      homeHref="/apercu/accueil"
    />
  )
}
