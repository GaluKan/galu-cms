import React from 'react'
import '@galu-cms/render/styles.css'

export const metadata = {
  title: 'Aperçu · Galu CMS',
  robots: { index: false, follow: false },
}

export default function PreviewLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  )
}
