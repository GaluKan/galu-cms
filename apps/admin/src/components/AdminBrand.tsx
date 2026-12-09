import type { Payload } from 'payload'

/**
 * Logo et icône de l'administration : ceux du site (Réglages du site),
 * sinon le nom du site, sinon « Galu CMS ».
 */
type Props = { payload?: Payload }

const loadBrand = async (payload?: Payload) => {
  try {
    if (!payload) return { name: 'Galu CMS', logo: null as null | { url: string; alt: string } }
    const s = await payload.findGlobal({ slug: 'site-settings', depth: 1 })
    const logo = s?.logo && typeof s.logo === 'object' && s.logo.url ? { url: s.logo.url, alt: s.logo.alt || s.siteName || '' } : null
    return { name: s?.siteName || 'Galu CMS', logo }
  } catch {
    return { name: 'Galu CMS', logo: null }
  }
}

/** Grand logo : page de connexion. */
export const AdminLogo = async ({ payload }: Props) => {
  const { name, logo } = await loadBrand(payload)
  return logo ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={logo.url} alt={logo.alt} style={{ maxHeight: 80, maxWidth: 280, width: 'auto', height: 'auto' }} />
  ) : (
    <div style={{ textAlign: 'center' }}>
      <div style={{ fontSize: 28, fontWeight: 800, lineHeight: 1.2 }}>{name}</div>
      {name !== 'Galu CMS' && <div style={{ fontSize: 13, opacity: 0.6, marginTop: 4 }}>Administration · Galu CMS</div>}
    </div>
  )
}

/** Petite icône : barre du haut. */
export const AdminIcon = async ({ payload }: Props) => {
  const { name, logo } = await loadBrand(payload)
  if (logo) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={logo.url} alt={logo.alt} style={{ height: 26, width: 'auto', maxWidth: 120, objectFit: 'contain' }} />
  }
  const initials = name.trim().charAt(0).toUpperCase()
  return (
    <span
      aria-label={name}
      style={{
        display: 'inline-grid',
        placeItems: 'center',
        width: 26,
        height: 26,
        borderRadius: 6,
        fontSize: 12,
        fontWeight: 800,
        background: 'var(--galu-accent, var(--theme-elevation-800))',
        color: 'var(--galu-on-accent, var(--theme-elevation-0))',
      }}
    >
      {initials || 'G'}
    </span>
  )
}
