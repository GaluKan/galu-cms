import type { Block } from 'payload'

import { alignField, colorField, contentAndStyleTabs } from '../fields/style'

const linkField = (name = 'link') => ({
  name,
  label: { fr: 'Lien', en: 'Link' },
  type: 'text' as const,
  admin: { description: { fr: 'Adresse (https://…), page (/contact) ou ancre (#tarifs).', en: 'URL, page path or anchor.' } },
})

export const HeadingWidget: Block = {
  slug: 'heading',
  labels: { singular: { fr: 'Titre', en: 'Heading' }, plural: { fr: 'Titres', en: 'Headings' } },
  fields: [
    contentAndStyleTabs(
      [
        { name: 'text', label: { fr: 'Texte', en: 'Text' }, type: 'text', required: true },
        {
          name: 'tag',
          label: { fr: 'Niveau', en: 'Level' },
          type: 'select',
          defaultValue: 'h2',
          options: ['h1', 'h2', 'h3', 'h4'].map((v) => ({ label: v.toUpperCase(), value: v })),
        },
      ],
      [
        alignField,
        colorField('color', 'Couleur', 'Colour'),
        {
          name: 'size',
          label: { fr: 'Taille', en: 'Size' },
          type: 'select',
          options: [
            { label: 'S', value: 's' },
            { label: 'M', value: 'm' },
            { label: 'L', value: 'l' },
            { label: 'XL', value: 'xl' },
          ],
        },
      ],
    ),
  ],
}

export const TextWidget: Block = {
  slug: 'text',
  labels: { singular: { fr: 'Texte', en: 'Text' }, plural: { fr: 'Textes', en: 'Texts' } },
  fields: [
    contentAndStyleTabs(
      [{ name: 'content', label: { fr: 'Texte', en: 'Text' }, type: 'richText', required: true }],
      [alignField, colorField('color', 'Couleur', 'Colour')],
    ),
  ],
}

export const ImageWidget: Block = {
  slug: 'image',
  labels: { singular: { fr: 'Image', en: 'Image' }, plural: { fr: 'Images', en: 'Images' } },
  fields: [
    contentAndStyleTabs(
      [
        { name: 'image', label: 'Image', type: 'upload', relationTo: 'media', required: true },
        { name: 'caption', label: { fr: 'Légende', en: 'Caption' }, type: 'text' },
        linkField(),
      ],
      [
        alignField,
        { name: 'width', label: { fr: 'Largeur (%)', en: 'Width (%)' }, type: 'number', min: 10, max: 100 },
        { name: 'radius', label: { fr: 'Arrondi (px)', en: 'Radius (px)' }, type: 'number', min: 0, max: 100 },
      ],
    ),
  ],
}

export const ButtonWidget: Block = {
  slug: 'button',
  labels: { singular: { fr: 'Bouton', en: 'Button' }, plural: { fr: 'Boutons', en: 'Buttons' } },
  fields: [
    contentAndStyleTabs(
      [
        { name: 'label', label: { fr: 'Texte du bouton', en: 'Label' }, type: 'text', required: true },
        { ...linkField(), required: true },
        { name: 'newTab', label: { fr: 'Ouvrir dans un nouvel onglet', en: 'Open in new tab' }, type: 'checkbox' },
      ],
      [
        alignField,
        {
          name: 'variant',
          label: { fr: 'Apparence', en: 'Variant' },
          type: 'select',
          options: [
            { label: { fr: 'Plein', en: 'Solid' }, value: 'solid' },
            { label: { fr: 'Contour', en: 'Outline' }, value: 'outline' },
            { label: { fr: 'Lien simple', en: 'Link' }, value: 'link' },
          ],
        },
        colorField('color', 'Couleur', 'Colour'),
        {
          name: 'size',
          label: { fr: 'Taille', en: 'Size' },
          type: 'select',
          options: [
            { label: 'S', value: 's' },
            { label: 'M', value: 'm' },
            { label: 'L', value: 'l' },
          ],
        },
      ],
    ),
  ],
}

export const IconBoxWidget: Block = {
  slug: 'iconBox',
  dbName: 'icon_box',
  labels: { singular: { fr: 'Boîte icône (service)', en: 'Icon box' }, plural: { fr: 'Boîtes icône', en: 'Icon boxes' } },
  fields: [
    contentAndStyleTabs(
      [
        {
          name: 'icon',
          label: { fr: 'Icône (emoji)', en: 'Icon (emoji)' },
          type: 'text',
          admin: { description: { fr: 'Par ex. 💻 🛠️ 🔒 📶', en: 'E.g. 💻 🛠️ 🔒 📶' } },
        },
        { name: 'title', label: { fr: 'Titre', en: 'Title' }, type: 'text', required: true },
        { name: 'text', label: { fr: 'Description', en: 'Description' }, type: 'textarea' },
        linkField(),
      ],
      [
        alignField,
        colorField('iconColor', "Couleur de l'icône", 'Icon colour'),
        { name: 'card', label: { fr: 'Afficher comme une carte', en: 'Show as card' }, type: 'checkbox' },
      ],
    ),
  ],
}

