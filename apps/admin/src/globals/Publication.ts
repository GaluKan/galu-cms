import type { GlobalConfig } from 'payload'

import { secretField } from '../publish/secret'

const isAdmin = ({ req }: { req: { user?: { role?: string | null } | null } }) => req.user?.role === 'admin'
const when = (...targets: string[]) => (data: Record<string, unknown>) => targets.includes(String(data?.target))

/**
 * Où envoyer le site quand on clique « Publier le site ».
 * Réservé aux administrateurs : les éditeurs peuvent publier, pas changer la destination.
 */
export const Publication: GlobalConfig = {
  slug: 'publication',
  label: { fr: 'Publication', en: 'Publishing' },
  access: { read: isAdmin, update: isAdmin },
  admin: {
    description: {
      fr: 'Choisis où mettre le site en ligne. Ensuite, le bouton « Publier le site » (en haut) fait tout le reste.',
      en: 'Choose where to put the site online, then use the "Publish site" button.',
    },
  },
  fields: [
    {
      name: 'target',
      label: { fr: 'Destination', en: 'Destination' },
      type: 'select',
      required: true,
      defaultValue: 'zip',
      options: [
        { label: { fr: 'Fichier ZIP à télécharger', en: 'ZIP download' }, value: 'zip' },
        { label: 'GitHub Pages', value: 'github' },
        { label: 'Netlify', value: 'netlify' },
        { label: 'Vercel', value: 'vercel' },
        { label: { fr: 'FTP / FTPS (hébergement classique)', en: 'FTP / FTPS' }, value: 'ftp' },
        { label: 'SFTP', value: 'sftp' },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'siteUrl',
          label: { fr: 'Adresse finale du site', en: 'Final site URL' },
          type: 'text',
          admin: { description: { fr: 'Ex. : https://mon-site.fr (pour Google et les partages)', en: 'E.g. https://my-site.com' } },
          validate: (v: unknown) => (!v || (typeof v === 'string' && /^https?:\/\/[^\s]+$/.test(v)) ? true : 'Commence par https://'),
        },
        {
          name: 'basePath',
          label: { fr: 'Sous-dossier', en: 'Sub-folder' },
          type: 'text',
          admin: {
            description: {
              fr: 'Laisser vide en général. GitHub Pages d’un dépôt : /nom-du-depot',
              en: 'Usually empty. GitHub project page: /repo-name',
            },
          },
          validate: (v: unknown) => (!v || (typeof v === 'string' && /^\/[A-Za-z0-9._-]+(\/[A-Za-z0-9._-]+)*$/.test(v)) ? true : 'Ex. : /mon-site'),
        },
      ],
    },
    {
      name: 'github',
      label: 'GitHub Pages',
      type: 'group',
      admin: {
        condition: when('github'),
        description: {
          fr: 'Crée un jeton sur github.com → Settings → Developer settings → Fine-grained tokens, limité à ce dépôt, avec les droits Contents et Pages en écriture.',
          en: 'Fine-grained token limited to this repo with Contents and Pages write access.',
        },
      },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'owner', label: { fr: 'Compte GitHub', en: 'Owner' }, type: 'text' },
            { name: 'repo', label: { fr: 'Dépôt', en: 'Repository' }, type: 'text' },
            { name: 'branch', label: { fr: 'Branche', en: 'Branch' }, type: 'text', defaultValue: 'gh-pages' },
          ],
        },
        secretField('token', 'Jeton GitHub', 'GitHub token'),
      ],
    },
    {
      name: 'netlify',
      label: 'Netlify',
      type: 'group',
      admin: {
        condition: when('netlify'),
        description: {
          fr: 'Site ID : Netlify → ton site → Site configuration. Jeton : User settings → Applications → Personal access tokens.',
          en: 'Site ID from Site configuration; token from Personal access tokens.',
        },
      },
      fields: [{ name: 'siteId', label: 'Site ID', type: 'text' }, secretField('token', 'Jeton Netlify', 'Netlify token')],
    },
    {
      name: 'vercel',
      label: 'Vercel',
      type: 'group',
      admin: {
        condition: when('vercel'),
        description: {
          fr: 'Jeton : vercel.com → Account settings → Tokens. Le projet est créé automatiquement s’il n’existe pas.',
          en: 'Token from Account settings → Tokens.',
        },
      },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'project', label: { fr: 'Nom du projet', en: 'Project name' }, type: 'text' },
            { name: 'teamId', label: { fr: 'ID équipe (facultatif)', en: 'Team ID (optional)' }, type: 'text' },
          ],
        },
        secretField('token', 'Jeton Vercel', 'Vercel token'),
      ],
    },
    {
      name: 'server',
      label: { fr: 'Serveur FTP / SFTP', en: 'FTP / SFTP server' },
      type: 'group',
      admin: {
        condition: when('ftp', 'sftp'),
        description: {
          fr: 'Ces informations sont dans l’espace client de ton hébergeur (OVH, o2switch, Hostinger…).',
          en: 'Found in your hosting control panel.',
        },
      },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'host', label: { fr: 'Serveur', en: 'Host' }, type: 'text', admin: { description: 'Ex. : ftp.mon-hebergeur.fr' } },
            { name: 'port', label: 'Port', type: 'number', admin: { description: 'Vide = 21 (FTP) ou 22 (SFTP)' } },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'user', label: { fr: 'Identifiant', en: 'Username' }, type: 'text' },
            secretField('password', 'Mot de passe', 'Password'),
          ],
        },
        {
          name: 'remoteDir',
          label: { fr: 'Dossier distant', en: 'Remote folder' },
          type: 'text',
          defaultValue: '/www',
          admin: { description: { fr: 'Souvent /www ou /public_html', en: 'Often /www or /public_html' } },
        },
        {
          name: 'secure',
          label: { fr: 'Connexion chiffrée (FTPS)', en: 'Encrypted (FTPS)' },
          type: 'checkbox',
          defaultValue: true,
          admin: { condition: when('ftp') as never },
        },
      ],
    },
    {
      name: 'status',
      label: { fr: 'Dernière publication', en: 'Last publish' },
      type: 'group',
      admin: { readOnly: true },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'at', label: { fr: 'Date', en: 'Date' }, type: 'date', admin: { date: { pickerAppearance: 'dayAndTime' } } },
            {
              name: 'result',
              label: { fr: 'Résultat', en: 'Result' },
              type: 'select',
              options: [
                { label: { fr: 'Réussie', en: 'Success' }, value: 'success' },
                { label: { fr: 'Échec', en: 'Error' }, value: 'error' },
              ],
            },
            { name: 'by', label: { fr: 'Par', en: 'By' }, type: 'text' },
          ],
        },
        { name: 'message', label: 'Message', type: 'textarea' },
        { name: 'url', label: { fr: 'Adresse en ligne', en: 'Live URL' }, type: 'text' },
      ],
    },
  ],
}
