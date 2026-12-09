import type { Endpoint, Payload, PayloadRequest } from 'payload'
import sharp from 'sharp'

import { depannageKit } from './depannage'
import type { Kit } from './types'

/** Tous les kits disponibles. Pour en ajouter un : un dossier dans src/kits/ + une ligne ici. */
export const KITS: Kit[] = [depannageKit]

/** Remplace chaque { $img: 'cle' } par l'ID du média correspondant. */
const resolveImages = (value: unknown, ids: Record<string, number | string>): unknown => {
  if (Array.isArray(value)) return value.map((v) => resolveImages(v, ids))
  if (value && typeof value === 'object') {
    const o = value as Record<string, unknown>
    if (typeof o.$img === 'string') return ids[o.$img] ?? null
    return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, resolveImages(v, ids)]))
  }
  return value
}

export type ImportResult = { pages: string[]; replaced: string[]; images: number }

export async function importKit(payload: Payload, kit: Kit, opts: { replace?: boolean; req?: PayloadRequest } = {}): Promise<ImportResult> {
  // 1. Pages déjà présentes : on ne remplace rien sans accord explicite.
  const existing = await payload.find({
    collection: 'pages',
    where: { slug: { in: kit.pages.map((p) => p.slug) } },
    pagination: false,
    depth: 0,
    draft: true,
    overrideAccess: true,
  })
  const existingBySlug = new Map(existing.docs.map((d) => [d.slug, d.id]))
  if (existingBySlug.size > 0 && !opts.replace) {
    const list = [...existingBySlug.keys()].join(', ')
    const err = new Error(`Ces pages existent déjà : ${list}. Coche « Remplacer les pages existantes » pour les écraser.`)
    ;(err as Error & { status?: number }).status = 409
    throw err
  }

  // 2. Images : générées depuis les illustrations SVG du kit.
  const ids: Record<string, number | string> = {}
  const createdPages: (number | string)[] = []
  const replaced: string[] = []
  try {
    for (const im of kit.images) {
      const data = await sharp(Buffer.from(im.svg)).resize(im.width, im.height).png().toBuffer()
      const doc = await payload.create({
        collection: 'media',
        data: { alt: im.alt },
        file: { data, mimetype: 'image/png', name: `kit-${kit.id}-${im.key}.png`, size: data.length },
        overrideAccess: true,
      })
      ids[im.key] = doc.id
    }

    // 3. Pages (publiées directement : le site est prêt à être publié puis personnalisé)
    for (const page of kit.pages) {
      const data = {
        title: page.title,
        slug: page.slug,
        seo: page.seo ?? {},
        layout: resolveImages(page.layout, ids),
        _status: 'published',
      } as never
      const id = existingBySlug.get(page.slug)
      if (id !== undefined) {
        await payload.update({ collection: 'pages', id, data, overrideAccess: true })
        replaced.push(page.slug)
      } else {
        const doc = await payload.create({ collection: 'pages', data, overrideAccess: true })
        createdPages.push(doc.id)
      }
    }
  } catch (e) {
    // Échec : on retire ce qui vient d'être créé pour ne rien laisser à moitié.
    for (const id of createdPages) await payload.delete({ collection: 'pages', id, overrideAccess: true }).catch(() => undefined)
    for (const id of Object.values(ids)) await payload.delete({ collection: 'media', id, overrideAccess: true }).catch(() => undefined)
    throw e
  }

  // 4. Réglages globaux, en dernier (seulement si tout le reste a réussi)
  await payload.updateGlobal({ slug: 'theme', data: kit.theme as never, overrideAccess: true })
  await payload.updateGlobal({ slug: 'site-settings', data: resolveImages(kit.settings, ids) as never, overrideAccess: true })
  await payload.updateGlobal({ slug: 'header', data: resolveImages(kit.header, ids) as never, overrideAccess: true })
  await payload.updateGlobal({ slug: 'footer', data: resolveImages(kit.footer, ids) as never, overrideAccess: true })

  return { pages: kit.pages.map((p) => p.slug), replaced, images: kit.images.length }
}

const isAdmin = (req: PayloadRequest) => req.user?.collection === 'users' && req.user?.role === 'admin'

export const kitEndpoints: Endpoint[] = [
  {
    path: '/kits',
    method: 'get',
    handler: async (req) => {
      if (!isAdmin(req)) return Response.json({ error: 'Réservé aux administrateurs.' }, { status: 403 })
      return Response.json({
        kits: KITS.map((k) => ({ id: k.id, name: k.name, description: k.description, pages: k.pages.map((p) => p.title) })),
      })
    },
  },
  {
    path: '/kits/:id/import',
    method: 'post',
    handler: async (req) => {
      if (!isAdmin(req)) return Response.json({ error: 'Réservé aux administrateurs.' }, { status: 403 })
      const kit = KITS.find((k) => k.id === req.routeParams?.id)
      if (!kit) return Response.json({ error: 'Kit introuvable.' }, { status: 404 })
      let replace = false
      try {
        const body = req.json ? await req.json() : {}
        replace = Boolean((body as { replace?: unknown })?.replace)
      } catch {
        /* pas de corps */
      }
      try {
        const result = await importKit(req.payload, kit, { replace, req })
        req.payload.logger.info(`Kit « ${kit.name} » importé (${result.pages.length} pages).`)
        return Response.json({
          ok: true,
          message: `Kit « ${kit.name} » importé : ${result.pages.length} pages, ${result.images} images.${result.replaced.length ? ` Pages remplacées : ${result.replaced.join(', ')}.` : ''}`,
          ...result,
        })
      } catch (e) {
        const err = e as Error & { status?: number }
        req.payload.logger.error(`Import du kit « ${kit.name} » échoué : ${err.message}`)
        return Response.json({ ok: false, error: err.message }, { status: err.status ?? 500 })
      }
    },
  },
]
