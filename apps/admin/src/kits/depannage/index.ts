import {
  button,
  col,
  contactInfo,
  faq,
  gallery,
  h,
  heading,
  iconBox,
  image,
  map,
  p,
  priceCard,
  rich,
  section,
  testimonial,
  textW,
  ul,
} from '../builders'
import { img, type Kit } from '../types'
import { depannageImages } from './images'

/**
 * Kit « Dépannage informatique » : 8 pages prêtes, textes génériques à personnaliser,
 * thème rouge et noir. Tout ce qui est entre [crochets] est à remplacer.
 */

const W = 'white'

/** Bandeau de titre en haut des pages intérieures. */
const pageHero = (title: string, intro: string) =>
  section('Titre de la page', [col([heading(title, 'h1', { size: 'l' }), textW(rich(p(intro)), { marginBottom: 0 })])], {
    background: 'secondary',
    textColor: W,
    paddingTop: 72,
    paddingBottom: 64,
  })

/** Bandeau d'appel à l'action en bas de page. */
const ctaBand = (title = 'Un souci informatique ? Parlons-en.', text = 'Expliquez-nous votre problème : nous vous répondons rapidement avec un devis gratuit.') =>
  section(
    'Appel à l’action',
    [
      col([
        heading(title, 'h2', { align: 'center', color: W }),
        textW(rich(p(text)), { align: 'center', color: W, marginBottom: 24 }),
        button('Demander un devis gratuit', '/contact', { align: 'center', variant: 'outline', color: W, size: 'l' }),
      ]),
    ],
    { background: 'primary', textColor: W, paddingTop: 72, paddingBottom: 72, width: 'narrow' },
  )

const exampleReview = (n: number) =>
  testimonial(
    [
      'Exemple d’avis : remplacez ce texte par l’avis réel d’un de vos clients, avec son accord.',
      'Exemple d’avis : copiez ici un vrai commentaire laissé par un client (Google, e-mail, SMS…).',
      'Exemple d’avis : un avis authentique et précis rassure bien plus qu’un long discours.',
      'Exemple d’avis : pensez à demander l’autorisation du client avant de publier son prénom.',
    ][n % 4],
    'Prénom N.',
    '[Ville] · [Particulier ou professionnel]',
    5,
  )

const FAQ_GENERALE: [string, string][] = [
  ['Le devis est-il payant ?', 'Non, le diagnostic et le devis sont gratuits et sans engagement.'],
  ['Intervenez-vous à domicile ?', 'Oui, à [Votre ville] et dans un rayon de [30] km. Nous pouvons aussi intervenir à distance ou en atelier.'],
  ['Mes données sont-elles en sécurité ?', 'Nous ne consultons jamais vos fichiers personnels. Une sauvegarde est proposée avant toute intervention délicate.'],
  ['Quels moyens de paiement acceptez-vous ?', '[Carte bancaire, espèces, virement] — à adapter.'],
]

