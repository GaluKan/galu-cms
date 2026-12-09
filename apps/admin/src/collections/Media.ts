import type { CollectionConfig } from 'payload'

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
    focalPoint: true,
    formatOptions: { format: 'webp', options: { quality: 82 } },
    imageSizes: [
      { name: 'thumbnail', width: 400 },
      { name: 'medium', width: 960 },
      { name: 'large', width: 1920 },
    ],
  },
}
