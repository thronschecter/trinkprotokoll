import { useEffect, useRef, useState } from 'react'
import { exportAlleDaten, getStammdaten, importAlleDaten, saveStammdaten } from '../db'
import { getFamilienCode } from '../sync'

interface Props {
  onDone: () => void
}

export function Stammdaten({ onDone }: Props) {
  const [name, setName] = useState('')
  const [geburtsdatum, setGeburtsdatum] = useState('')
  const [medikament, setMedikament] = useState('')
  const [geladen, setGeladen] = useState(false)
  const importInputRef = useRef<HTMLInputElement>(null)
  const [kopiert, setKopiert] = useState(false)
  const familienCode = getFamilienCode() ?? ''

  useEffect(() => {
    getStammdaten().then((s) => {
      setName(s.name)
      setGeburtsdatum(s.geburtsdatum)
      setMedikament(s.medikament)
      setGeladen(true)
    })
  }, [])

  async function speichern() {
    await saveStammdaten({ name, geburtsdatum, medikament })
    onDone()
  }

  async function backupExportieren() {
    const daten = await exportAlleDaten()
    const blob = new Blob([JSON.stringify(daten, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `trinkprotokoll-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  async function backupImportieren(datei: File) {
    const text = await datei.text()
    const daten = JSON.parse(text)
    if (!confirm('Bestehende Daten auf diesem Gerät werden durch das Backup ersetzt. Fortfahren?')) {
      return
    }
    await importAlleDaten(daten)
    const s = await getStammdaten()
    setName(s.name)
    setGeburtsdatum(s.geburtsdatum)
    setMedikament(s.medikament)
  }

  async function codeKopieren() {
    await navigator.clipboard.writeText(familienCode)
    setKopiert(true)
    setTimeout(() => setKopiert(false), 2000)
  }

  if (!geladen) return null

  return (
    <div className="screen">
      <h1>Stammdaten</h1>
      <label className="field">
        <span>Name</span>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" />
      </label>
      <label className="field">
        <span>Geburtsdatum</span>
        <input
          type="date"
          value={geburtsdatum}
          onChange={(e) => setGeburtsdatum(e.target.value)}
        />
      </label>
      <label className="field">
        <span>Medikament / Dosierung</span>
        <input
          value={medikament}
          onChange={(e) => setMedikament(e.target.value)}
          placeholder="Medikament / Dosierung"
        />
      </label>
      <button className="btn-primary" onClick={speichern}>
        Speichern
      </button>

      <h2>Familien-Code</h2>
      <p className="hint">
        Gib diesen Code auf einem weiteren Gerät ein, damit dort dieselben Daten erscheinen.
      </p>
      <div className="field">
        <span>Dein Familien-Code</span>
        <div className="menge-row">
          <input value={familienCode} readOnly />
          <button className="btn-secondary" onClick={codeKopieren}>
            {kopiert ? 'Kopiert ✓' : 'Kopieren'}
          </button>
        </div>
      </div>

      <h2>Backup</h2>
      <p className="hint">
        Die Daten werden automatisch zwischen allen Geräten mit demselben Familien-Code
        synchronisiert. Zusätzlich können sie als Datei exportiert und auf einem neuen Familien-Code
        wieder importiert werden.
      </p>
      <button className="btn-secondary" onClick={backupExportieren}>
        Backup exportieren
      </button>
      <button className="btn-secondary" onClick={() => importInputRef.current?.click()}>
        Backup importieren
      </button>
      <input
        ref={importInputRef}
        type="file"
        accept="application/json"
        style={{ display: 'none' }}
        onChange={(e) => {
          const datei = e.target.files?.[0]
          if (datei) backupImportieren(datei)
          e.target.value = ''
        }}
      />
    </div>
  )
}
