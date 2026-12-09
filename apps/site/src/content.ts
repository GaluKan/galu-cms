import type { FooterData, HeaderData, Section, SiteSettingsData, ThemeData } from '@galu-cms/render'

import data from './data/content.json'

export type PublishedPage = {
  id: number | string
  title: string
  slug: string
  updatedAt?: string
  layout?: Section[] | null
  seo?: { metaTitle?: string | null; metaDescription?: string | null; ogImage?: { url?: string | null } | number | null } | null
}

type Content = {
  pages: PublishedPage[]
  theme: ThemeData
  settings: SiteSettingsData
  header: HeaderData
  footer: FooterData
  mediaMap: Record<string, string>
}

export const content = data as unknown as Content

/** Adresse d'un média dans le site statique (copie locale). */
export const mediaUrl = (url: string) => content.mediaMap[url] ?? url

/** « accueil » devient la page d'accueil (/). */
export const pathFor = (slug: string) => (slug === 'accueil' ? '' : slug)
