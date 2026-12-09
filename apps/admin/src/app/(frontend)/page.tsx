import { getPayload } from 'payload'
import React from 'react'

import config from '@/payload.config'
import './styles.css'

export const dynamic = 'force-dynamic'

// Page d'attente de l'admin : le vrai site public sera généré en fichiers statiques
// par apps/site (Astro) à une étape suivante.
export default async function HomePage() {
  const payloadConfig = await config
  const payload = await getPayload({ config: payloadConfig })
  const settings = await payload.findGlobal({ slug: 'site-settings' })

  return (
    <div className="home">
      <div className="content">
        <h1>{settings?.siteName || 'Galu CMS'}</h1>
        <p>Galu CMS est installé. Le site public sera généré ici prochainement.</p>
        <div className="links">
          <a className="admin" href={payloadConfig.routes.admin}>
            Ouvrir l’administration
          </a>
        </div>
      </div>
    </div>
  )
}
