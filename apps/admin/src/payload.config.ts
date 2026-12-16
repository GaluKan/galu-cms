import { postgresAdapter } from '@payloadcms/db-postgres'
import { sqliteAdapter } from '@payloadcms/db-sqlite'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { en } from '@payloadcms/translations/languages/en'
import { fr } from '@payloadcms/translations/languages/fr'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Media } from './collections/Media'
import { migrations as sqliteMigrations } from './migrations/sqlite'
import { Pages } from './collections/Pages'
import { Users } from './collections/Users'
import { kitEndpoints } from './kits/import'
import { publishEndpoints } from './publish/endpoints'
import { SiteSettings } from './globals/SiteSettings'
import { Footer } from './globals/Footer'
import { GoogleReviews, googleReviewsEndpoints } from './globals/GoogleReviews'
import { Header } from './globals/Header'
import { Publication } from './globals/Publication'
import { Theme } from './globals/Theme'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

// Base de données : SQLite par défaut (un simple fichier, rien à installer).
// Si DATABASE_URL commence par postgres:// ou postgresql://, on bascule sur PostgreSQL.
const databaseUrl = process.env.DATABASE_URL || 'file:./galu.db'
const usePostgres = /^postgres(ql)?:\/\//.test(databaseUrl)

// Les migrations SQLite sont appliquées automatiquement au démarrage en production.
const db = usePostgres
  ? postgresAdapter({
      pool: { connectionString: databaseUrl },
      migrationDir: path.resolve(dirname, 'migrations/postgres'),
    })
  : sqliteAdapter({
      client: { url: databaseUrl },
      migrationDir: path.resolve(dirname, 'migrations/sqlite'),
      prodMigrations: sqliteMigrations,
    })

if (!process.env.PAYLOAD_SECRET && process.env.NODE_ENV === 'production') {
  throw new Error('PAYLOAD_SECRET est obligatoire en production (voir .env.example).')
}

export default buildConfig({
  admin: {
    user: Users.slug,
    // Avatar intégré : pas d'appel à Gravatar (respect de la vie privée)
    avatar: 'default',
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: ' · Galu CMS',
    },
    components: {
      // Bouton « Publier le site » en haut de toutes les pages
      actions: ['@/components/PublishButton#PublishButton'],
      // Kits de démarrage sur le tableau de bord
      beforeDashboard: ['@/components/KitsPanel#KitsPanel'],
      // Préférences de chaque utilisateur (couleur, mode, langue, taille du texte)
      providers: ['@/components/AdminPreferences#AdminPreferences'],
      // Logo et icône : ceux du site
      graphics: {
        Logo: '@/components/AdminBrand#AdminLogo',
        Icon: '@/components/AdminBrand#AdminIcon',
      },
    },
    // Panneau à gauche, aperçu en direct à droite (comme Elementor).
    livePreview: {
      collections: ['pages'],
      // Comme Elementor : la page s'affiche tout de suite à côté du formulaire
      openByDefault: true,
      url: ({ data, req }) => {
        // L'aperçu est servi par la même application : on reprend l'adresse utilisée dans le navigateur.
        const host = req.headers.get('x-forwarded-host') || req.headers.get('host') || 'localhost:3000'
        const proto = req.headers.get('x-forwarded-proto') || 'http'
        return `${proto}://${host}/apercu/${data?.slug || 'accueil'}`
      },
      breakpoints: [
        { label: 'Mobile', name: 'mobile', width: 390, height: 844 },
        { label: 'Tablette', name: 'tablet', width: 820, height: 1180 },
        { label: 'Ordinateur', name: 'desktop', width: 1440, height: 900 },
      ],
    },
  },
  i18n: {
    supportedLanguages: { fr, en },
    fallbackLanguage: 'fr',
  },
  collections: [Pages, Media, Users],
  globals: [Header, Footer, SiteSettings, Theme, GoogleReviews, Publication],
  endpoints: [...publishEndpoints, ...kitEndpoints, ...googleReviewsEndpoints],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || 'galu-dev-secret-a-changer',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db,
  sharp,
  plugins: [],
})
