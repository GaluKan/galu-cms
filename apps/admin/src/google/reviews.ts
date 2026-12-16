import type { Payload } from 'payload'

import { decrypt } from '../publish/secret'

/**
 * Avis Google via l'API Google Places (New).
 * Les avis sont gardés 24 h au maximum (moins d'appels, donc rien à payer pour un petit site),
 * puis redemandés à Google. Google renvoie au plus 5 avis, choisis par Google.
 */

const API = process.env.GALU_PLACES_API || 'https://places.googleapis.com/v1'
const CACHE_MS = 24 * 60 * 60 * 1000

export type GoogleReview = {
  author: string
  authorUrl?: string
  rating: number
  text: string
  when: string
  publishTime?: string
}

export type GoogleReviewsData = {
  placeName: string
  rating?: number
  count?: number
  mapsUrl?: string
  reviews: GoogleReview[]
  fetchedAt: string
}

type Settings = {
  apiKey?: string | null
  placeId?: string | null
  language?: string | null
  cache?: { fetchedAt?: string | null; data?: unknown } | null
}

const apiError = async (res: Response) => {
  let msg = ''
  try {
    const body = (await res.json()) as { error?: { message?: string; status?: string } }
    msg = body.error?.message || body.error?.status || ''
  } catch {
    /* corps non JSON */
  }
  const hint =
    res.status === 403
      ? ' Vérifie la clé API et que « Places API (New) » est activée dans Google Cloud.'
      : res.status === 400 || res.status === 404
        ? ' Vérifie l’établissement choisi.'
        : ''
  return new Error(`Google a refusé la demande (HTTP ${res.status}${msg ? ` : ${msg}` : ''}).${hint}`)
}

const loadSettings = async (payload: Payload) =>
  (await payload.findGlobal({ slug: 'google-reviews', depth: 0, overrideAccess: true })) as Settings

/** Recherche d'établissements par nom, pour trouver son « Place ID ». */
export async function searchPlaces(payload: Payload, query: string) {
  const s = await loadSettings(payload)
  const key = decrypt(s.apiKey)
  if (!key) throw new Error('Enregistre d’abord ta clé API Google.')
  const res = await fetch(`${API}/places:searchText`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': key,
      'X-Goog-FieldMask': 'places.id,places.displayName,places.formattedAddress,places.rating,places.userRatingCount',
    },
    body: JSON.stringify({ textQuery: query, languageCode: s.language || 'fr', pageSize: 8 }),
  })
  if (!res.ok) throw await apiError(res)
  const body = (await res.json()) as {
    places?: { id: string; displayName?: { text?: string }; formattedAddress?: string; rating?: number; userRatingCount?: number }[]
  }
  return (body.places ?? []).map((p) => ({
    id: p.id,
    name: p.displayName?.text ?? '',
    address: p.formattedAddress ?? '',
    rating: p.rating,
    count: p.userRatingCount,
  }))
}

async function fetchFromGoogle(s: Settings): Promise<GoogleReviewsData> {
  const key = decrypt(s.apiKey)
  if (!key || !s.placeId) throw new Error('Avis Google non configurés (clé API et établissement).')
  const lang = s.language || 'fr'
  const res = await fetch(`${API}/places/${encodeURIComponent(s.placeId)}?languageCode=${lang}`, {
    headers: {
      'X-Goog-Api-Key': key,
      'X-Goog-FieldMask': 'displayName,rating,userRatingCount,googleMapsUri,reviews',
    },
  })
  if (!res.ok) throw await apiError(res)
  const p = (await res.json()) as {
    displayName?: { text?: string }
    rating?: number
    userRatingCount?: number
    googleMapsUri?: string
    reviews?: {
      rating?: number
      text?: { text?: string }
      originalText?: { text?: string }
      relativePublishTimeDescription?: string
      publishTime?: string
      authorAttribution?: { displayName?: string; uri?: string }
    }[]
  }
  return {
    placeName: p.displayName?.text ?? '',
    rating: p.rating,
    count: p.userRatingCount,
    mapsUrl: p.googleMapsUri,
    reviews: (p.reviews ?? []).map((r) => ({
      author: r.authorAttribution?.displayName ?? 'Client Google',
      authorUrl: r.authorAttribution?.uri,
      rating: r.rating ?? 0,
      text: r.text?.text ?? r.originalText?.text ?? '',
      when: r.relativePublishTimeDescription ?? '',
      publishTime: r.publishTime,
    })),
    fetchedAt: new Date().toISOString(),
  }
}

/**
 * Avis à afficher : ceux gardés en mémoire s'ils ont moins de 24 h, sinon une nouvelle demande à Google.
 * Renvoie null si rien n'est configuré ; en cas d'erreur Google, garde les derniers avis connus (moins de 24 h).
 */
export async function getGoogleReviews(payload: Payload, opts: { force?: boolean } = {}): Promise<GoogleReviewsData | null> {
  const s = await loadSettings(payload)
  if (!s.placeId || !s.apiKey) return null
  const cached = s.cache?.data as GoogleReviewsData | undefined
  const age = s.cache?.fetchedAt ? Date.now() - Date.parse(s.cache.fetchedAt) : Infinity
  if (!opts.force && cached && age < CACHE_MS) return cached
  try {
    const data = await fetchFromGoogle(s)
    await payload.updateGlobal({
      slug: 'google-reviews',
      data: { placeName: data.placeName, cache: { fetchedAt: data.fetchedAt, data } } as never,
      overrideAccess: true,
    })
    return data
  } catch (e) {
    if (opts.force) throw e
    payload.logger.warn(`Avis Google : ${(e as Error).message}`)
    return cached && age < CACHE_MS ? cached : null
  }
}
