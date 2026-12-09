import type { Access, CollectionConfig, FieldAccess } from 'payload'

import { adminUiField } from '../fields/adminUi'

const isAdmin: Access = ({ req }) => req.user?.role === 'admin'
const isAdminField: FieldAccess = ({ req }) => req.user?.role === 'admin'
// Un utilisateur voit et modifie son propre compte ; un admin voit et modifie tout le monde.
const isAdminOrSelf: Access = ({ req }) => {
  if (!req.user) return false
  if (req.user.role === 'admin') return true
  return { id: { equals: req.user.id } }
}

export const Users: CollectionConfig = {
  slug: 'users',
  labels: {
    singular: { fr: 'Utilisateur', en: 'User' },
    plural: { fr: 'Utilisateurs', en: 'Users' },
  },
  admin: {
    useAsTitle: 'email',
  },
  auth: {
    maxLoginAttempts: 5,
    lockTime: 10 * 60 * 1000,
  },
  access: {
    read: isAdminOrSelf,
    create: isAdmin,
    update: isAdminOrSelf,
    delete: isAdmin,
  },
  hooks: {
    beforeChange: [
      // Le tout premier compte créé est toujours administrateur.
      async ({ data, operation, req }) => {
        if (operation === 'create') {
          const { totalDocs } = await req.payload.count({ collection: 'users', overrideAccess: true })
          if (totalDocs === 0) return { ...data, role: 'admin' }
        }
        return data
      },
    ],
  },
  fields: [
    {
      name: 'name',
      label: { fr: 'Nom', en: 'Name' },
      type: 'text',
    },
    {
      name: 'role',
      label: { fr: 'Rôle', en: 'Role' },
      type: 'select',
      required: true,
      defaultValue: 'editor',
      saveToJWT: true,
      admin: {
        // Masqué dans le formulaire du tout premier compte (qui devient administrateur automatiquement)
        condition: (_data, _sibling, { user }) => Boolean(user),
      },
      access: {
        // Seul un administrateur peut choisir ou changer un rôle (un éditeur ne peut pas se promouvoir).
        // Au tout premier compte, le champ est masqué : ce compte devient administrateur automatiquement.
        create: isAdminField,
        update: isAdminField,
      },
      options: [
        { label: { fr: 'Administrateur', en: 'Admin' }, value: 'admin' },
        { label: { fr: 'Éditeur', en: 'Editor' }, value: 'editor' },
      ],
    },
    adminUiField,
  ],
}
