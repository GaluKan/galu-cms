import type { Field, FieldAccess, GroupField, TextField } from 'payload'

/**
 * Onglet « Style » façon Elementor.
 * Seuls les administrateurs peuvent le modifier : un éditeur (le client)
 * change les textes et les images, jamais le design.
 */
export const adminOnly: FieldAccess = ({ req }) => req.user?.role === 'admin'

export const THEME_COLOR_WORDS = ['primary', 'secondary', 'text', 'background', 'surface', 'white', 'black'] as const

/** Couleur : un code hexadécimal (#e30613) ou une couleur du thème (primary, secondary…). */
export const colorField = (name: string, fr: string, en: string): TextField => ({
  name,
  label: { fr, en },
  type: 'text',
  admin: {
    description: {
      fr: 'Code couleur (#e30613) ou couleur du thème : primary, secondary, text, background, surface, white, black.',
      en: 'Hex code (#e30613) or theme colour: primary, secondary, text, background, surface, white, black.',
    },
  },
  validate: (value: unknown) => {
    if (value === undefined || value === null || value === '') return true
    if (typeof value !== 'string') return 'Couleur invalide.'
    const v = value.trim().toLowerCase()
    if ((THEME_COLOR_WORDS as readonly string[]).includes(v)) return true
    return /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/.test(v)
      ? true
      : 'Utilise un code comme #e30613 ou une couleur du thème (primary, secondary…).'
  },
})

export const alignField: Field = {
  name: 'align',
  label: { fr: 'Alignement', en: 'Alignment' },
  type: 'select',
  options: [
    { label: { fr: 'Gauche', en: 'Left' }, value: 'left' },
    { label: { fr: 'Centre', en: 'Center' }, value: 'center' },
    { label: { fr: 'Droite', en: 'Right' }, value: 'right' },
  ],
}

export const marginBottomField: Field = {
  name: 'marginBottom',
  label: { fr: 'Espace en dessous (px)', en: 'Space below (px)' },
  type: 'number',
  min: 0,
  max: 400,
}

/** Groupe « style » verrouillé pour les éditeurs. */
export const styleGroup = (fields: Field[]): GroupField => ({
  name: 'style',
  label: 'Style',
  type: 'group',
  access: { create: adminOnly, update: adminOnly },
  admin: {
    description: {
      fr: 'Réservé aux administrateurs.',
      en: 'Admins only.',
    },
  },
  fields,
})

/** Onglets Contenu / Style d'un widget, comme dans Elementor. */
export const contentAndStyleTabs = (content: Field[], style: Field[]): Field => ({
  type: 'tabs',
  tabs: [
    { label: { fr: 'Contenu', en: 'Content' }, fields: content },
    { label: 'Style', fields: [styleGroup([...style, marginBottomField])] },
  ],
})
