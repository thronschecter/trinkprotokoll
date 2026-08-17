import Dexie, { type Table } from 'dexie'
import type { Stammdaten, Tag, Eintrag } from './types'

class TrinkprotokollDB extends Dexie {
  stammdaten!: Table<Stammdaten, number>
  tage!: Table<Tag, number>
  eintraege!: Table<Eintrag, number>

  constructor() {
    super('trinkprotokoll')
    this.version(1).stores({
      stammdaten: 'id',
      tage: '++id, datum',
      eintraege: '++id, tagId, uhrzeit',
    })
  }
}

export const db = new TrinkprotokollDB()

export async function getStammdaten(): Promise<Stammdaten> {
  const existing = await db.stammdaten.get(1)
  if (existing) return existing
  const leer: Stammdaten = { id: 1, name: '', geburtsdatum: '', medikament: '' }
  await db.stammdaten.put(leer)
  return leer
}

export async function saveStammdaten(data: Omit<Stammdaten, 'id'>): Promise<void> {
  await db.stammdaten.put({ ...data, id: 1 })
}

export async function getTage(): Promise<Tag[]> {
  return db.tage.orderBy('datum').reverse().toArray()
}

export async function getOrCreateTag(datum: string): Promise<Tag> {
  const existing = await db.tage.where('datum').equals(datum).first()
  if (existing) return existing
  const id = await db.tage.add({ datum })
  return { id: id as number, datum }
}

export async function updateTag(tag: Tag): Promise<void> {
  if (tag.id == null) return
  await db.tage.update(tag.id, tag)
}

export async function deleteTag(tagId: number): Promise<void> {
  await db.transaction('rw', db.tage, db.eintraege, async () => {
    await db.eintraege.where('tagId').equals(tagId).delete()
    await db.tage.delete(tagId)
  })
}

export async function getEintraege(tagId: number): Promise<Eintrag[]> {
  return db.eintraege.where('tagId').equals(tagId).sortBy('uhrzeit')
}

export async function addEintrag(eintrag: Eintrag): Promise<number> {
  return db.eintraege.add(eintrag) as unknown as Promise<number>
}

export async function updateEintrag(eintrag: Eintrag): Promise<void> {
  if (eintrag.id == null) return
  await db.eintraege.update(eintrag.id, eintrag)
}

export async function deleteEintrag(id: number): Promise<void> {
  await db.eintraege.delete(id)
}

interface Backup {
  stammdaten: Stammdaten[]
  tage: Tag[]
  eintraege: Eintrag[]
}

export async function exportAlleDaten(): Promise<Backup> {
  const [stammdaten, tage, eintraege] = await Promise.all([
    db.stammdaten.toArray(),
    db.tage.toArray(),
    db.eintraege.toArray(),
  ])
  return { stammdaten, tage, eintraege }
}

export async function importAlleDaten(backup: Backup): Promise<void> {
  await db.transaction('rw', db.stammdaten, db.tage, db.eintraege, async () => {
    await Promise.all([db.stammdaten.clear(), db.tage.clear(), db.eintraege.clear()])
    await db.stammdaten.bulkAdd(backup.stammdaten)
    await db.tage.bulkAdd(backup.tage)
    await db.eintraege.bulkAdd(backup.eintraege)
  })
}
