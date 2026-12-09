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
| `apps/admin` | Administration (basée sur [Payload](https://payloadcms.com), licence MIT) |
| `packages/` | Briques partagées (blocs, kits, générateur) — à venir |

Base de données : **SQLite** par défaut (un simple fichier, rien à installer). **PostgreSQL** est possible pour les gros sites (support en cours).

## Lancer en développement

Il faut [Node.js 22+](https://nodejs.org) et [pnpm](https://pnpm.io).

```bash
pnpm install
cp apps/admin/.env.example apps/admin/.env   # puis change PAYLOAD_SECRET
pnpm dev
```

Ouvre ensuite <http://localhost:3000/admin> et crée le premier compte : il sera administrateur.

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
