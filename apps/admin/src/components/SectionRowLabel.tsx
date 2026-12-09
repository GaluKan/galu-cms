'use client'

import { useRowLabel } from '@payloadcms/ui'

type SectionData = { name?: string | null; columns?: unknown[] | null }

export const SectionRowLabel = () => {
  const { data, rowNumber } = useRowLabel<SectionData>()
  const n = data?.columns?.length ?? 0
  const name = data?.name?.trim()
  return (
    <span>
      {name || `Section ${(rowNumber ?? 0) + 1}`} · {n} colonne{n > 1 ? 's' : ''}
    </span>
  )
}