export const PriceCardWidget: Block = {
  slug: 'priceCard',
  dbName: 'price_card',
  labels: { singular: { fr: 'Carte de prix', en: 'Price card' }, plural: { fr: 'Cartes de prix', en: 'Price cards' } },
  fields: [
    contentAndStyleTabs(
      [
        { name: 'title', label: { fr: 'Nom de la formule', en: 'Plan name' }, type: 'text', required: true },
        { name: 'price', label: { fr: 'Prix', en: 'Price' }, type: 'text', required: true, admin: { description: 'Ex. : 49 €' } },
        { name: 'period', label: { fr: 'Précision', en: 'Period' }, type: 'text', admin: { description: 'Ex. : / heure, TTC' } },
        {
          name: 'features',
          label: { fr: 'Inclus', en: 'Features' },
          type: 'array',
          dbName: 'pc_feat',
          fields: [{ name: 'text', label: { fr: 'Ligne', en: 'Line' }, type: 'text', required: true }],
        },
        { name: 'buttonLabel', label: { fr: 'Texte du bouton', en: 'Button label' }, type: 'text' },
        linkField('buttonLink'),
        { name: 'featured', label: { fr: 'Mettre en avant', en: 'Featured' }, type: 'checkbox' },
        { name: 'badge', label: { fr: 'Badge', en: 'Badge' }, type: 'text', admin: { description: 'Ex. : Le plus demandé' } },
      ],
      [colorField('accentColor', "Couleur d'accent", 'Accent colour')],
    ),
  ],
}

export const FaqWidget: Block = {
  slug: 'faq',
  labels: { singular: 'FAQ', plural: 'FAQ' },
  fields: [
    contentAndStyleTabs(
      [
        {
          name: 'items',
          label: { fr: 'Questions', en: 'Questions' },
          type: 'array',
          dbName: 'faq_items',
          minRows: 1,
          fields: [
            { name: 'question', label: 'Question', type: 'text', required: true },
            { name: 'answer', label: { fr: 'Réponse', en: 'Answer' }, type: 'textarea', required: true },
          ],
        },
      ],
      [{ name: 'openFirst', label: { fr: 'Première question ouverte', en: 'First open' }, type: 'checkbox' }],
    ),
  ],
}

export const TestimonialWidget: Block = {
  slug: 'testimonial',
  labels: { singular: { fr: 'Avis client', en: 'Testimonial' }, plural: { fr: 'Avis clients', en: 'Testimonials' } },
  fields: [
    contentAndStyleTabs(
      [
        { name: 'quote', label: { fr: 'Avis', en: 'Quote' }, type: 'textarea', required: true },
        { name: 'author', label: { fr: 'Nom', en: 'Name' }, type: 'text', required: true },
        { name: 'role', label: { fr: 'Précision', en: 'Detail' }, type: 'text', admin: { description: 'Ex. : Particulier, Manosque' } },
        { name: 'rating', label: { fr: 'Note (sur 5)', en: 'Rating (out of 5)' }, type: 'number', min: 1, max: 5 },
        { name: 'photo', label: 'Photo', type: 'upload', relationTo: 'media' },
      ],
      [alignField, { name: 'card', label: { fr: 'Afficher comme une carte', en: 'Show as card' }, type: 'checkbox' }],
    ),
  ],
}

export const GalleryWidget: Block = {
  slug: 'gallery',
  labels: { singular: { fr: 'Galerie', en: 'Gallery' }, plural: { fr: 'Galeries', en: 'Galleries' } },
  fields: [
    contentAndStyleTabs(
      [{ name: 'images', label: 'Images', type: 'upload', relationTo: 'media', hasMany: true, required: true }],
      [
        { name: 'columns', label: { fr: 'Colonnes', en: 'Columns' }, type: 'number', min: 1, max: 6 },
        { name: 'gap', label: { fr: 'Espacement (px)', en: 'Gap (px)' }, type: 'number', min: 0, max: 64 },
        { name: 'radius', label: { fr: 'Arrondi (px)', en: 'Radius (px)' }, type: 'number', min: 0, max: 64 },
      ],
    ),
  ],
}

