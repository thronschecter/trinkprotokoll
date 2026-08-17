export interface Stammdaten {
  name: string
  geburtsdatum: string
  medikament: string
}

export type Harndrang = '+' | '++'
export type HoseZustand = 'feucht' | 'nass'
export type Mengeneinheit = 'ml' | 'g'
export type BettZustand = 'trocken' | 'nass'

export interface Tag {
  id: string // Datum, YYYY-MM-DD, dient als Firestore-Dokument-ID
  datum: string
  bettNachtZustand?: BettZustand
  windelNachts?: boolean
}

export interface Eintrag {
  id?: string
  tagId: string
  uhrzeit: string // HH:mm
  trinkmengeMl?: number
  harndrang?: Harndrang
  hose?: HoseZustand
  toiletteGegangen?: boolean
  menge?: number
  mengeneinheit?: Mengeneinheit
}
