import type { GlobalConfig } from 'payload'


const hex = (value: unknown) =>
  !value || (typeof value === 'string' && /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value)) ? true : 'Code couleur comme #e30613.'

const fontOptions = [
  { label: { fr: 'Système (rapide)', en: 'System (fast)' }, value: 'system' },
  { label: 'Sans serif arrondie', value: 'rounded' },
  { label: 'Serif (élégante)', value: 'serif' },
  { label: 'Monospace', value: 'mono' },
]

/** Couleurs et polices globales du site (Kit global, comme dans Elementor). */
export const Theme: GlobalConfig = {
  slug: 'theme',
  label: { fr: 'Thème', en: 'Theme' },
  access: { read: () => true, update: ({ req }) => req.user?.role === 'admin' },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'primary', label: { fr: 'Principale', en: 'Primary' }, type: 'text', defaultValue: '#2563eb', validate: hex },
        { name: 'secondary', label: { fr: 'Secondaire', en: 'Secondary' }, type: 'text', defaultValue: '#0f172a', validate: hex },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'text', label: { fr: 'Texte', en: 'Text' }, type: 'text', defaultValue: '#1f2937', validate: hex },
        { name: 'background', label: { fr: 'Fond', en: 'Background' }, type: 'text', defaultValue: '#ffffff', validate: hex },
        { name: 'surface', label: { fr: 'Fond secondaire', en: 'Surface' }, type: 'text', defaultValue: '#f3f4f6', validate: hex },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'headingFont', label: { fr: 'Police des titres', en: 'Heading font' }, type: 'select', defaultValue: 'system', options: fontOptions },
        { name: 'bodyFont', label: { fr: 'Police du texte', en: 'Body font' }, type: 'select', defaultValue: 'system', options: fontOptions },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'radius', label: { fr: 'Arrondi des boutons et cartes (px)', en: 'Radius (px)' }, type: 'number', defaultValue: 10, min: 0, max: 40 },
        { name: 'containerWidth', label: { fr: 'Largeur du contenu (px)', en: 'Container width (px)' }, type: 'number', defaultValue: 1140, min: 720, max: 1600 },
      ],
    },
  ],
}
