import type { Endpoint, GlobalConfig, PayloadRequest } from 'payload'

import { getGoogleReviews, searchPlaces } from '../google/reviews'
import { secretField } from '../publish/secret'

const isAdmin = ({ req }: { req: { user?: { role?: string | null } | null } }) => req.user?.role === 'admin'

/** Réglages des avis Google (administrateurs). */
export const GoogleReviews: GlobalConfig = {
  slug: 'google-reviews',
  label: { fr: 'Avis Google', en: 'Google reviews' },
  access: { read: isAdmin, update: isAdmin },
  admin: {
    description: {
      fr: 'Affiche tes vrais avis Google avec le widget « Avis Google ». Il faut une clé API Google (gratuite pour un petit site) : voir l’aide ci-dessous.',
      en: 'Show your real Google reviews with the "Google reviews" widget.',
    },
  },
  fields: [
    secretField(
      'apiKey',
      'Clé API Google',
      'Google API key',
      'console.cloud.google.com → nouveau projet → activer « Places API (New) » → Identifiants → Créer une clé API (limite-la à « Places API (New) »).',
    ),
    {
      name: 'language',
      label: { fr: 'Langue des avis', en: 'Review language' },
      type: 'select',
      defaultValue: 'fr',
      options: [
        { label: 'Français', value: 'fr' },
        { label: 'English', value: 'en' },
      ],
    },
    {
      type: 'ui',
      name: 'finder',
      admin: { components: { Field: '@/components/GooglePlaceFinder#GooglePlaceFinder' } },
    },
    {
      type: 'row',
      fields: [
        { name: 'placeName', label: { fr: 'Établissement choisi', en: 'Selected place' }, type: 'text', admin: { readOnly: true } },
        {
          name: 'placeId',
          label: 'Place ID',
          type: 'text',
          admin: { description: { fr: 'Rempli automatiquement par la recherche ci-dessus.', en: 'Filled in by the search above.' } },
        },
      ],
    },
    {
      name: 'cache',
      type: 'group',
      admin: { hidden: true },
      fields: [
        { name: 'fetchedAt', type: 'date' },
        { name: 'data', type: 'json' },
      ],
    },
  ],
}

const adminOnly = (req: PayloadRequest) => req.user?.collection === 'users' && req.user?.role === 'admin'

export const googleReviewsEndpoints: Endpoint[] = [
  {
    path: '/google-reviews/search',
    method: 'get',
    handler: async (req) => {
      if (!adminOnly(req)) return Response.json({ error: 'Réservé aux administrateurs.' }, { status: 403 })
      const q = String(req.searchParams.get('q') ?? '').trim()
      if (q.length < 3) return Response.json({ error: 'Tape au moins 3 caractères.' }, { status: 400 })
      try {
        return Response.json({ places: await searchPlaces(req.payload, q) })
      } catch (e) {
        return Response.json({ error: (e as Error).message }, { status: 502 })
      }
    },
  },
  {
    path: '/google-reviews/refresh',
    method: 'post',
    handler: async (req) => {
      if (!adminOnly(req)) return Response.json({ error: 'Réservé aux administrateurs.' }, { status: 403 })
      try {
        const data = await getGoogleReviews(req.payload, { force: true })
        if (!data) return Response.json({ error: 'Renseigne la clé API et choisis ton établissement, puis enregistre.' }, { status: 400 })
        return Response.json({
          ok: true,
          message: `${data.placeName} : ${data.rating ?? '–'} ★ (${data.count ?? 0} avis), ${data.reviews.length} avis récupérés.`,
        })
      } catch (e) {
        return Response.json({ error: (e as Error).message }, { status: 502 })
      }
    },
  },
]
