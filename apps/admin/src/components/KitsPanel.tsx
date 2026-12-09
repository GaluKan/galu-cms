'use client'

import { Button, CheckboxInput, toast, useAuth } from '@payloadcms/ui'
import { useEffect, useState } from 'react'

type KitInfo = { id: string; name: string; description: string; pages: string[] }

/** Carte « Kits de démarrage » sur le tableau de bord (administrateurs). */
export const KitsPanel = () => {
  const { user } = useAuth()
  const [kits, setKits] = useState<KitInfo[]>([])
  const [busy, setBusy] = useState<string | null>(null)
  const [replace, setReplace] = useState(false)
  const isAdmin = (user as { role?: string } | null)?.role === 'admin'

  useEffect(() => {
    if (!isAdmin) return
    fetch('/api/kits', { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : { kits: [] }))
      .then((b) => setKits(b.kits ?? []))
      .catch(() => undefined)
  }, [isAdmin])

  if (!isAdmin || kits.length === 0) return null

  const importKit = async (kit: KitInfo) => {
    const warn = replace
      ? `Importer « ${kit.name} » et REMPLACER les pages qui ont la même adresse ?`
      : `Importer « ${kit.name} » ? Le thème, l’en-tête, le pied de page et les réglages du site seront remplacés par ceux du kit.`
    if (!window.confirm(warn)) return
    setBusy(kit.id)
    try {
      const res = await fetch(`/api/kits/${kit.id}/import`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ replace }),
      })
      const body = await res.json().catch(() => ({}))
      if (res.ok) {
        toast.success(body.message ?? 'Kit importé.', { duration: 8000 })
        setTimeout(() => (window.location.href = '/admin/collections/pages'), 1200)
      } else {
        toast.error(body.error ?? 'L’import a échoué.', { duration: 15000 })
      }
    } finally {
      setBusy(null)
    }
  }

  return (
    <div style={{ marginBottom: 32, padding: 24, border: '1px solid var(--theme-elevation-150)', borderRadius: 8 }}>
      <h2 style={{ margin: '0 0 4px' }}>Kits de démarrage</h2>
      <p style={{ margin: '0 0 16px', color: 'var(--theme-elevation-600)' }}>
        Un site complet en un clic, à personnaliser ensuite (tout ce qui est entre [crochets] est à remplacer).
      </p>
      {kits.map((kit) => (
        <div key={kit.id} style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap', marginBottom: 12 }}>
          <div style={{ flex: '1 1 320px' }}>
            <strong>{kit.name}</strong>
            <div style={{ fontSize: 13, color: 'var(--theme-elevation-600)' }}>{kit.description}</div>
            <div style={{ fontSize: 12, color: 'var(--theme-elevation-500)', marginTop: 4 }}>Pages : {kit.pages.join(' · ')}</div>
          </div>
          <Button buttonStyle="primary" margin={false} disabled={busy !== null} onClick={() => importKit(kit)}>
            {busy === kit.id ? 'Import en cours…' : 'Importer ce kit'}
          </Button>
        </div>
      ))}
      <CheckboxInput
        checked={replace}
        onToggle={() => setReplace((v) => !v)}
        label="Remplacer les pages existantes qui ont la même adresse"
      />
    </div>
  )
}
