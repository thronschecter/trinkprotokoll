import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  addDoc,
  updateDoc,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore'
import { db as firestore } from './firebase'
import { getFamilienCode } from './sync'
import type { Stammdaten, Tag, Eintrag } from './types'

function code(): string {
  const c = getFamilienCode()
  if (!c) throw new Error('Kein Familien-Code gesetzt')
  return c
}

// Firestore lehnt `undefined`-Feldwerte ab; optionale Formularfelder kommen aber als undefined an.
function ohneUndefined<T extends object>(obj: T): Partial<T> {
  return Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined)) as Partial<T>
}

const stammdatenDoc = () => doc(firestore, 'families', code(), 'stammdaten', 'info')
const tageCol = () => collection(firestore, 'families', code(), 'tage')
const tagDoc = (tagId: string) => doc(firestore, 'families', code(), 'tage', tagId)
const eintraegeCol = (tagId: string) => collection(firestore, 'families', code(), 'tage', tagId, 'eintraege')
const eintragDoc = (tagId: string, id: string) =>
  doc(firestore, 'families', code(), 'tage', tagId, 'eintraege', id)

export async function getStammdaten(): Promise<Stammdaten> {
  const snap = await getDoc(stammdatenDoc())
  if (snap.exists()) return snap.data() as Stammdaten
  return { name: '', geburtsdatum: '', medikament: '' }
}

export async function saveStammdaten(data: Stammdaten): Promise<void> {
  await setDoc(stammdatenDoc(), data)
}

export function subscribeTage(callback: (tage: Tag[]) => void): Unsubscribe {
  const q = query(tageCol(), orderBy('datum', 'desc'))
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Tag, 'id'>) })))
  })
}

export async function getTage(): Promise<Tag[]> {
  const snap = await getDocs(query(tageCol(), orderBy('datum', 'desc')))
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Tag, 'id'>) }))
}

export async function getOrCreateTag(datum: string): Promise<Tag> {
  const ref = tagDoc(datum)
  const snap = await getDoc(ref)
  if (snap.exists()) return { id: snap.id, ...(snap.data() as Omit<Tag, 'id'>) }
  const tag: Omit<Tag, 'id'> = { datum }
  await setDoc(ref, tag)
  return { id: datum, ...tag }
}

export async function updateTag(tag: Tag): Promise<void> {
  const { id, ...data } = tag
  await setDoc(tagDoc(id), ohneUndefined(data), { merge: true })
}

export async function deleteTag(tagId: string): Promise<void> {
  const eintraegeSnap = await getDocs(eintraegeCol(tagId))
  const batch = writeBatch(firestore)
  eintraegeSnap.docs.forEach((d) => batch.delete(d.ref))
  batch.delete(tagDoc(tagId))
  await batch.commit()
}

export function subscribeEintraege(tagId: string, callback: (eintraege: Eintrag[]) => void): Unsubscribe {
  const q = query(eintraegeCol(tagId), orderBy('uhrzeit'))
  return onSnapshot(q, (snap) => {
    callback(snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Eintrag, 'id'>) })))
  })
}

export async function getEintraege(tagId: string): Promise<Eintrag[]> {
  const snap = await getDocs(query(eintraegeCol(tagId), orderBy('uhrzeit')))
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Eintrag, 'id'>) }))
}

export async function addEintrag(eintrag: Eintrag): Promise<void> {
  const { tagId, ...data } = eintrag
  await addDoc(eintraegeCol(tagId), ohneUndefined(data))
}

export async function updateEintrag(eintrag: Eintrag): Promise<void> {
  if (!eintrag.id) return
  const { id, tagId, ...data } = eintrag
  await updateDoc(eintragDoc(tagId, id), ohneUndefined(data))
}

export async function deleteEintrag(tagId: string, id: string): Promise<void> {
  await deleteDoc(eintragDoc(tagId, id))
}

interface Backup {
  stammdaten: Stammdaten
  tage: (Tag & { eintraege: Eintrag[] })[]
}

export async function exportAlleDaten(): Promise<Backup> {
  const stammdaten = await getStammdaten()
  const tage = await getTage()
  const tageMitEintraegen = await Promise.all(
    tage.map(async (tag) => ({ ...tag, eintraege: await getEintraege(tag.id) })),
  )
  return { stammdaten, tage: tageMitEintraegen }
}

export async function importAlleDaten(backup: Backup): Promise<void> {
  await saveStammdaten(backup.stammdaten)
  for (const { id, eintraege, ...tagData } of backup.tage) {
    await setDoc(tagDoc(id), ohneUndefined(tagData), { merge: true })
    for (const { id: _eintragId, tagId: _tagId, ...eintragData } of eintraege) {
      await addDoc(eintraegeCol(id), ohneUndefined(eintragData))
    }
  }
}
