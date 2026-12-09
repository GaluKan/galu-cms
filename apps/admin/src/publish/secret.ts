import crypto from 'node:crypto'
import type { TextField } from 'payload'

/**
 * Identifiants de publication (jetons, mots de passe) : chiffrés en base
 * avec une clé dérivée de PAYLOAD_SECRET (AES-256-GCM).
 */
const PREFIX = 'enc:v1:'

const key = () =>
  crypto
    .createHash('sha256')
    .update(`${process.env.PAYLOAD_SECRET || 'galu-dev-secret-a-changer'}:galu-publish`)
    .digest()

export const encrypt = (plain: string) => {
  const iv = crypto.randomBytes(12)
  const cipher = crypto.createCipheriv('aes-256-gcm', key(), iv)
  const data = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()])
  return PREFIX + Buffer.concat([iv, cipher.getAuthTag(), data]).toString('base64')
}

export const decrypt = (value: unknown): string => {
  if (typeof value !== 'string' || value === '') return ''
  if (!value.startsWith(PREFIX)) return value
  const raw = Buffer.from(value.slice(PREFIX.length), 'base64')
  const decipher = crypto.createDecipheriv('aes-256-gcm', key(), raw.subarray(0, 12))
  decipher.setAuthTag(raw.subarray(12, 28))
  try {
    return Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString('utf8')
  } catch {
    throw new Error(
      'Impossible de lire un identifiant enregistré (PAYLOAD_SECRET a changé ?). Saisis-le de nouveau dans Publication.',
    )
  }
}

/** Champ secret : on colle la valeur en clair, elle est chiffrée à l'enregistrement. */
export const secretField = (name: string, fr: string, en: string, help?: string): TextField => ({
  name,
  label: { fr, en },
  type: 'text',
  admin: {
    description: {
      fr: `${help ? `${help} ` : ''}Enregistré chiffré (texte illisible ci-dessus = déjà enregistré). Pour le changer : efface et colle le nouveau.`,
      en: `${help ? `${help} ` : ''}Stored encrypted. To change it, clear the field and paste the new value.`,
    },
  },
  hooks: {
    beforeChange: [
      ({ value }) => {
        if (typeof value !== 'string' || value.trim() === '') return value
        return value.startsWith(PREFIX) ? value : encrypt(value.trim())
      },
    ],
  },
})
