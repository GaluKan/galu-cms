import type { GroupField } from 'payload'

/** Palette proposée pour la couleur d'accent de l'administration (contraste vérifié sur fond clair). */
export const ACCENT_PALETTE = [
  { name: 'Rouge', value: '#e30613' },
  { name: 'Orange', value: '#ea580c' },
  { name: 'Vert', value: '#16a34a' },
  { name: 'Turquoise', value: '#0d9488' },
  { name: 'Bleu', value: '#2563eb' },
  { name: 'Indigo', value: '#4f46e5' },
  { name: 'Violet', value: '#9333ea' },
  { name: 'Rose', value: '#db2777' },
]

/** Préférences d'affichage de l'administration, propres à chaque utilisateur. */
export const adminUiField: GroupField = {
  name: 'ui',
  label: { fr: 'Personnalisation de l’administration', en: 'Admin personalisation' },
  type: 'group',
  admin: {
    // Visible une fois le compte créé (pas dans le formulaire de création)
    condition: (data) => Boolean(data?.id),
    description: {
      fr: 'Ces réglages ne concernent que toi : ils te suivent sur tous tes appareils. Ils ne changent rien au site public.',
      en: 'These settings only affect you, on every device. They do not change the public site.',
    },
  },
  fields: [
    {
      name: 'accentColor',
      label: { fr: "Couleur d'accent", en: 'Accent colour' },
      type: 'text',
      admin: { components: { Field: '@/components/AccentColorField#AccentColorField' } },
      validate: (v: unknown) =>
        !v || (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v)) ? true : 'Couleur au format #rrggbb.',
    },
    {
      type: 'row',
      fields: [
        {
          name: 'theme',
          label: { fr: 'Mode', en: 'Mode' },
          type: 'select',
          defaultValue: 'auto',
          options: [
            { label: { fr: 'Automatique (comme l’appareil)', en: 'Automatic' }, value: 'auto' },
            { label: { fr: 'Clair', en: 'Light' }, value: 'light' },
            { label: { fr: 'Sombre', en: 'Dark' }, value: 'dark' },
          ],
        },
        {
          name: 'language',
          label: { fr: 'Langue', en: 'Language' },
          type: 'select',
          defaultValue: 'fr',
          options: [
            { label: 'Français', value: 'fr' },
            { label: 'English', value: 'en' },
          ],
        },
        {
          name: 'textSize',
          label: { fr: 'Taille du texte', en: 'Text size' },
          type: 'select',
          defaultValue: 'normal',
          options: [
            { label: { fr: 'Normale', en: 'Normal' }, value: 'normal' },
            { label: { fr: 'Grande', en: 'Large' }, value: 'large' },
            { label: { fr: 'Très grande', en: 'Extra large' }, value: 'xlarge' },
          ],
        },
      ],
    },
  ],
}