export const depannageKit: Kit = {
  id: 'depannage',
  name: 'Dépannage informatique',
  description:
    'Site complet pour un réparateur ou dépanneur informatique : accueil, services, tarifs, contact, à propos, avis, mentions légales et confidentialité. Thème rouge et noir.',
  images: depannageImages,

  theme: {
    primary: '#e30613',
    secondary: '#111111',
    text: '#1f1f1f',
    background: '#ffffff',
    surface: '#f4f4f4',
    headingFont: 'system',
    bodyFont: 'system',
    radius: 10,
    containerWidth: 1140,
  },

  settings: {
    siteName: 'Votre Entreprise Informatique',
    contact: {
      phone: '01 23 45 67 89',
      email: 'contact@votre-entreprise.fr',
      address: '[1 rue de l’Exemple]\n[00000 Votre Ville]',
      serviceArea: '[Votre ville] et [30] km autour',
    },
    socials: [
      { label: 'Facebook', url: 'https://www.facebook.com/' },
      { label: 'Instagram', url: 'https://www.instagram.com/' },
    ],
  },

  header: {
    menu: [
      { label: 'Accueil', link: '/' },
      {
        label: 'Services',
        link: '/services',
        children: [
          { label: 'Réparation PC et Mac', link: '/services#reparation' },
          { label: 'Virus et sécurité', link: '/services#securite' },
          { label: 'Internet et Wi-Fi', link: '/services#internet' },
          { label: 'Assistance à distance', link: '/services#distance' },
        ],
      },
      { label: 'Tarifs', link: '/tarifs' },
      { label: 'À propos', link: '/a-propos' },
      { label: 'Avis', link: '/avis' },
      { label: 'Contact', link: '/contact' },
    ],
    cta: { label: 'Devis gratuit', link: '/contact' },
    topBar: { enabled: true, text: 'Intervention rapide · Devis gratuit et sans engagement', showPhone: true, showEmail: true },
    style: { layout: 'classic', sticky: true, logoHeight: 44 },
  },

  footer: {
    about:
      'Dépannage informatique pour les particuliers et les professionnels : réparation, sécurité, internet et assistance, à domicile, en atelier ou à distance.',
    columns: [
      {
        title: 'Services',
        links: [
          { label: 'Réparation PC et Mac', link: '/services#reparation' },
          { label: 'Virus et sécurité', link: '/services#securite' },
          { label: 'Internet et Wi-Fi', link: '/services#internet' },
          { label: 'Assistance à distance', link: '/services#distance' },
        ],
      },
      {
        title: 'Informations',
        links: [
          { label: 'Tarifs', link: '/tarifs' },
          { label: 'À propos', link: '/a-propos' },
          { label: 'Avis clients', link: '/avis' },
          { label: 'Contact', link: '/contact' },
        ],
      },
    ],
    showContact: true,
    showSocials: true,
    legalLinks: [
      { label: 'Mentions légales', link: '/mentions-legales' },
      { label: 'Confidentialité', link: '/confidentialite' },
    ],
  },

  pages: [
    // ---------------- Accueil ----------------
    {
      title: 'Accueil',
      slug: 'accueil',
      seo: {
        metaTitle: 'Dépannage informatique à [Votre ville] · Votre Entreprise',
        metaDescription: 'Réparation PC et Mac, virus, internet et Wi-Fi à domicile, en atelier ou à distance. Devis gratuit à [Votre ville].',
      },
      layout: [
        section(
          'Héro',
          [
            col(
              [
                heading('Votre ordinateur en panne ? On s’en occupe.', 'h1', { size: 'xl', color: W }),
                textW(
                  rich(
                    p(
                      'Dépannage informatique à domicile, en atelier ou à distance, pour les particuliers et les professionnels de **[Votre ville]**. Devis gratuit et sans engagement.',
                    ),
                  ),
                  { color: W, marginBottom: 28 },
                ),
                button('Demander un devis gratuit', '/contact', { size: 'l', marginBottom: 12 }),
                button('Voir les tarifs', '/tarifs', { variant: 'outline', color: W }),
              ],
              { width: '50' },
            ),
          ],
          { backgroundImage: img('hero'), overlay: 30, textColor: W, paddingTop: 140, paddingBottom: 140 },
        ),
        section(
          'Nos atouts',
          [
            col([iconBox('⚡', 'Intervention rapide', 'Souvent sous 24 à 48 h.', undefined, { card: false, iconColor: 'primary' })]),
            col([iconBox('💶', 'Devis gratuit', 'Le prix est annoncé avant toute intervention.', undefined, { card: false })]),
            col([iconBox('🛡️', 'Travail garanti', 'Garantie de [3] mois sur les réparations.', undefined, { card: false })]),
            col([iconBox('🏠', 'À domicile', 'Ou en atelier, ou à distance : vous choisissez.', undefined, { card: false })]),
          ],
          { background: 'surface', paddingTop: 48, paddingBottom: 40 },
        ),
        section(
          'Services',
          [
            col(
              [
                heading('Nos services', 'h2', { align: 'center' }),
                textW(rich(p('Un seul interlocuteur pour tous vos soucis informatiques, du simple réglage à la réparation complète.')), {
                  align: 'center',
                  marginBottom: 16,
                }),
              ],
              { width: '100' },
            ),
            col([iconBox('💻', 'Réparation PC et Mac', 'Diagnostic, écran, clavier, disque, lenteurs, remise en route.', '/services#reparation')]),
            col([iconBox('🦠', 'Virus et sécurité', 'Nettoyage, antivirus, sauvegardes et protection de vos comptes.', '/services#securite')]),
            col([iconBox('📶', 'Internet et Wi-Fi', 'Box, réseau, imprimante, objets connectés : tout fonctionne ensemble.', '/services#internet')]),
            col([button('Tous nos services', '/services', { align: 'center', variant: 'outline' })], { width: '100' }),
          ],
          { anchor: 'services', paddingTop: 80, paddingBottom: 64 },
        ),
        section(
          'Pourquoi nous choisir',
          [
            col([image(img('atelier'), { radius: 16 })], { width: '50' }),
            col(
              [
                heading('Un dépanneur de proximité, clair et honnête'),
                textW(
                  rich(
                    p('Nous expliquons chaque intervention avec des mots simples et nous vous laissons décider en connaissance de cause.'),
                    ul('Prix annoncé avant de commencer', 'Pas de vente forcée de matériel', 'Conseils pour éviter que la panne revienne'),
                  ),
                ),
                button('En savoir plus sur nous', '/a-propos', { variant: 'link' }),
              ],
              { width: '50' },
            ),
          ],
          { verticalAlign: 'center', gap: 56, paddingTop: 72, paddingBottom: 72 },
        ),
        section(
          'Avis clients',
          [
            col([heading('Ils nous font confiance', 'h2', { align: 'center', marginBottom: 32 })], { width: '100' }),
            col([exampleReview(0)]),
            col([exampleReview(1)]),
            col([exampleReview(2)]),
            col([button('Lire tous les avis', '/avis', { align: 'center', variant: 'outline' })], { width: '100' }),
          ],
          { background: 'surface', paddingTop: 72, paddingBottom: 64 },
        ),
        ctaBand(),
      ],
    },

    // ---------------- Services ----------------
    {
      title: 'Services',
      slug: 'services',
      seo: {
        metaDescription: 'Réparation d’ordinateurs, suppression de virus, installation internet et Wi-Fi, assistance à distance à [Votre ville].',
      },
      layout: [
        pageHero('Nos services', 'Particuliers ou professionnels : nous réparons, sécurisons et configurons votre matériel informatique.'),
        section(
          'Réparation',
          [
            col([image(img('laptop'), { radius: 16 })], { width: '50' }),
            col(
              [
                heading('Réparation PC et Mac'),
                textW(
                  rich(
                    p('Votre ordinateur ne démarre plus, chauffe, rame ou fait du bruit ? Nous trouvons la cause et vous proposons la solution la plus économique.'),
                    ul(
                      'Diagnostic complet et devis gratuit',
                      'Remplacement d’écran, clavier, batterie, disque (SSD)',
                      'Accélération et remise en état du système',
                      'Récupération de données quand c’est possible',
                    ),
                  ),
                ),
              ],
              { width: '50' },
            ),
          ],
          { anchor: 'reparation', verticalAlign: 'center', gap: 56, paddingTop: 72, paddingBottom: 48 },
        ),
        section(
          'Sécurité',
          [
            col(
              [
                heading('Virus et sécurité'),
                textW(
                  rich(
                    p('Fenêtres publicitaires, messages inquiétants, compte piraté ? Nous nettoyons et nous protégeons durablement.'),
                    ul(
                      'Suppression des virus et logiciels indésirables',
                      'Installation d’une protection adaptée',
                      'Mise en place de sauvegardes automatiques',
                      'Sécurisation des mots de passe et des comptes',
                    ),
                  ),
                ),
              ],
              { width: '50' },
            ),
            col([image(img('circuit'), { radius: 16 })], { width: '50' }),
          ],
          { anchor: 'securite', verticalAlign: 'center', gap: 56, background: 'surface', paddingTop: 72, paddingBottom: 72 },
        ),
        section(
          'Internet',
          [
            col([image(img('wifi'), { radius: 16 })], { width: '50' }),
            col(
              [
                heading('Internet et Wi-Fi'),
                textW(
                  rich(
                    p('Une connexion qui coupe, une imprimante introuvable, une nouvelle box à installer ? Nous configurons tout pour que ça marche partout chez vous.'),
                    ul('Installation et réglage de box', 'Amélioration de la couverture Wi-Fi', 'Imprimantes, TV et objets connectés', 'Messagerie et comptes en ligne'),
                  ),
                ),
              ],
              { width: '50' },
            ),
          ],
          { anchor: 'internet', verticalAlign: 'center', gap: 56, paddingTop: 72, paddingBottom: 48 },
        ),
        section(
          'Assistance à distance',
          [
            col(
              [
                heading('Assistance à distance', 'h2', { align: 'center' }),
                textW(
                  rich(p('Pour beaucoup de problèmes, pas besoin de se déplacer : avec votre accord, nous prenons la main sur votre ordinateur de façon sécurisée.')),
                  { align: 'center', marginBottom: 16 },
                ),
              ],
              { width: '100' },
            ),
            col([iconBox('📞', '1. Vous appelez', 'Vous décrivez le problème, nous vous donnons un prix.')]),
            col([iconBox('🔗', '2. On se connecte', 'Vous lancez le logiciel d’assistance et nous donnez le code.')]),
            col([iconBox('✅', '3. C’est réglé', 'Vous suivez tout à l’écran et pouvez couper à tout moment.')]),
          ],
          { anchor: 'distance', background: 'surface', paddingTop: 72, paddingBottom: 72 },
        ),
        section(
          'Professionnels',
          [
            col([heading('Pour les professionnels', 'h2', { align: 'center', marginBottom: 32 })], { width: '100' }),
            col([iconBox('🏢', 'Parc informatique', 'Installation et entretien des postes de travail.', undefined, { card: false })]),
            col([iconBox('💾', 'Sauvegardes', 'Copies automatiques et plan en cas de panne.', undefined, { card: false })]),
            col([iconBox('🧾', 'Contrat de suivi', 'Une intervention prioritaire, un prix fixe par mois.', undefined, { card: false })]),
          ],
          { paddingTop: 72, paddingBottom: 56 },
        ),
        ctaBand(),
      ],
    },

    // ---------------- Tarifs ----------------
    {
      title: 'Tarifs',
      slug: 'tarifs',
      seo: { metaDescription: 'Tarifs clairs de dépannage informatique : diagnostic gratuit, intervention à l’heure, forfait d’assistance.' },
      layout: [
        pageHero('Des tarifs clairs', 'Le prix est toujours annoncé avant l’intervention. Pas de surprise.'),
        section(
          'Formules',
          [
            col([
              priceCard('Diagnostic', 'Gratuit', '', ['Analyse de la panne', 'Devis écrit', 'Sans engagement'], { buttonLabel: 'Prendre rendez-vous' }),
            ]),
            col([
              priceCard('Intervention', '[45] €', 'TTC / heure', ['À domicile ou en atelier', 'Déplacement inclus dans [15] km', 'Garantie de [3] mois'], {
                featured: true,
                badge: 'Le plus demandé',
              }),
            ]),
            col([
              priceCard('Assistance', '[19] €', 'TTC / mois', ['Aide à distance illimitée', 'Sauvegarde surveillée', 'Sans durée minimale'], {
                buttonLabel: 'S’abonner',
              }),
            ]),
          ],
          { paddingTop: 72, paddingBottom: 32, gap: 24 },
        ),
        section(
          'Précisions',
          [
            col([
              textW(
                rich(
                  p('**Tarifs indicatifs** : remplacez les montants entre crochets par les vôtres dans l’éditeur.'),
                  p('Les pièces éventuelles sont facturées en plus, toujours avec votre accord. Si vous êtes un particulier, certaines prestations à domicile peuvent ouvrir droit à un avantage fiscal selon votre situation : renseignez-vous.'),
                ),
                { align: 'center' },
              ),
            ]),
          ],
          { width: 'narrow', paddingTop: 16, paddingBottom: 48 },
        ),
        section(
          'Questions',
          [col([heading('Questions fréquentes', 'h2', { align: 'center', marginBottom: 24 }), faq(FAQ_GENERALE, { openFirst: true })])],
          { width: 'narrow', background: 'surface', paddingTop: 72, paddingBottom: 72 },
        ),
        ctaBand(),
      ],
    },

    // ---------------- Contact ----------------
    {
      title: 'Contact',
      slug: 'contact',
      seo: { metaDescription: 'Contactez votre dépanneur informatique à [Votre ville] : téléphone, e-mail, horaires et zone d’intervention.' },
      layout: [
        pageHero('Contact', 'Appelez-nous ou écrivez-nous : nous répondons rapidement, devis gratuit.'),
        section(
          'Moyens de contact',
          [
            col([iconBox('📞', 'Par téléphone', 'Le plus rapide pour une urgence.', 'tel:0123456789')]),
            col([iconBox('✉️', 'Par e-mail', 'Décrivez la panne, photos bienvenues.', 'mailto:contact@votre-entreprise.fr')]),
            col([iconBox('💬', 'À distance', 'Nous pouvons souvent régler le problème sans nous déplacer.', '/services#distance')]),
          ],
          { paddingTop: 64, paddingBottom: 24 },
        ),
        section(
          'Coordonnées et carte',
          [
            col(
              [
                heading('Nos coordonnées', 'h2'),
                contactInfo('Lundi au vendredi : [9 h – 19 h]\nSamedi : [sur rendez-vous]'),
                button('Appeler maintenant', 'tel:0123456789', { size: 'l' }),
              ],
              { width: '50' },
            ),
            col([map('[Votre ville] — remplacez la position dans l’éditeur', 46.6034, 1.8883, 6, { height: 380, radius: 16 })], { width: '50' }),
          ],
          { gap: 48, paddingTop: 40, paddingBottom: 72 },
        ),
        section(
          'Questions',
          [col([heading('Avant de nous appeler', 'h2', { align: 'center', marginBottom: 24 }), faq(FAQ_GENERALE)])],
          { width: 'narrow', background: 'surface', paddingTop: 72, paddingBottom: 72 },
        ),
      ],
    },

    // ---------------- À propos ----------------
    {
      title: 'À propos',
      slug: 'a-propos',
      seo: { metaDescription: 'Qui sommes-nous ? Un dépanneur informatique de proximité à [Votre ville], clair et honnête.' },
      layout: [
        pageHero('À propos', 'Un dépanneur de proximité qui explique, conseille et répare.'),
        section(
          'Notre histoire',
          [
            col([image(img('atelier'), { radius: 16 })], { width: '50' }),
            col(
              [
                heading('[Prénom], votre technicien'),
                textW(
                  rich(
                    p('[Présentez-vous ici en quelques phrases : votre parcours, depuis quand vous réparez des ordinateurs, pourquoi vous avez créé votre entreprise.]'),
                    p('[Parlez de votre zone d’intervention et du type de clients que vous aidez : particuliers, seniors, artisans, petites entreprises…]'),
                  ),
                ),
              ],
              { width: '50' },
            ),
          ],
          { verticalAlign: 'center', gap: 56, paddingTop: 72, paddingBottom: 72 },
        ),
        section(
          'Nos engagements',
          [
            col([heading('Nos engagements', 'h2', { align: 'center', marginBottom: 32 })], { width: '100' }),
            col([iconBox('🔎', 'Transparence', 'Un devis avant chaque intervention et des explications simples.')]),
            col([iconBox('🎓', 'Pédagogie', 'Nous vous montrons comment éviter que la panne revienne.')]),
            col([iconBox('🤝', 'Proximité', 'Un interlocuteur unique, joignable et disponible.')]),
          ],
          { background: 'surface', paddingTop: 72, paddingBottom: 72 },
        ),
        section(
          'En images',
          [
            col([heading('L’atelier en images', 'h2', { align: 'center', marginBottom: 24 }), gallery([img('laptop'), img('circuit'), img('wifi')], { columns: 3, radius: 12, gap: 16 })]),
          ],
          { paddingTop: 72, paddingBottom: 72 },
        ),
        ctaBand(),
      ],
    },

    // ---------------- Avis ----------------
    {
      title: 'Avis clients',
      slug: 'avis',
      seo: { metaDescription: 'Les avis de nos clients sur nos dépannages informatiques à [Votre ville].' },
      layout: [
        pageHero('Avis clients', 'Ce que nos clients disent de nous.'),
        section(
          'Avis',
          [
            col([exampleReview(0), exampleReview(2)], { width: '50' }),
            col([exampleReview(1), exampleReview(3)], { width: '50' }),
          ],
          { paddingTop: 72, paddingBottom: 40, gap: 24 },
        ),
        section(
          'Note',
          [
            col([
              textW(
                rich(
                  p('**Important** : ne publiez que de vrais avis, avec l’accord de vos clients. Remplacez les exemples ci-dessus avant de mettre le site en ligne.'),
                ),
                { align: 'center' },
              ),
              button('Vous aussi, donnez votre avis', 'mailto:contact@votre-entreprise.fr?subject=Mon%20avis', { align: 'center', variant: 'outline' }),
            ]),
          ],
          { width: 'narrow', paddingTop: 8, paddingBottom: 72 },
        ),
        ctaBand('Prêt à nous confier votre ordinateur ?'),
      ],
    },

    // ---------------- Mentions légales ----------------
    {
      title: 'Mentions légales',
      slug: 'mentions-legales',
      seo: { metaDescription: 'Mentions légales du site.' },
      layout: [
        pageHero('Mentions légales', 'Modèle à compléter : remplacez tout ce qui est entre [crochets].'),
        section(
          'Contenu',
          [
            col([
              textW(
                rich(
                  h('Éditeur du site'),
                  p('[Nom de l’entreprise ou Prénom Nom], [forme juridique : entrepreneur individuel, SARL…]'),
                  p('Adresse : [adresse complète]'),
                  p('Téléphone : [numéro] · E-mail : [adresse e-mail]'),
                  p('SIRET : [numéro] · [RCS ou RNE de … / Code APE …]'),
                  p('[N° de TVA intracommunautaire, si concerné]'),
                  p('Directeur de la publication : [Prénom Nom]'),
                  h('Hébergement'),
                  p('[Nom de l’hébergeur], [adresse], [téléphone ou site web]'),
                  p('Exemples : GitHub Inc. pour GitHub Pages, Netlify Inc., Vercel Inc., ou votre hébergeur (OVH, o2switch, Hostinger…).'),
                  h('Propriété intellectuelle'),
                  p('Les textes, images et logos de ce site sont la propriété de [Nom de l’entreprise], sauf mention contraire. Toute reproduction sans autorisation est interdite.'),
                  h('Responsabilité'),
                  p('Les informations de ce site sont données à titre indicatif et peuvent évoluer. Les tarifs affichés sont confirmés par devis avant toute intervention.'),
                  h('Réalisation'),
                  p('Site créé avec Galu CMS, logiciel libre et gratuit.'),
                  p('**Ce modèle est fourni à titre indicatif** et ne remplace pas un conseil juridique : vérifiez qu’il correspond à votre situation.'),
                ),
              ),
            ]),
          ],
          { width: 'narrow', paddingTop: 64, paddingBottom: 72 },
        ),
      ],
    },

    // ---------------- Confidentialité ----------------
    {
      title: 'Confidentialité',
      slug: 'confidentialite',
      seo: { metaDescription: 'Politique de confidentialité et données personnelles.' },
      layout: [
        pageHero('Confidentialité', 'Comment vos données personnelles sont traitées. Modèle à compléter.'),
        section(
          'Contenu',
          [
            col([
              textW(
                rich(
                  h('Responsable du traitement'),
                  p('[Nom de l’entreprise], [adresse], joignable à [adresse e-mail].'),
                  h('Données collectées'),
                  p('Ce site ne contient ni formulaire ni outil de mesure d’audience. Les seules données que nous recevons sont celles que vous nous transmettez volontairement par téléphone ou par e-mail (nom, coordonnées, description de la panne).'),
                  p('Elles servent uniquement à vous répondre, à établir un devis et à réaliser l’intervention. Elles ne sont jamais vendues ni cédées.'),
                  h('Durée de conservation'),
                  p('[Durée à préciser, par exemple : 3 ans après le dernier contact pour les prospects ; durée légale pour les factures.]'),
                  h('Cookies et services tiers'),
                  p('Ce site ne dépose pas de cookie publicitaire ni de mesure d’audience. La carte de la page Contact est affichée depuis OpenStreetMap : en la consultant, votre navigateur se connecte à ce service.'),
                  h('Vos droits'),
                  p('Vous pouvez demander l’accès, la rectification ou la suppression de vos données, ou vous opposer à leur utilisation, en écrivant à [adresse e-mail].'),
                  p('Si vous estimez que vos droits ne sont pas respectés, vous pouvez adresser une réclamation à la CNIL (www.cnil.fr).'),
                  p('**Modèle indicatif** : adaptez-le si vous ajoutez un formulaire, des statistiques de visite ou d’autres services.'),
                ),
              ),
            ]),
          ],
          { width: 'narrow', paddingTop: 64, paddingBottom: 72 },
        ),
      ],
    },
  ],
}