export const ContactInfoWidget: Block = {
  slug: 'contactInfo',
  dbName: 'contact_info',
  labels: { singular: { fr: 'Coordonnées', en: 'Contact info' }, plural: { fr: 'Coordonnées', en: 'Contact info' } },
  fields: [
    contentAndStyleTabs(
      [
        {
          type: 'row',
          fields: [
            { name: 'showPhone', label: { fr: 'Téléphone', en: 'Phone' }, type: 'checkbox', defaultValue: true },
            { name: 'showEmail', label: 'E-mail', type: 'checkbox', defaultValue: true },
            { name: 'showAddress', label: { fr: 'Adresse', en: 'Address' }, type: 'checkbox', defaultValue: true },
            { name: 'showArea', label: { fr: "Zone d'intervention", en: 'Service area' }, type: 'checkbox', defaultValue: true },
          ],
        },
        {
          name: 'hours',
          label: { fr: 'Horaires', en: 'Opening hours' },
          type: 'textarea',
          admin: { description: { fr: 'Les coordonnées viennent des Réglages du site.', en: 'Details come from Site settings.' } },
        },
      ],
      [alignField, colorField('color', 'Couleur du texte', 'Text colour')],
    ),
  ],
}

export const MapWidget: Block = {
  slug: 'map',
  labels: { singular: { fr: 'Carte', en: 'Map' }, plural: { fr: 'Cartes', en: 'Maps' } },
  fields: [
    contentAndStyleTabs(
      [
        { name: 'label', label: { fr: 'Nom du lieu ou de la zone', en: 'Place name' }, type: 'text' },
        {
          type: 'row',
          fields: [
            { name: 'latitude', label: 'Latitude', type: 'number', required: true, min: -90, max: 90 },
            { name: 'longitude', label: 'Longitude', type: 'number', required: true, min: -180, max: 180 },
            { name: 'zoom', label: 'Zoom', type: 'number', min: 3, max: 18, defaultValue: 11 },
          ],
        },
      ],
      [
        { name: 'height', label: { fr: 'Hauteur (px)', en: 'Height (px)' }, type: 'number', min: 150, max: 900 },
        { name: 'radius', label: { fr: 'Arrondi (px)', en: 'Radius (px)' }, type: 'number', min: 0, max: 64 },
      ],
    ),
  ],
}

export const GoogleReviewsWidget: Block = {
  slug: 'googleReviews',
  dbName: 'g_reviews',
  labels: { singular: { fr: 'Avis Google', en: 'Google reviews' }, plural: { fr: 'Avis Google', en: 'Google reviews' } },
  admin: {
    // Les avis eux-mêmes se règlent dans Globals → Avis Google
  },
  fields: [
    contentAndStyleTabs(
      [
        {
          name: 'info',
          type: 'ui',
          admin: { components: { Field: '@/components/GoogleReviewsHint#GoogleReviewsHint' } },
        },
        {
          type: 'row',
          fields: [
            { name: 'max', label: { fr: 'Nombre d’avis', en: 'Number of reviews' }, type: 'number', min: 1, max: 5, defaultValue: 3 },
            {
              name: 'minRating',
              label: { fr: 'Note minimale', en: 'Minimum rating' },
              type: 'select',
              defaultValue: '1',
              options: [
                { label: { fr: 'Tous les avis', en: 'All reviews' }, value: '1' },
                { label: '4 ★ et plus', value: '4' },
                { label: '5 ★', value: '5' },
              ],
            },
          ],
        },
        { name: 'showSummary', label: { fr: 'Afficher la note moyenne et le nombre d’avis', en: 'Show average rating' }, type: 'checkbox', defaultValue: true },
        { name: 'linkLabel', label: { fr: 'Texte du lien vers Google', en: 'Link text' }, type: 'text', defaultValue: 'Voir tous les avis sur Google' },
      ],
      [
        alignField,
        { name: 'columns', label: { fr: 'Colonnes', en: 'Columns' }, type: 'number', min: 1, max: 3 },
      ],
    ),
  ],
}

export const SpacerWidget: Block = {
  slug: 'spacer',
  labels: { singular: { fr: 'Espace', en: 'Spacer' }, plural: { fr: 'Espaces', en: 'Spacers' } },
  fields: [
    { name: 'height', label: { fr: 'Hauteur (px)', en: 'Height (px)' }, type: 'number', min: 4, max: 400, defaultValue: 32 },
  ],
}

export const widgets: Block[] = [
  HeadingWidget,
  TextWidget,
  ImageWidget,
  ButtonWidget,
  IconBoxWidget,
  PriceCardWidget,
  FaqWidget,
  TestimonialWidget,
  GoogleReviewsWidget,
  GalleryWidget,
  ContactInfoWidget,
  MapWidget,
  SpacerWidget,
]
