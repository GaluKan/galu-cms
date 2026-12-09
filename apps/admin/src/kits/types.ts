/** Un kit de démarrage : un site complet prêt à personnaliser. */

export type KitImage = {
  key: string
  alt: string
  /** Illustration SVG, convertie en image à l'import (aucun fichier externe). */
  svg: string
  width: number
  height: number
}

/** Dans un kit, une image s'écrit { $img: 'cle' } et devient l'ID du média à l'import. */
export type ImgRef = { $img: string }
export const img = (key: string): ImgRef => ({ $img: key })

export type KitPage = {
  title: string
  slug: string
  seo?: { metaTitle?: string; metaDescription?: string }
  layout: unknown[]
}

export type Kit = {
  id: string
  name: string
  description: string
  pages: KitPage[]
  images: KitImage[]
  theme: Record<string, unknown>
  settings: Record<string, unknown>
  header: Record<string, unknown>
  footer: Record<string, unknown>
}
