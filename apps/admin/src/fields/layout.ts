import type { ArrayField } from 'payload'

import { widgets } from '../blocks/widgets'
import { colorField, styleGroup } from './style'

/**
 * Structure façon Elementor : Sections > Colonnes (1 à 4) > Widgets.
 */
export const layoutField: ArrayField = {
  name: 'layout',
  label: { fr: 'Sections', en: 'Sections' },
  labels: { singular: 'Section', plural: 'Sections' },
  type: 'array',
  dbName: 'sec',
  admin: {
    initCollapsed: true,
    components: {
      RowLabel: '@/components/SectionRowLabel#SectionRowLabel',
    },
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: { fr: 'Contenu', en: 'Content' },
          fields: [
            {
              name: 'name',
              label: { fr: 'Nom de la section (pour toi)', en: 'Section name (internal)' },
              type: 'text',
              admin: { description: { fr: 'Ex. : Héro, Nos services… (non affiché sur le site)', en: 'Not shown on the site' } },
            },
            {
              name: 'columns',
              label: { fr: 'Colonnes', en: 'Columns' },
              labels: { singular: { fr: 'Colonne', en: 'Column' }, plural: { fr: 'Colonnes', en: 'Columns' } },
              type: 'array',
              dbName: 'col',
              minRows: 1,
              maxRows: 8,
              defaultValue: [{}],
              admin: {
                initCollapsed: false,
                description: {
                  fr: 'Jusqu’à 4 colonnes côte à côte. Une colonne réglée sur 100 % prend toute la ligne (titre au-dessus, bouton en dessous…).',
                  en: 'Up to 4 columns side by side. A 100% column takes the whole row.',
                },
              },
              fields: [
                {
                  name: 'widgets',
                  label: 'Widgets',
                  labels: { singular: 'Widget', plural: 'Widgets' },
                  type: 'blocks',
                  blocks: widgets,
                },
                styleGroup([
                  {
                    name: 'width',
                    label: { fr: 'Largeur', en: 'Width' },
                    type: 'select',
                    options: [
                      { label: { fr: 'Automatique', en: 'Auto' }, value: 'auto' },
                      { label: '25 %', value: '25' },
                      { label: '33 %', value: '33' },
                      { label: '50 %', value: '50' },
                      { label: '66 %', value: '66' },
                      { label: '75 %', value: '75' },
                      { label: '100 %', value: '100' },
                    ],
                  },
                  colorField('background', 'Fond', 'Background'),
                  { name: 'padding', label: { fr: 'Marge intérieure (px)', en: 'Padding (px)' }, type: 'number', min: 0, max: 200 },
                ]),
              ],
            },
          ],
        },
        {
          label: 'Style',
          fields: [
            styleGroup([
              colorField('background', 'Couleur de fond', 'Background colour'),
              { name: 'backgroundImage', label: { fr: 'Image de fond', en: 'Background image' }, type: 'upload', relationTo: 'media' },
              {
                name: 'overlay',
                label: { fr: "Assombrir l'image (%)", en: 'Image overlay (%)' },
                type: 'number',
                min: 0,
                max: 90,
              },
              colorField('textColor', 'Couleur du texte', 'Text colour'),
              {
                type: 'row',
                fields: [
                  { name: 'paddingTop', label: { fr: 'Espace en haut (px)', en: 'Padding top (px)' }, type: 'number', min: 0, max: 400 },
                  { name: 'paddingBottom', label: { fr: 'Espace en bas (px)', en: 'Padding bottom (px)' }, type: 'number', min: 0, max: 400 },
                ],
              },
              {
                name: 'width',
                label: { fr: 'Largeur du contenu', en: 'Content width' },
                type: 'select',
                options: [
                  { label: { fr: 'Normale', en: 'Boxed' }, value: 'boxed' },
                  { label: { fr: 'Étroite', en: 'Narrow' }, value: 'narrow' },
                  { label: { fr: 'Pleine largeur', en: 'Full width' }, value: 'full' },
                ],
              },
              { name: 'gap', label: { fr: 'Espace entre colonnes (px)', en: 'Column gap (px)' }, type: 'number', min: 0, max: 120 },
              {
                name: 'verticalAlign',
                label: { fr: 'Alignement vertical', en: 'Vertical alignment' },
                type: 'select',
                options: [
                  { label: { fr: 'Haut', en: 'Top' }, value: 'start' },
                  { label: { fr: 'Milieu', en: 'Middle' }, value: 'center' },
                  { label: { fr: 'Bas', en: 'Bottom' }, value: 'end' },
                ],
              },
              {
                name: 'anchor',
                label: { fr: 'Ancre (ID HTML)', en: 'Anchor (HTML id)' },
                type: 'text',
                admin: { description: { fr: 'Ex. : tarifs → lien #tarifs', en: 'E.g. pricing → #pricing' } },
                validate: (v: unknown) =>
                  !v || (typeof v === 'string' && /^[a-z][a-z0-9-]*$/.test(v)) ? true : 'Minuscules, chiffres et tirets.',
              },
            ]),
          ],
        },
      ],
    },
  ],
}
