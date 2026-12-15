'use client'

import { Button, toast, useAuth } from '@payloadcms/ui'
import { useCallback, useEffect, useState } from 'react'

type Status = { result?: 'success' | 'error'; at?: string; message?: string; url?: string } | null

/** Bouton « Publier le site », en haut de toutes les pages de l'admin. */
export const PublishButton = () => {
  const { user } = useAuth()
  const [busy, setBusy] = useState(false)
  const [target, setTarget] = useState<string>('')
  const [last, setLast] = useState<Status>(null)

  const refresh = useCallback(async () => {
    const res = await fetch('/api/publish/status', { credentials: 'include' })
    if (res.ok) {
      const body = await res.json()
      setTarget(body.targetLabel ?? '')
      setLast(body.status ?? null)
    }
  }, [])

  useEffect(() => {
    if (user) void refresh()
  }, [user, refresh])

  if (!user) return null

  const publish = async () => {
    setBusy(true)
    const pending = toast.loading('Publication du site en cours…')
    try {
      const res = await fetch('/api/publish', { method: 'POST', credentials: 'include' })
      const body = await res.json().catch(() => ({}))
      toast.dismiss(pending)
      if (res.ok && body.download) {
        toast.success(body.message)
        window.location.href = body.download
      } else if (res.ok) {
        toast.success(body.message ?? 'Site publié.', {
          action: body.url ? { label: 'Voir le site', onClick: () => window.open(body.url, '_blank', 'noopener') } : undefined,
          duration: 10_000,
        })
      } else {
        toast.error(body.error ?? 'La publication a échoué.', { duration: 15_000 })
      }
    } catch {
      toast.dismiss(pending)
      toast.error('Impossible de joindre le serveur.')
    } finally {
      setBusy(false)
      void refresh()
    }
  }

  const when = last?.at ? new Date(last.at).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }) : ''
  const title = last?.at
    ? `Dernière publication : ${when} (${last.result === 'success' ? 'réussie' : 'échec'})${target ? ` · destination : ${target}` : ''}`
    : target
      ? `Destination : ${target}`
      : undefined

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      {last?.result === 'error' && (
        <span title={last.message} style={{ color: 'var(--theme-error-500)', fontSize: 13 }}>
          ⚠ Dernière publication échouée
        </span>
      )}
      <Button buttonStyle="primary" size="small" margin={false} disabled={busy} onClick={publish} tooltip={title}>
        {busy ? 'Publication…' : 'Publier le site'}
      </Button>
      <a
        href="/site/index.html"
        target="_blank"
        rel="noopener"
        title="Voir le site complet tel qu’il sera publié (brouillons compris)"
        style={{ fontSize: 13, whiteSpace: 'nowrap' }}
      >
        Voir le site
      </a>
      <a href="/api/publish/zip" title="Télécharger le site en ZIP" style={{ fontSize: 13 }}>
        ZIP
      </a>
    </div>
  )
}
