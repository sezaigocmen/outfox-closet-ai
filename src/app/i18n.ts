/**
 * İki dil tek yerde: anahtar Türkçe metnin kendisi.
 * dict.json  → metinler_tr_en.csv'den (tasarımdaki 579 metin)
 * extra.ts   → prototipe eklenen metinler
 */
import dict from './dict.json'
import { extra } from './extra'
import { useApp } from './store'

export type Lang = 'tr' | 'en'
const EN: Record<string, string> = { ...(dict as Record<string, string>), ...extra }

export function tr(lang: Lang, key: string, v?: Record<string, string | number>) {
  let s = lang === 'en' ? (EN[key] ?? key) : key
  if (lang === 'en' && v?.n === 1) s = EN[key + '#1'] ?? s
  if (v) for (const k in v) s = s.replaceAll(`{${k}}`, String(v[k]))
  return s
}
export type T = (key: string, v?: Record<string, string | number>) => string
export function useT(): T {
  const lang = useApp((s) => s.lang)
  return (k, v) => tr(lang, k, v)
}
export const now = (key: string, v?: Record<string, string | number>) => tr(useApp.getState().lang, key, v)

/* ── Tarih: demo haftası 7–13 Aralık 2026, bugün 9 Aralık Çarşamba ── */
export const TODAY = 9
const date = (d: number) => new Date(2026, 11, d)
/** d: Aralık günü. 0 ve eksi sayılar önceki aylara düşer. */
export const longDate = (l: Lang, d: number) => date(d).toLocaleDateString(l === 'tr' ? 'tr-TR' : 'en-GB', { day: 'numeric', month: 'long', weekday: 'long' })
export const dayName = (l: Lang, d: number) => date(d).toLocaleDateString(l === 'tr' ? 'tr-TR' : 'en-GB', { weekday: 'long' })
export const SHORT = { tr: ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'], en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] }
export const shortDay = (l: Lang, d: number) => SHORT[l][d % 7]
