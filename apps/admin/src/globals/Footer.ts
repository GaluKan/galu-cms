import type { Field, GlobalConfig } from 'payload'

import { colorField, styleGroup } from '../fields/style'

const linkFields: Field[] = [
  { name: 'label', label: { fr: 'Texte', en: 'Label' }, type: 'text', required: true },
  { name: 'link', label: { fr: 'Lien', en: 'Link' }, type: 'text', required: true },
]

/** Pied de page : texte, colonnes de liens, coordonnées, réseaux, mentions légales. */
export const Footer: GlobalConfig = {
  slug: 'footer',
  label: { fr: 'Pied de page', en: 'Footer' },
  access: { read: () => true, update: ({ req }) => Boolean(req.user) },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: { fr: 'Contenu', en: 'Content' },
          fields: [
            {
              name: 'about',
              label: { fr: 'Petit texte de présentation', en: 'Short about text' },
              type: 'textarea',
              maxLength: 400,
            },
            {
              name: 'columns',
              label: { fr: 'Colonnes de liens', en: 'Link columns' },
              labels: { singular: { fr: 'Colonne', en: 'Column' }, plural: { fr: 'Colonnes', en: 'Columns' } },
              type: 'array',
              dbName: 'ftr_cols',
              maxRows: 4,
              fields: [
                { name: 'title', label: { fr: 'Titre', en: 'Title' }, type: 'text', required: true },
                {
                  name: 'links',
                  label: { fr: 'Liens', en: 'Links' },
                  type: 'array',
                  dbName: 'ftr_links',
                  fields: [{ type: 'row', fields: linkFields }],
                },
              ],
            },
            {
              type: 'row',
              fields: [
                { name: 'showContact', label: { fr: 'Afficher les coordonnées', en: 'Show contact details' }, type: 'checkbox', defaultValue: true },
                { name: 'showSocials', label: { fr: 'Afficher les réseaux sociaux', en: 'Show social links' }, type: 'checkbox', defaultValue: true },
              ],
            },
            {
              name: 'legalLinks',
              label: { fr: 'Liens légaux', en: 'Legal links' },
              type: 'array',
              dbName: 'ftr_legal',
              admin: { description: { fr: 'Ex. : Mentions légales → /mentions-legales', en: 'E.g. Legal notice → /legal' } },
              fields: [{ type: 'row', fields: linkFields }],
            },
            {
              name: 'copyright',
              label: 'Copyright',
              type: 'text',
              admin: { description: { fr: 'Vide = « © année Nom du site ». {année} est remplacé par l’année en cours.', en: '{année} = current year.' } },
            },
          ],
        },
        {
          label: 'Style',
          fields: [
            styleGroup([
              colorField('background', 'Couleur de fond', 'Background'),
              colorField('textColor', 'Couleur du texte', 'Text colour'),
            ]),
          ],
        },
      ],
    },
  ],
}
