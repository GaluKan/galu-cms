import type { APIRoute } from 'astro'

import { content, pathFor } from '../content'

export const GET: APIRoute = ({ site }) => {
  const base = (import.meta.env.BASE_URL || '/').replace(/\/?$/, '/')
  const urls = content.pages
    .map((p) => {
      const loc = new URL(base + pathFor(p.slug), site).toString()
      const lastmod = p.updatedAt ? `<lastmod>${p.updatedAt.slice(0, 10)}</lastmod>` : ''
      return `  <url><loc>${loc}</loc>${lastmod}</url>`
    })
    .join('\n')
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml; charset=utf-8' } },
  )
}
