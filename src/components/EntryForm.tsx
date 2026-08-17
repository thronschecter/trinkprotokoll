import { useState } from 'react'
import type { Eintrag, Harndrang, HoseZustand, Mengeneinheit } from '../types'

interface Props {
  tagId: number
  onAdd: (eintrag: Eintrag) => void
}

function jetztAlsUhrzeit(): string {
  const now = new Date()
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
}

export function EntryForm({ tagId, onAdd }: Props) {
  const [uhrzeit, setUhrzeit] = useState(jetztAlsUhrzeit())
  const [trinkmengeMl, setTrinkmengeMl] = useState('')
  const [harndrang, setHarndrang] = useState<Harndrang | undefined>()
  const [hose, setHose] = useState<HoseZustand | undefined>()
  const [toiletteGegangen, setToiletteGegangen] = useState<boolean | undefined>()
  const [menge, setMenge] = useState('')
  const [mengeneinheit, setMengeneinheit] = useState<Mengeneinheit>('ml')

  function speichern() {
    onAdd({
      tagId,
      uhrzeit,
      trinkmengeMl: trinkmengeMl ? Number(trinkmengeMl) : undefined,
      harndrang,
      hose,
      toiletteGegangen,
      menge: menge ? Number(menge) : undefined,
      mengeneinheit,
    })
    // Formular zurücksetzen, Uhrzeit neu vorbelegen für den nächsten Eintrag
    setUhrzeit(jetztAlsUhrzeit())
    setTrinkmengeMl('')
    setHarndrang(undefined)
    setHose(undefined)
    setToiletteGegangen(undefined)
    setMenge('')
    setMengeneinheit('ml')
  }

  return (
    <div className="entry-form">
      <label className="field">
        <span>Uhrzeit</span>
        <input type="time" value={uhrzeit} onChange={(e) => setUhrzeit(e.target.value)} />
      </label>

      <label className="field">
        <span>Trinkmenge in ml</span>
        <input
          type="number"
          inputMode="numeric"
          value={trinkmengeMl}
          onChange={(e) => setTrinkmengeMl(e.target.value)}
          placeholder="ml"
        />
      </label>

      <div className="field">
        <span>Harndrang</span>
        <div className="toggle-group">
          {(['+', '++'] as const).map((v) => (
            <button
              key={v}
              type="button"
              className={harndrang === v ? 'toggle active' : 'toggle'}
              onClick={() => setHarndrang(harndrang === v ? undefined : v)}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      <div className="field">
        <span>Hose</span>
        <div className="toggle-group">
          {(['feucht', 'nass'] as const).map((v) => (
            <button
              key={v}
              type="button"
              className={hose === v ? 'toggle active' : 'toggle'}
              onClick={() => setHose(hose === v ? undefined : v)}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      <div className="field">
        <span>Zur Toilette gegangen</span>
        <div className="toggle-group">
          <button
            type="button"
            className={toiletteGegangen === true ? 'toggle active' : 'toggle'}
            onClick={() => setToiletteGegangen(toiletteGegangen === true ? undefined : true)}
          >
            🙂 ja
          </button>
          <button
            type="button"
            className={toiletteGegangen === false ? 'toggle active' : 'toggle'}
            onClick={() => setToiletteGegangen(toiletteGegangen === false ? undefined : false)}
          >
            🙁 nein
          </button>
        </div>
      </div>

      <label className="field">
        <span>Harnmenge / Windelgewicht</span>
        <div className="menge-row">
          <input
            type="number"
            inputMode="numeric"
            value={menge}
            onChange={(e) => setMenge(e.target.value)}
            placeholder="Menge"
          />
          <div className="toggle-group">
            {(['ml', 'g'] as const).map((v) => (
              <button
                key={v}
                type="button"
                className={mengeneinheit === v ? 'toggle active' : 'toggle'}
                onClick={() => setMengeneinheit(v)}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
      </label>

      <button className="btn-primary" onClick={speichern}>
        Eintrag speichern
      </button>
    </div>
  )
}
