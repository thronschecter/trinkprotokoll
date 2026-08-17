import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import type { Stammdaten, Tag, Eintrag } from '../types'

export function exportTageAlsPdf(
  stammdaten: Stammdaten,
  tage: { tag: Tag; eintraege: Eintrag[] }[],
): void {
  const doc = new jsPDF()

  doc.setFontSize(16)
  doc.text('Miktionsprotokoll', 14, 16)

  doc.setFontSize(10)
  doc.text(`Name: ${stammdaten.name || '-'}`, 14, 24)
  doc.text(`Geburtsdatum: ${stammdaten.geburtsdatum || '-'}`, 14, 29)
  doc.text(`Medikament / Dosierung: ${stammdaten.medikament || '-'}`, 14, 34)

  let cursorY = 42

  for (const { tag, eintraege } of tage) {
    if (cursorY > 260) {
      doc.addPage()
      cursorY = 16
    }

    doc.setFontSize(12)
    doc.text(`Tag: ${tag.datum}`, 14, cursorY)
    cursorY += 6

    const gesamtTrinkmenge = eintraege.reduce((sum, e) => sum + (e.trinkmengeMl ?? 0), 0)
    const gesamtMengeMl = eintraege
      .filter((e) => e.mengeneinheit !== 'g')
      .reduce((sum, e) => sum + (e.menge ?? 0), 0)
    const gesamtMengeG = eintraege
      .filter((e) => e.mengeneinheit === 'g')
      .reduce((sum, e) => sum + (e.menge ?? 0), 0)

    autoTable(doc, {
      startY: cursorY,
      head: [['Uhrzeit', 'Trinkmenge (ml)', 'Harndrang', 'Hose', 'Toilette', 'Harnmenge/Windelgewicht']],
      body: eintraege.map((e) => [
        e.uhrzeit,
        e.trinkmengeMl ?? '',
        e.harndrang ?? '',
        e.hose ?? '',
        e.toiletteGegangen === true ? 'ja' : e.toiletteGegangen === false ? 'nein' : '',
        e.menge != null ? `${e.menge} ${e.mengeneinheit}` : '',
      ]),
      foot: [[
        'Gesamt',
        gesamtTrinkmenge || '',
        '',
        '',
        '',
        [gesamtMengeMl ? `${gesamtMengeMl} ml` : '', gesamtMengeG ? `${gesamtMengeG} g` : '']
          .filter(Boolean)
          .join(' / '),
      ]],
      styles: { fontSize: 8 },
      headStyles: { fillColor: [200, 200, 200] },
      margin: { left: 14, right: 14 },
    })

    // @ts-expect-error lastAutoTable wird vom autoTable-Plugin zur Laufzeit ergänzt
    cursorY = doc.lastAutoTable.finalY + 6

    const bett = tag.bettNachtZustand ?? '-'
    const windel = tag.windelNachts == null ? '-' : tag.windelNachts ? 'ja' : 'nein'
    doc.setFontSize(9)
    doc.text(`Bett war heute Nacht: ${bett}    |    Windel nachts: ${windel}`, 14, cursorY)
    cursorY += 10
  }

  const dateiname =
    tage.length === 1 ? `miktionsprotokoll-${tage[0].tag.datum}.pdf` : 'miktionsprotokoll.pdf'
  doc.save(dateiname)
}
