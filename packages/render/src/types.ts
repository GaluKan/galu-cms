/** Types volontairement souples : le moteur accepte les données brutes de l'API Payload. */

export type Media = {
  id?: number | string
  url?: string | null
  alt?: string | null
  width?: number | null
  height?: number | null
  sizes?: Record<string, { url?: string | null; width?: number | null; height?: number | null } | undefined> | null
}

/** Une relation peut arriver peuplée (objet) ou non (simple identifiant). */
export type MediaRef = Media | number | string | null | undefined

export type Style = Record<string, unknown> | null | undefined

export type Widget = {
  id?: string | null
  blockType: string
  style?: Style
  [key: string]: unknown
}

export type Column = {
  id?: string | null
  widgets?: Widget[] | null
  style?: Style
}

export type Section = {
  id?: string | null
  name?: string | null
  columns?: Column[] | null
  style?: Style
}

export type ThemeData = {
  primary?: string | null
  secondary?: string | null
  text?: string | null
  background?: string | null
  surface?: string | null
  headingFont?: string | null
  bodyFont?: string | null
  radius?: number | null
  containerWidth?: number | null
}

export type SiteSettingsData = {
  siteName?: string | null
  logo?: MediaRef
  contact?: {
    phone?: string | null
    email?: string | null
    address?: string | null
    serviceArea?: string | null
  } | null
  socials?: { label?: string | null; url?: string | null }[] | null
}

/** Avis Google déjà récupérés (voir l'admin). */
export type GoogleReviewsData = {
  placeName?: string
  rating?: number
  count?: number
  mapsUrl?: string
  reviews?: { author?: string; authorUrl?: string; rating?: number; text?: string; when?: string }[]
}

export type RenderContext = {
  googleReviews?: GoogleReviewsData | null
  /** Aperçu dans l'éditeur : affiche un message quand un widget n'a pas encore de données. */
  editing?: boolean
  settings?: SiteSettingsData | null
  /** Transforme l'adresse d'un média (ex. : copie locale pour le site statique). */
  mediaUrl?: (url: string) => string
  /** Lien du logo vers l'accueil (tient compte d'un sous-dossier). */
  homeHref?: string
}
