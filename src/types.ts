export interface Stammdaten {
  id: number // fest 1, es gibt nur einen Datensatz
  name: string
  geburtsdatum: string
  medikament: string
}

export type Harndrang = '+' | '++'
export type HoseZustand = 'feucht' | 'nass'
export type Mengeneinheit = 'ml' | 'g'
export type BettZustand = 'trocken' | 'nass'

export interface Tag {
  id?: number
  datum: string // YYYY-MM-DD
  bettNachtZustand?: BettZustand
  windelNachts?: boolean
}

export interface Eintrag {
  id?: number
  tagId: number
  uhrzeit: string // HH:mm
  trinkmengeMl?: number
  harndrang?: Harndrang
  hose?: HoseZustand
  toiletteGegangen?: boolean
  menge?: number
  mengeneinheit?: Mengeneinheit
}
