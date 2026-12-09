import type { Field, GlobalConfig } from 'payload'

import { colorField, styleGroup } from '../fields/style'

const linkFields: Field[] = [
  { name: 'label', label: { fr: 'Texte', en: 'Label' }, type: 'text', required: true },
  {
    name: 'link',
    label: { fr: 'Lien', en: 'Link' },
    type: 'text',
    required: true,
    admin: { description: { fr: 'Page (/contact), ancre (#tarifs) ou adresse (https://…).', en: 'Path, anchor or URL.' } },
  },
]

/** En-tête du site : modèle prêt + réglages (menu, bouton, bandeau). */
export const Header: GlobalConfig = {
  slug: 'header',
  label: { fr: 'En-tête', en: 'Header' },
  access: { read: () => true, update: ({ req }) => Boolean(req.user) },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: { fr: 'Contenu', en: 'Content' },
          fields: [
            {
              name: 'menu',
              label: 'Menu',
              labels: { singular: { fr: 'Lien', en: 'Link' }, plural: { fr: 'Liens', en: 'Links' } },
              type: 'array',
              dbName: 'hdr_menu',
              maxRows: 8,
              fields: [
                { type: 'row', fields: linkFields },
                {
                  name: 'children',
                  label: { fr: 'Sous-menu', en: 'Submenu' },
                  labels: { singular: { fr: 'Lien', en: 'Link' }, plural: { fr: 'Liens', en: 'Links' } },
                  type: 'array',
                  dbName: 'hdr_sub',
                  maxRows: 10,
                  admin: { initCollapsed: true },
                  fields: [{ type: 'row', fields: linkFields }],
                },
              ],
            },
            {
              name: 'cta',
              label: { fr: "Bouton d'action", en: 'Call to action' },
              type: 'group',
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'label', label: { fr: 'Texte', en: 'Label' }, type: 'text', admin: { description: 'Ex. : Devis gratuit' } },
                    { name: 'link', label: { fr: 'Lien', en: 'Link' }, type: 'text', admin: { description: 'Ex. : tel:0612345678 ou /contact' } },
                  ],
                },
              ],
            },
            {
              name: 'topBar',
              label: { fr: 'Bandeau info (au-dessus)', en: 'Top bar' },
              type: 'group',
              fields: [
                { name: 'enabled', label: { fr: 'Afficher le bandeau', en: 'Show top bar' }, type: 'checkbox' },
                { name: 'text', label: { fr: 'Message', en: 'Message' }, type: 'text', admin: { description: 'Ex. : Intervention sous 24 h · Lun–Sam' } },
                { name: 'showPhone', label: { fr: 'Afficher le téléphone', en: 'Show phone' }, type: 'checkbox', defaultValue: true },
                { name: 'showEmail', label: { fr: "Afficher l'e-mail", en: 'Show e-mail' }, type: 'checkbox' },
              ],
            },
          ],
        },
        {
          label: 'Style',
          fields: [
            styleGroup([
              {
                name: 'layout',
                label: { fr: 'Modèle', en: 'Layout' },
                type: 'select',
                options: [
                  { label: { fr: 'Logo à gauche, menu à droite', en: 'Logo left, menu right' }, value: 'classic' },
                  { label: { fr: 'Logo à gauche, menu au centre', en: 'Logo left, menu centre' }, value: 'center-menu' },
                  { label: { fr: 'Logo centré, menu en dessous', en: 'Centred logo, menu below' }, value: 'stacked' },
                ],
              },
              { name: 'sticky', label: { fr: 'Reste en haut au défilement', en: 'Sticky' }, type: 'checkbox' },
              { name: 'logoHeight', label: { fr: 'Hauteur du logo (px)', en: 'Logo height (px)' }, type: 'number', min: 20, max: 120 },
              colorField('background', 'Couleur de fond', 'Background'),
              colorField('textColor', 'Couleur du texte', 'Text colour'),
              colorField('topBarBackground', 'Fond du bandeau', 'Top bar background'),
              colorField('topBarText', 'Texte du bandeau', 'Top bar text'),
            ]),
          ],
        },
      ],
    },
  ],
}
