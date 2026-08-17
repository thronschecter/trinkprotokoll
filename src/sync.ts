const STORAGE_KEY = 'familienCode'
const MIN_LAENGE = 20

export function getFamilienCode(): string | null {
  return localStorage.getItem(STORAGE_KEY)
}

export function setFamilienCode(code: string): void {
  localStorage.setItem(STORAGE_KEY, code)
}

export function erzeugeNeuenCode(): string {
  return crypto.randomUUID().replace(/-/g, '')
}

export function istGueltigerCode(code: string): boolean {
  return code.trim().length >= MIN_LAENGE
}
