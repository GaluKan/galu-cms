# Galu CMS

Un CMS **gratuit et libre** (licence MIT) pour créer des sites internet rapidement et proprement.
N'importe qui peut l'installer et l'utiliser seul : sans compte, sans abonnement, sans demander d'autorisation.

> État : **tout début de développement** (phase 1 · MVP). Pas encore prêt pour un vrai site.

## Ce que Galu CMS veut offrir

- Un éditeur visuel par blocs, sur l'aperçu réel du site, que le client ne peut pas casser.
- Un site public généré en fichiers statiques : rapide, sûr, hébergeable gratuitement (GitHub Pages, Netlify).
- Une administration en français, utilisable sur son propre ordinateur (application de bureau) ou sur un serveur (Docker).
- Des modèles de départ prêts à l'emploi (le premier : dépannage informatique).
- Un export complet à tout moment : aucun enfermement.

## Organisation du projet

| Dossier | Rôle |
| --- | --- |
| `apps/admin` | Administration (basée sur [Payload](https://payloadcms.com), licence MIT) avec aperçu en direct |
| `apps/site` | Site public : HTML statique généré avec [Astro](https://astro.build), sans JavaScript côté visiteur |
| `packages/render` | Moteur de rendu partagé : sections, colonnes, widgets |

## L'éditeur (façon Elementor)

Une page = des **sections**, chaque section = 1 à 4 **colonnes**, chaque colonne = des **widgets** :
titre, texte, image, bouton, boîte icône (service), carte de prix, FAQ, avis client, galerie, coordonnées, carte, espace.

- Chaque widget a un onglet **Contenu** et un onglet **Style**.
- **Administrateur** : modifie tout (contenu, style, thème).
- **Éditeur** (le client) : modifie les textes et les images ; le style et le thème sont verrouillés, côté serveur.
- Bouton **Aperçu** dans l'éditeur : le formulaire à gauche, la page à droite, mise à jour à chaque frappe (mobile, tablette, ordinateur).
- **En-tête** : 3 modèles (logo à gauche, menu centré, logo centré), menu avec sous-menus, bouton d'action, bandeau info, option « reste en haut ». Menu mobile sans JavaScript.
- **Pied de page** : texte de présentation, colonnes de liens, coordonnées et réseaux (repris des Réglages du site), liens légaux, copyright.
- **Thème** : couleurs, polices, arrondis et largeur, utilisés partout (mots `primary`, `secondary`… dans les couleurs).

Base de données : **SQLite** par défaut (un simple fichier, rien à installer). **PostgreSQL** est possible pour les gros sites (support en cours).

## Application de bureau (le plus simple)

Télécharge l'installateur dans les [Releases](https://github.com/GaluKan/galu-cms/releases) :
**Windows** (`.exe`), **Mac Apple Silicon** (`.dmg`) ou **Linux** (`.AppImage` / `.deb`). Double-clic, et l'administration s'ouvre.

- Tout reste sur ton ordinateur : base de données, médias et clé secrète sont dans le dossier de l'utilisateur
  (menu **Galu CMS → Ouvrir le dossier des données**). Sauvegarde ce dossier pour sauvegarder tes sites.
- **Mises à jour** : au démarrage, Galu CMS vérifie s'il existe une nouvelle version et te demande avant de l'installer.
  Tu peux aussi vérifier à tout moment : menu **Aide → Rechercher une mise à jour…** (Windows et Linux AppImage ; sur Mac, téléchargement manuel).
- Les installateurs ne sont pas encore signés :
  - Windows : « Windows a protégé votre ordinateur » → **Informations complémentaires → Exécuter quand même**.
  - Mac : si « l'app est endommagée », ouvre le Terminal et tape `xattr -cr "/Applications/Galu CMS.app"`.
- Fabriquer une nouvelle version : change `version` dans `apps/desktop/package.json`, puis onglet **Actions → Application de bureau → Run workflow**
  (case « publier » cochée). GitHub construit les 3 installateurs et les publie dans une Release `v` + ce numéro.

## Lancer en développement

Il faut [Node.js 22+](https://nodejs.org) et [pnpm](https://pnpm.io).

```bash
pnpm install
cp apps/admin/.env.example apps/admin/.env   # puis change PAYLOAD_SECRET
pnpm dev
```

Ouvre ensuite <http://localhost:3000/admin> et crée le premier compte : il sera administrateur.

## Administration personnalisable

Chaque utilisateur règle son administration dans **son compte → Personnalisation de l'administration** :
couleur d'accent (8 couleurs ou couleur libre), mode clair / sombre / automatique, langue (français ou anglais) et taille du texte.
Ces réglages sont enregistrés dans son compte : ils le suivent sur tous ses appareils et ne changent rien au site public.
La page de connexion et la barre du haut affichent le logo et le nom du site (Réglages du site).

## Avis Google

Le widget **Avis Google** affiche tes vrais avis (note moyenne, nombre d'avis et jusqu'à 5 avis choisis par Google), avec un lien vers ta fiche.

1. Crée une clé API : [console.cloud.google.com](https://console.cloud.google.com) → nouveau projet → activer **Places API (New)** → Identifiants → **Créer une clé API**, limitée à « Places API (New) ». Google demande une carte bancaire, mais un petit site reste dans l'usage gratuit mensuel (pense à régler une alerte de budget).
2. Dans l'admin : **Globals → Avis Google**, colle la clé, enregistre, puis **Trouver mon établissement** et **Choisir**.
3. Ajoute le widget **Avis Google** dans une page.

Les avis sont gardés 24 h puis redemandés à Google (peu d'appels, donc gratuit). La clé est chiffrée et réservée aux administrateurs.

## Kits de démarrage

Sur le tableau de bord (administrateurs), **Kits de démarrage → Importer ce kit** crée un site complet en quelques secondes :
pages publiées, thème, en-tête, pied de page, réglages et illustrations. Tout ce qui est entre [crochets] est à remplacer.

| Kit | Pages |
| --- | --- |
| Dépannage informatique (rouge et noir) | Accueil, Services, Tarifs, Contact, À propos, Avis, Mentions légales, Confidentialité |

Les pages existantes ne sont jamais écrasées sans cocher « Remplacer les pages existantes ». Les avis du kit sont des **exemples à remplacer par de vrais avis** ; les mentions légales et la politique de confidentialité sont des modèles à compléter et à vérifier.

Ajouter un kit : un dossier dans `apps/admin/src/kits/` (voir `depannage/`) et une ligne dans `KITS` (`kits/import.ts`).

## Voir le site avant de le publier

Le lien **Voir le site** (à côté de « Publier le site ») ouvre le site complet dans une nouvelle fenêtre, tel qu'il sera publié,
brouillons compris : on clique dans les menus comme sur le vrai site, sans passer par le ZIP.

## Publier le site en un clic

Dans l'administration, menu **Publication** (réservé aux administrateurs) : choisis une destination, puis clique **Publier le site** en haut de l'écran. Les éditeurs peuvent aussi publier.

| Destination | Ce qu'il faut |
| --- | --- |
| Fichier ZIP | Rien : le site se télécharge (lien « ZIP » à côté du bouton) |
| GitHub Pages | Compte, dépôt, branche (`gh-pages`) et un jeton *fine-grained* (droits Contents + Pages) |
| Netlify | Site ID et jeton personnel |
| Vercel | Nom du projet et jeton |
| FTP / FTPS | Serveur, identifiant, mot de passe, dossier (souvent `/www`) |
| SFTP | Serveur, identifiant, mot de passe, dossier |

Le site est généré directement par l'administration : HTML statique sans JavaScript, médias, page 404, `sitemap.xml` et `robots.txt`. Jetons et mots de passe sont chiffrés en base avec une clé tirée de `PAYLOAD_SECRET` (ne la change pas après coup, sinon il faudra les ressaisir).

## Générer le site public avec Astro (développeurs)

L'administration doit tourner. Seules les pages **publiées** sont exportées ; la page dont l'adresse est `accueil` devient la page d'accueil.

```bash
GALU_ADMIN_URL=http://localhost:3000 SITE_URL=https://mon-site.fr pnpm --filter @galu-cms/site build
```

Le site est dans `apps/site/dist` : à envoyer sur GitHub Pages, Netlify ou un FTP. Pour un sous-dossier (GitHub Pages d'un dépôt), ajoute `SITE_BASE=/nom-du-depot`.

## Lancer avec Docker

```bash
echo "PAYLOAD_SECRET=$(openssl rand -hex 32)" > .env
docker compose up -d
```

Puis ouvre <http://localhost:3000/admin>. Les données restent dans des volumes Docker (`galu-data`, `galu-media`).

## Feuille de route

1. **MVP** : contenu défini en code, éditeur de blocs, génération statique, SEO, médias, rôles, kit dépannage, déploiement en un clic, installation simple.
2. **v1** : édition directe sur la page, historique, traductions, formulaires, multi-sites, API, export.
3. **v2** : édition à plusieurs, pages dynamiques, petit e-commerce, catalogue communautaire de thèmes et plugins.

## Contribuer

Le projet est ouvert : signale un bug ou propose une idée dans les *Issues*.

## Licence

[MIT](LICENSE) © 2026 GaluKan
