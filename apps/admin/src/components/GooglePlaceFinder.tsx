'use client'

import { Button, toast, useField, useFormModified } from '@payloadcms/ui'
import { useState } from 'react'

type Place = { id: string; name: string; address: string; rating?: number; count?: number }

/** Recherche de l'établissement sur Google, puis bouton pour tester la récupération des avis. */
export const GooglePlaceFinder = () => {
  const placeId = useField<string>({ path: 'placeId' })
  const placeName = useField<string>({ path: 'placeName' })
  const modified = useFormModified()
  const [q, setQ] = useState('')
  const [places, setPlaces] = useState<Place[]>([])
  const [busy, setBusy] = useState(false)

  const search = async () => {
    if (modified) {
      toast.info('Enregistre d’abord la clé API, puis lance la recherche.')
      return
    }
    setBusy(true)
    try {
      const res = await fetch(`/api/google-reviews/search?q=${encodeURIComponent(q)}`, { credentials: 'include' })
      const body = await res.json()
      if (!res.ok) toast.error(body.error ?? 'Recherche impossible.')
      else {
        setPlaces(body.places ?? [])
        if (!body.places?.length) toast.info('Aucun établissement trouvé : ajoute la ville au nom.')
      }
    } finally {
      setBusy(false)
    }
  }

  const refresh = async () => {
    if (modified) {
      toast.info('Enregistre d’abord tes changements.')
      return
    }
    setBusy(true)
    try {
      const res = await fetch('/api/google-reviews/refresh', { method: 'POST', credentials: 'include' })
      const body = await res.json()
      if (res.ok) toast.success(body.message, { duration: 8000 })
      else toast.error(body.error ?? 'Récupération impossible.', { duration: 12000 })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div style={{ margin: '8px 0 24px', padding: 16, border: '1px solid var(--theme-elevation-150)', borderRadius: 8 }}>
      <strong>Trouver mon établissement sur Google</strong>
      <p style={{ margin: '4px 0 12px', fontSize: 13, color: 'var(--theme-elevation-600)' }}>
        Tape le nom de ton entreprise et ta ville, comme sur Google Maps.
      </p>
      <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
        <div style={{ flex: 1 }}>
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                if (q.trim().length >= 3) void search()
              }
            }}
            placeholder="Ex. : Mon entreprise informatique, Ma ville"
            aria-label="Nom de l’établissement"
            style={{
              width: '100%',
              height: 40,
              padding: '0 12px',
              borderRadius: 4,
              border: '1px solid var(--theme-elevation-150)',
              background: 'var(--theme-input-bg)',
              color: 'var(--theme-elevation-800)',
              font: 'inherit',
            }}
          />
        </div>
        <Button buttonStyle="secondary" margin={false} disabled={busy || q.trim().length < 3} onClick={search}>
          Rechercher
        </Button>
      </div>
      {places.length > 0 && (
        <ul style={{ listStyle: 'none', padding: 0, margin: '12px 0 0' }}>
          {places.map((p) => (
            <li key={p.id} style={{ display: 'flex', gap: 12, alignItems: 'center', padding: '8px 0', borderTop: '1px solid var(--theme-elevation-100)' }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600 }}>{p.name}</div>
                <div style={{ fontSize: 12, color: 'var(--theme-elevation-600)' }}>
                  {p.address}
                  {p.rating ? ` · ${p.rating} ★ (${p.count ?? 0} avis)` : ''}
                </div>
              </div>
              <Button
                buttonStyle={placeId.value === p.id ? 'primary' : 'secondary'}
                size="small"
                margin={false}
                onClick={() => {
                  placeId.setValue(p.id)
                  placeName.setValue(p.name)
                  toast.success(`« ${p.name} » choisi. Clique sur Enregistrer.`)
                }}
              >
                {placeId.value === p.id ? 'Choisi' : 'Choisir'}
              </Button>
            </li>
          ))}
        </ul>
      )}
      <div style={{ marginTop: 12 }}>
        <Button buttonStyle="secondary" size="small" margin={false} disabled={busy || !placeId.value} onClick={refresh}>
          Récupérer les avis maintenant
        </Button>
      </div>
    </div>
  )
}
