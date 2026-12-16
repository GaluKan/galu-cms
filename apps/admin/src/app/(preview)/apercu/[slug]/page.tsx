import { headers as getHeaders } from 'next/headers.js'
import { notFound, redirect } from 'next/navigation'
import { getPayload } from 'payload'

import config from '@/payload.config'
import { getGoogleReviews } from '@/google/reviews'

import { LivePage } from './LivePage'

export const dynamic = 'force-dynamic'

/**
 * Aperçu d'une page (brouillon compris), affiché à droite de l'éditeur.
 * Réservé aux utilisateurs connectés.
 */
export default async function PreviewPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const payload = await getPayload({ config: await config })
  const headers = await getHeaders()
  const { user } = await payload.auth({ headers })
  if (!user) redirect('/admin/login')

  const [pages, theme, settings, header, footer] = await Promise.all([
    payload.find({
      collection: 'pages',
      where: { slug: { equals: slug } },
      draft: true,
      depth: 2,
      limit: 1,
      user,
      overrideAccess: false,
    }),
    payload.findGlobal({ slug: 'theme', depth: 0 }),
    payload.findGlobal({ slug: 'site-settings', depth: 1 }),
    payload.findGlobal({ slug: 'header', depth: 0 }),
    payload.findGlobal({ slug: 'footer', depth: 0 }),
  ])

  const page = pages.docs[0]
  if (!page) notFound()
  const googleReviews = await getGoogleReviews(payload).catch(() => null)

  return (
    <LivePage initialData={page} theme={theme} settings={settings} header={header} footer={footer} googleReviews={googleReviews} />
  )
}
