import type { CollectionConfig } from 'payload'

/**
 * Pages du site.
 * Les blocs de mise en page (héro, services, tarifs, contact…) seront ajoutés
 * à l'étape « éditeur de blocs », une fois la liste validée.
 */
export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: {
    singular: { fr: 'Page', en: 'Page' },
    plural: { fr: 'Pages', en: 'Pages' },
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', '_status', 'updatedAt'],
  },
  access: {
    // Le site public ne lit que les pages publiées.
    read: ({ req }) => (req.user ? true : { _status: { equals: 'published' } }),
  },
  versions: {
    drafts: {
      schedulePublish: true,
    },
    maxPerDoc: 50,
  },
  fields: [
    {
      name: 'title',
      label: { fr: 'Titre', en: 'Title' },
      type: 'text',
      required: true,
    },
    {
      name: 'slug',
      label: { fr: 'Adresse (slug)', en: 'Slug' },
      type: 'text',
      required: true,
      unique: true,
      index: true,
      admin: {
        position: 'sidebar',
        description: {
          fr: 'Partie de l’adresse après le nom de domaine, par ex. « contact ». « accueil » = page d’accueil.',
          en: 'Part of the URL after the domain, e.g. "contact". "accueil" = home page.',
        },
      },
      validate: (value: unknown) =>
        typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)
          ? true
          : 'Lettres minuscules, chiffres et tirets uniquement.',
    },
    {
      type: 'tabs',
      tabs: [
        {
          label: { fr: 'Contenu', en: 'Content' },
          fields: [
            {
              name: 'content',
              label: { fr: 'Contenu', en: 'Content' },
              type: 'richText',
            },
          ],
        },
        {
          label: 'SEO',
          name: 'seo',
          fields: [
            {
              name: 'metaTitle',
              label: { fr: 'Titre pour Google', en: 'Meta title' },
              type: 'text',
              maxLength: 60,
            },
            {
              name: 'metaDescription',
              label: { fr: 'Description pour Google', en: 'Meta description' },
              type: 'textarea',
              maxLength: 160,
            },
            {
              name: 'ogImage',
              label: { fr: 'Image de partage', en: 'Share image' },
              type: 'upload',
              relationTo: 'media',
            },
          ],
        },
      ],
    },
  ],
}
