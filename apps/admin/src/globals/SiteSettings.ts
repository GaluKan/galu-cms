import type { GlobalConfig } from 'payload'

/** Réglages communs à tout le site : identité, coordonnées, réseaux. */
export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: { fr: 'Réglages du site', en: 'Site settings' },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: 'siteName',
      label: { fr: 'Nom du site', en: 'Site name' },
      type: 'text',
      required: true,
      defaultValue: 'Mon site',
    },
    {
      name: 'logo',
      label: 'Logo',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'contact',
      label: { fr: 'Coordonnées', en: 'Contact details' },
      type: 'group',
      fields: [
        { name: 'phone', label: { fr: 'Téléphone', en: 'Phone' }, type: 'text' },
        { name: 'email', label: 'E-mail', type: 'email' },
        { name: 'address', label: { fr: 'Adresse', en: 'Address' }, type: 'textarea' },
        {
          name: 'serviceArea',
          label: { fr: "Zone d'intervention", en: 'Service area' },
          type: 'text',
        },
      ],
    },
    {
      name: 'socials',
      label: { fr: 'Réseaux sociaux', en: 'Social links' },
      type: 'array',
      fields: [
        { name: 'label', label: { fr: 'Nom', en: 'Name' }, type: 'text', required: true },
        { name: 'url', label: 'URL', type: 'text', required: true },
      ],
    },
  ],
}
