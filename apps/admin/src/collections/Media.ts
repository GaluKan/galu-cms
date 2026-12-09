import path from 'node:path'
import type { CollectionConfig } from 'payload'

/** Dossier des fichiers envoyés (MEDIA_DIR, sinon ./media dans le dossier de lancement). */
export const MEDIA_DIR = path.resolve(process.cwd(), process.env.MEDIA_DIR || 'media')

export const Media: CollectionConfig = {
  slug: 'media',
  labels: {
    singular: { fr: 'Média', en: 'Media' },
    plural: { fr: 'Médias', en: 'Media' },
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'alt',
      label: { fr: 'Texte alternatif', en: 'Alt text' },
      type: 'text',
      required: true,
      admin: {
        description: {
          fr: 'Décris l’image en une phrase (lu par les lecteurs d’écran et par Google).',
          en: 'Describe the image in one sentence (used by screen readers and search engines).',
        },
      },
    },
  ],
  upload: {
    staticDir: MEDIA_DIR,
    focalPoint: true,
    formatOptions: { format: 'webp', options: { quality: 82 } },
    imageSizes: [
      { name: 'thumbnail', width: 400, formatOptions: { format: 'webp', options: { quality: 80 } } },
      { name: 'medium', width: 960, formatOptions: { format: 'webp', options: { quality: 80 } } },
      { name: 'large', width: 1920, withoutEnlargement: true, formatOptions: { format: 'webp', options: { quality: 82 } } },
    ],
  },
}
