import { useState } from 'react'
import { erzeugeNeuenCode, istGueltigerCode, setFamilienCode } from '../sync'

interface Props {
  onFertig: () => void
}

export function FamilienCode({ onFertig }: Props) {
  const [eingabe, setEingabe] = useState('')
  const [fehler, setFehler] = useState('')

  function neuenCodeErstellen() {
    setFamilienCode(erzeugeNeuenCode())
    onFertig()
  }

  function vorhandenenCodeUebernehmen() {
    if (!istGueltigerCode(eingabe)) {
      setFehler('Der Code sieht nicht vollständig aus. Bitte vollständig kopieren.')
      return
    }
    setFamilienCode(eingabe.trim())
    onFertig()
  }

  return (
    <div className="screen">
      <h1>Willkommen</h1>
      <p className="hint">
        Diese App teilt die Daten zwischen den Geräten der Betreuungspersonen über einen
        gemeinsamen Familien-Code. Beim ersten Gerät wird ein neuer Code erzeugt, auf jedem
        weiteren Gerät wird derselbe Code eingegeben.
      </p>

      <h2>Erstes Gerät</h2>
      <button className="btn-primary" onClick={neuenCodeErstellen}>
        Neuen Familien-Code erstellen
      </button>

      <h2>Weiteres Gerät</h2>
      <label className="field">
        <span>Familien-Code von der anderen Person eingeben</span>
        <input
          value={eingabe}
          onChange={(e) => {
            setEingabe(e.target.value)
            setFehler('')
          }}
          placeholder="Familien-Code einfügen"
        />
      </label>
      {fehler && <p className="hint">{fehler}</p>}
      <button className="btn-secondary" onClick={vorhandenenCodeUebernehmen}>
        Code übernehmen
      </button>
    </div>
  )
}
