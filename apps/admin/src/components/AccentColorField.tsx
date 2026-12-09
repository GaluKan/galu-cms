'use client'

import { FieldLabel, useField } from '@payloadcms/ui'
import type { TextFieldClientComponent } from 'payload'

import { ACCENT_PALETTE } from '../fields/adminUi'

/** Choix de la couleur d'accent : 8 pastilles + sélecteur libre. */
export const AccentColorField: TextFieldClientComponent = ({ field, path }) => {
  const { value, setValue } = useField<string>({ path: path ?? field.name })
  const current = (value || '').toLowerCase()

  return (
    <div className="field-type" style={{ marginBottom: 24 }}>
      <FieldLabel label={field.label} path={path} />
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10, marginTop: 8 }}>
        <button
          type="button"
          onClick={() => setValue('')}
          title="Par défaut"
          aria-pressed={!current}
          style={{
            height: 34,
            padding: '0 12px',
            borderRadius: 17,
            cursor: 'pointer',
            background: 'var(--theme-elevation-50)',
            color: 'var(--theme-elevation-800)',
            border: !current ? '2px solid var(--theme-elevation-800)' : '1px solid var(--theme-elevation-200)',
          }}
        >
          Par défaut
        </button>
        {ACCENT_PALETTE.map((c) => {
          const selected = current === c.value
          return (
            <button
              key={c.value}
              type="button"
              title={c.name}
              aria-label={c.name}
              aria-pressed={selected}
              onClick={() => setValue(c.value)}
              style={{
                width: 34,
                height: 34,
                borderRadius: '50%',
                cursor: 'pointer',
                background: c.value,
                border: '2px solid var(--theme-bg)',
                boxShadow: selected ? `0 0 0 3px ${c.value}` : '0 0 0 1px var(--theme-elevation-200)',
              }}
            />
          )
        })}
        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginLeft: 8, cursor: 'pointer' }}>
          <input
            type="color"
            value={/^#[0-9a-f]{6}$/.test(current) ? current : '#2563eb'}
            onChange={(e) => setValue(e.target.value)}
            aria-label="Couleur libre"
            style={{ width: 40, height: 34, padding: 0, border: 'none', background: 'none', cursor: 'pointer' }}
          />
          <span style={{ fontSize: 13, color: 'var(--theme-elevation-600)' }}>
            Couleur libre{current ? ` : ${current}` : ''}
          </span>
        </label>
      </div>
    </div>
  )
}
