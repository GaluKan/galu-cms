import React from 'react'
import { galuCss } from '@galu-cms/render'

export const metadata = {
  title: 'Aperçu · Galu CMS',
  robots: { index: false, follow: false },
}

export default function PreviewLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <head>
        <style dangerouslySetInnerHTML={{ __html: galuCss }} />
      </head>
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  )
}
