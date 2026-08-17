import type { Eintrag } from '../types'

interface Props {
  eintraege: Eintrag[]
  onDelete: (id: number) => void
}

export function EntryList({ eintraege, onDelete }: Props) {
  const gesamtTrinkmenge = eintraege.reduce((sum, e) => sum + (e.trinkmengeMl ?? 0), 0)
  const gesamtMengeMl = eintraege
    .filter((e) => e.mengeneinheit !== 'g')
    .reduce((sum, e) => sum + (e.menge ?? 0), 0)
  const gesamtMengeG = eintraege
    .filter((e) => e.mengeneinheit === 'g')
    .reduce((sum, e) => sum + (e.menge ?? 0), 0)

  if (eintraege.length === 0) {
    return <p className="hint">Noch keine Einträge für diesen Tag.</p>
  }

  return (
    <div className="entry-list">
      <table>
        <thead>
          <tr>
            <th>Uhrzeit</th>
            <th>Trinken (ml)</th>
            <th>Harndrang</th>
            <th>Hose</th>
            <th>Toilette</th>
            <th>Menge</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {eintraege.map((e) => (
            <tr key={e.id}>
              <td>{e.uhrzeit}</td>
              <td>{e.trinkmengeMl ?? ''}</td>
              <td>{e.harndrang ?? ''}</td>
              <td>{e.hose ?? ''}</td>
              <td>{e.toiletteGegangen === true ? '🙂' : e.toiletteGegangen === false ? '🙁' : ''}</td>
              <td>{e.menge != null ? `${e.menge} ${e.mengeneinheit}` : ''}</td>
              <td>
                <button
                  className="btn-delete"
                  onClick={() => e.id != null && onDelete(e.id)}
                  aria-label="Eintrag löschen"
                >
                  ✕
                </button>
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td>Gesamt</td>
            <td>{gesamtTrinkmenge || ''}</td>
            <td colSpan={2}></td>
            <td></td>
            <td>
              {gesamtMengeMl ? `${gesamtMengeMl} ml` : ''}
              {gesamtMengeMl && gesamtMengeG ? ' / ' : ''}
              {gesamtMengeG ? `${gesamtMengeG} g` : ''}
            </td>
            <td></td>
          </tr>
        </tfoot>
      </table>
    </div>
  )
}
