import { useEffect, useState } from 'react'
import type { BettZustand, Eintrag, Tag } from '../types'
import { addEintrag, deleteEintrag, subscribeEintraege, updateTag } from '../db'
import { EntryForm } from '../components/EntryForm'
import { EntryList } from '../components/EntryList'

interface Props {
  tag: Tag
  onZurueck: () => void
  onTagGeaendert: (tag: Tag) => void
}

export function TagDetail({ tag, onZurueck, onTagGeaendert }: Props) {
  const [eintraege, setEintraege] = useState<Eintrag[]>([])

  useEffect(() => {
    const unsubscribe = subscribeEintraege(tag.id, setEintraege)
    return unsubscribe
  }, [tag.id])

  async function hinzufuegen(neu: Eintrag) {
    await addEintrag(neu)
  }

  async function loeschen(id: string) {
    await deleteEintrag(tag.id, id)
  }

  async function bettChange(bettNachtZustand: BettZustand) {
    const aktualisiert = { ...tag, bettNachtZustand }
    await updateTag(aktualisiert)
    onTagGeaendert(aktualisiert)
  }

  async function windelChange(windelNachts: boolean) {
    const aktualisiert = { ...tag, windelNachts }
    await updateTag(aktualisiert)
    onTagGeaendert(aktualisiert)
  }

  return (
    <div className="screen">
      <button className="btn-back" onClick={onZurueck}>
        ← Zurück
      </button>
      <h1>{tag.datum}</h1>

      <EntryForm tagId={tag.id} onAdd={hinzufuegen} />

      <h2>Einträge</h2>
      <EntryList eintraege={eintraege} onDelete={loeschen} />

      <h2>Nacht</h2>
      <div className="field">
        <span>Mein Bett war heute Nacht</span>
        <div className="toggle-group">
          {(['trocken', 'nass'] as const).map((v) => (
            <button
              key={v}
              type="button"
              className={tag.bettNachtZustand === v ? 'toggle active' : 'toggle'}
              onClick={() => bettChange(v)}
            >
              {v}
            </button>
          ))}
        </div>
      </div>
      <div className="field">
        <span>Ich trage nachts eine Windel</span>
        <div className="toggle-group">
          <button
            type="button"
            className={tag.windelNachts === true ? 'toggle active' : 'toggle'}
            onClick={() => windelChange(true)}
          >
            ja
          </button>
          <button
            type="button"
            className={tag.windelNachts === false ? 'toggle active' : 'toggle'}
            onClick={() => windelChange(false)}
          >
            nein
          </button>
        </div>
      </div>
    </div>
  )
}
