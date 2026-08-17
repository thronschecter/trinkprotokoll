import { useEffect, useState } from 'react'
import type { Tag } from '../types'
import { deleteTag, getEintraege, getOrCreateTag, getStammdaten, getTage } from '../db'

interface Props {
  onTagOeffnen: (tag: Tag) => void
  onStammdatenOeffnen: () => void
}

function heuteAlsDatum(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate(),
  ).padStart(2, '0')}`
}

export function TagesUebersicht({ onTagOeffnen, onStammdatenOeffnen }: Props) {
  const [tage, setTage] = useState<Tag[]>([])
  const [exportiert, setExportiert] = useState(false)

  async function neuLaden() {
    setTage(await getTage())
  }

  useEffect(() => {
    neuLaden()
  }, [])

  async function neuerTag() {
    const tag = await getOrCreateTag(heuteAlsDatum())
    await neuLaden()
    onTagOeffnen(tag)
  }

  async function loeschen(tagId: number) {
    if (!confirm('Diesen Tag inklusive aller Einträge löschen?')) return
    await deleteTag(tagId)
    await neuLaden()
  }

  async function alleExportieren() {
    setExportiert(true)
    try {
      const { exportTageAlsPdf } = await import('../pdf/exportTag')
      const stammdaten = await getStammdaten()
      const daten = await Promise.all(
        tage.map(async (tag) => ({ tag, eintraege: await getEintraege(tag.id!) })),
      )
      exportTageAlsPdf(stammdaten, daten)
    } finally {
      setExportiert(false)
    }
  }

  return (
    <div className="screen">
      <div className="header-row">
        <h1>Trinkprotokoll</h1>
        <button className="btn-link" onClick={onStammdatenOeffnen}>
          Stammdaten
        </button>
      </div>

      <button className="btn-primary" onClick={neuerTag}>
        + Neuer Tag
      </button>

      {tage.length === 0 ? (
        <p className="hint">Noch keine Tage erfasst.</p>
      ) : (
        <ul className="tag-list">
          {tage.map((tag) => (
            <li key={tag.id} className="tag-list-item">
              <button className="tag-list-button" onClick={() => onTagOeffnen(tag)}>
                {tag.datum}
              </button>
              <button
                className="btn-delete"
                onClick={() => tag.id != null && loeschen(tag.id)}
                aria-label="Tag löschen"
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}

      {tage.length > 0 && (
        <button className="btn-secondary" disabled={exportiert} onClick={alleExportieren}>
          {exportiert ? 'Erzeuge PDF…' : 'Als PDF exportieren'}
        </button>
      )}
    </div>
  )
}
