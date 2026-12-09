import react from '@astrojs/react'
import { defineConfig } from 'astro/config'

// SITE_URL : adresse finale du site (pour le sitemap et les liens de partage)
// SITE_BASE : sous-dossier éventuel (ex. /mon-site sur GitHub Pages)
export default defineConfig({
  site: process.env.SITE_URL || 'https://example.com',
  base: process.env.SITE_BASE || '/',
  output: 'static',
  trailingSlash: 'ignore',
  integrations: [react()],
  build: {
    // CSS directement dans la page : pas de requête bloquante en plus.
    inlineStylesheets: 'always',
  },
})
