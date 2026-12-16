'use client'

import {
  PageView,
  type FooterData,
  type GoogleReviewsData,
  type HeaderData,
  type Section,
  type SiteSettingsData,
  type ThemeData,
} from '@galu-cms/render'
import { useLivePreview } from '@payloadcms/live-preview-react'
import { useEffect } from 'react'

import type { Page } from '@/payload-types'

/** Se met à jour à chaque frappe dans le panneau de gauche. */
export const LivePage = ({
  initialData,
  theme,
  settings,
  header,
  footer,
  googleReviews,
}: {
  initialData: Page
  theme: ThemeData
  settings: SiteSettingsData
  header: HeaderData
  footer: FooterData
  googleReviews: GoogleReviewsData | null
}) => {
  // Dans l'aperçu, les liens du site (« / », « /services#reparation »…) mènent à l'aperçu de la page visée.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.('a')
      const href = a?.getAttribute('href')
      if (!href || !href.startsWith('/') || href.startsWith('//') || href.startsWith('/apercu/')) return
      const [pathPart, hash = ''] = href.split('#')
      const slug = pathPart.replace(/^\/+|\/+$/g, '') || 'accueil'
      if (/\.[a-z0-9]{2,5}$/i.test(slug)) return
      e.preventDefault()
      const current = window.location.pathname.replace(/^\/apercu\/|\/$/g, '')
      if (slug === current && hash) {
        document.getElementById(hash)?.scrollIntoView({ behavior: 'smooth' })
        return
      }
      window.location.href = `/apercu/${encodeURIComponent(slug)}${hash ? `#${hash}` : ''}`
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])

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
      googleReviews={googleReviews}
      editing
    />
  )
}
