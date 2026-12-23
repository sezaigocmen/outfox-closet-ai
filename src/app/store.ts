/** Uygulama durumu: yalnızca bu tarayıcıda (localStorage) durur. Sunucu, hesap ve ödeme yok. */
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { AVOID, CURATED, G, keyOf, LOOK, nameFor, SAMPLE, suggest, TYPES, type DayType, type Look } from './data'
import type { Lang } from './i18n'

const KEY = 'outfox-demo-v1'
export type Item = { id: string; worn: number; ago: number; dirty: boolean; cat: string; color: string; season: string; clean?: boolean }
export type Saved = { id: string; ids: string[]; name: string; folder?: string }
export type Planned = { ids: string[]; name: string; type: DayType; note?: string; worn?: boolean }
export type Shot = { id: string; kind: 'try' | 'share'; ids: string[]; who: 'model' | 'photo'; scene?: 'studio' | 'street' | 'flat'; ratio?: 'story' | 'post'; retried?: boolean }
export type Answers = { goal: number; wear: number; hijab: boolean; looks: number[]; styles: string[]; dislikes: string[] }
type Phase = 'gift' | 'deck' | 'after'

const data = {
  onboarded: false,
  answers: { goal: 0, wear: 2, hijab: false, looks: [], styles: [], dislikes: [] } as Answers,
  // dolap
  items: {} as Record<string, Item>,
  closet: [] as string[],
  outfits: [] as Saved[],
  folders: ['İş', 'Hafta sonu'] as string[],
  banned: [] as string[][],
  // bugün
  dayType: 'Günlük' as DayType,
  phase: 'gift' as Phase,
  deck: [] as Look[],
  index: 0,
  shown: [] as string[],
  liked: [] as Look[],
  sel: 0,
  worn: null as Look | null,
  usePlanned: true,
  // plan (gün → kombin)
  plan: {} as Record<number, Planned>,
  planUndo: null as Record<number, Planned> | null,
  // AI
  ai: true,
  consent: false,
  plan_: 'free' as 'free' | 'trial' | 'yearly' | 'monthly',
  credits: 5,
  gift: true,
  who: null as null | 'model' | 'photo',
  model: { g: 1, h: 178, size: 3, skin: 1, hair: 0 },
  photo: false,
  shots: [] as Shot[],
  // profil
  city: null as string | null,
  gps: false,
  remind: true,
  remindAt: '20.00',
  notifyReady: true,
  backup: false,
  name: 'Deniz',
}
type Data = typeof data
type Job = { id: string; shot: Shot; state: 'run' | 'done' | 'fail'; seen: boolean }

interface App extends Data {
  lang: Lang
  /** Yalnızca oturum boyunca */
  offline: boolean
  evening: boolean
  lock: boolean
  /** Plan'da açılacak gün */
  planDay: number | null
  selecting: boolean
  job: Job | null
  set: (p: Partial<App>) => void
}
const urlLang = (): Lang | null => {
  const q = new URLSearchParams(location.search).get('lang')
  return q === 'tr' || q === 'en' ? q : null
}
const browserLang = (): Lang => {
  const q = urlLang()
  if (q) return q
  return navigator.language?.toLowerCase().startsWith('tr') ? 'tr' : 'en'
}
export const useApp = create<App>()(
  persist((set) => ({ ...data, lang: browserLang(), offline: false, evening: false, lock: false, planDay: null, selecting: false, job: null, set: (p) => set(p) }), {
    name: KEY,
    partialize: ({ offline, evening, lock, planDay, selecting, job, set, ...s }) => s,
    // Bağlantıdaki ?lang= kayıtlı dilden önce gelir
    merge: (saved, now) => ({ ...now, ...(saved as object), ...(urlLang() ? { lang: urlLang()! } : {}) }),
  }),
)
export const get = () => useApp.getState()
const set = (p: Partial<App>) => useApp.setState(p)
const uid = () => Math.random().toString(36).slice(2, 9)

const item = (id: string, fresh = false): Item => ({ id, worn: fresh ? 0 : G[id].worn, ago: fresh ? 0 : G[id].ago, dirty: false, cat: G[id].cat, color: G[id].color, season: G[id].season })
export const pool = (s: App = get()) => ({ closet: s.closet, dirty: s.closet.filter((i) => s.items[i]?.dirty), banned: s.banned.map(keyOf), avoid: s.answers.dislikes.flatMap((d) => AVOID[d] ?? []) })

/* ── Dolap ── */
export function addItems(ids: string[]) {
  const s = get()
  const add = ids.filter((i) => !s.closet.includes(i))
  set({ closet: [...add, ...s.closet], items: { ...s.items, ...Object.fromEntries(add.map((i) => [i, item(i, true)])) }, deck: [], ...(s.phase === 'deck' ? { phase: 'gift' as Phase } : {}) })
}
export function patchItem(id: string, p: Partial<Item>) {
  const s = get()
  set({ items: { ...s.items, [id]: { ...s.items[id], ...p } } })
}
export const setDirty = (ids: string[], dirty: boolean) => ids.forEach((i) => patchItem(i, { dirty }))
export function removeItems(ids: string[]) {
  const s = get()
  const gone = (l: { ids: string[] }) => l.ids.some((i) => ids.includes(i))
  const deck = s.deck.filter((l) => !gone(l))
  set({
    closet: s.closet.filter((i) => !ids.includes(i)),
    outfits: s.outfits.map((o) => ({ ...o, ids: o.ids.filter((i) => !ids.includes(i)) })).filter((o) => o.ids.length > 1),
    liked: s.liked.filter((l) => !gone(l)), sel: 0, deck, index: Math.min(s.index, deck.length),
    worn: s.worn && gone(s.worn) ? null : s.worn,
    plan: Object.fromEntries(Object.entries(s.plan).filter(([, p]) => p.worn || !gone(p))),
  })
}
export function loadSample(extra: Partial<App> = {}) {
  const items = Object.fromEntries(SAMPLE.map((i) => [i, item(i)]))
  items.pantolon_siyah.dirty = true
  const keep = get().shots
  set({
    items, closet: [...SAMPLE], answers: get().answers.styles.length ? get().answers : { goal: 0, wear: 2, hijab: false, looks: [1, 4], styles: ['Modern', 'Minimal'], dislikes: [] }, city: get().city ?? 'İstanbul', consent: true, credits: get().plan_ === 'free' ? 4 : get().credits, phase: 'gift', deck: [], index: 0, shown: [], liked: [], sel: 0, worn: null, usePlanned: true,
    outfits: [
      { id: 'o1', ids: LOOK.rain, name: 'Yağmurlu gün' },
      { id: 'o2', ids: LOOK.red, name: 'Rahat cumartesi', folder: 'Hafta sonu' },
      { id: 'o3', ids: LOOK.office, name: 'Ofis', folder: 'İş' },
      { id: 'o4', ids: LOOK.dinner, name: 'Akşam yemeği' },
    ],
    banned: [['deri_ceket_kirmizi', 'pantolon_haki_kargo'], ['kazak_yesil', 'kot_mavi_bol']],
    plan: {
      1: { ids: LOOK.cream, name: 'Krem sweatshirt', type: 'Günlük', worn: true },
      2: { ids: LOOK.navy, name: 'Lacivert kazak', type: 'İş', worn: true },
      3: { ids: LOOK.rain, name: 'Yağmurlu gün', type: 'Günlük', worn: true },
      4: { ids: LOOK.dinner, name: 'Akşam yemeği', type: 'Dışarı', worn: true },
      5: { ids: LOOK.red, name: 'Balıkçı kazak', type: 'Dışarı', worn: true },
      7: { ids: LOOK.navy, name: 'Lacivert kazak', type: 'İş', worn: true },
      8: { ids: LOOK.office, name: 'Ofis', type: 'İş', worn: true },
      11: { ids: LOOK.dinner, name: 'Akşam yemeği', type: 'Dışarı' },
    },
    shots: keep.length ? keep : [
      { id: 's1', kind: 'try', ids: ['tisort_yesil', 'pantolon_siyah'], who: 'model' },
      { id: 's2', kind: 'try', ids: ['tisort_yesil', 'pantolon_siyah'], who: 'photo' },
      { id: 's3', kind: 'try', ids: ['tisort_beyaz', 'pantolon_siyah'], who: 'model' },
    ],
    ...extra,
  })
}

/** Hava eklenmediyse açıklamada havadan söz etme */
export const useWhy = () => {
  const city = useApp((s) => s.city)
  return (w: string) => (!city && /yağmur|°|Yağmur/.test(w) ? 'Renkler ve kumaşlar birbirini dengeler.' : w)
}

/* ── Kombinler ── */
export const savedOf = (ids: string[], s: App = get()) => s.outfits.find((o) => keyOf(o.ids) === keyOf(ids))
export function saveOutfit(ids: string[], name?: string, folder?: string) {
  const had = savedOf(ids)
  if (had) return had
  const o: Saved = { id: uid(), ids, name: name ?? nameFor(ids), folder }
  set({ outfits: [o, ...get().outfits] })
  return o
}
export function toggleSaved(ids: string[], name?: string) {
  const had = savedOf(ids)
  if (had) set({ outfits: get().outfits.filter((o) => o.id !== had.id) })
  else saveOutfit(ids, name)
}
export function ban(ids: string[]) {
  const s = get()
  const k = keyOf(ids)
  set({ banned: [ids, ...s.banned], outfits: s.outfits.filter((o) => keyOf(o.ids) !== k), liked: s.liked.filter((l) => keyOf(l.ids) !== k), sel: 0, deck: s.deck.filter((l, i) => i < s.index || keyOf(l.ids) !== k) })
}

/* ── Bugün ── */
export function openDeck(more = false) {
  const s = get()
  const skip = more ? s.shown : []
  const src = s.ai ? suggest(pool(s), s.dayType, 5, skip) : s.outfits.map((o) => ({ ids: o.ids, name: o.name, why: CURATED.find((x) => keyOf(x.ids) === keyOf(o.ids))?.why ?? 'Kayıtlı kombinlerinden.' })).slice(0, 5)
  // Bütün kombinler görüldüyse baştan başla
  const deck = src.length ? src : suggest(pool(s), s.dayType, 5)
  set({ deck, index: 0, phase: deck.length ? 'deck' : 'after', usePlanned: false, shown: [...(src.length ? skip : []), ...deck.map((d) => keyOf(d.ids))], ...(more ? {} : { liked: [], sel: 0 }) })
}
export function setType(t: DayType) {
  const s = get()
  if (t === s.dayType) return
  set({ dayType: t })
  if (s.phase === 'deck') openDeck()
}
export function swipe(like: boolean) {
  const s = get()
  const cur = s.deck[s.index]
  if (!cur) return
  const liked = like && !s.liked.some((l) => keyOf(l.ids) === keyOf(cur.ids)) ? [...s.liked, cur] : s.liked
  const index = s.index + 1
  set({ liked, index, phase: index >= s.deck.length ? 'after' : 'deck' })
}
export function chooseForMe() {
  const s = get()
  const d = suggest(pool(s), s.dayType, 1)
  set({ liked: d, sel: 0, phase: 'after', shown: d.map((x) => keyOf(x.ids)), usePlanned: false })
}
export function wear(l: { ids: string[]; name: string; why?: string }) {
  const s = get()
  const items = { ...s.items }
  l.ids.forEach((i) => items[i] && (items[i] = { ...items[i], worn: items[i].worn + 1, ago: 0 }))
  const look = { ids: l.ids, name: l.name, why: l.why ?? '' }
  set({ items, worn: look, plan: { ...s.plan, 9: { ids: l.ids, name: l.name, type: s.dayType, worn: true } } })
}
export function unwear() {
  const s = get()
  if (!s.worn) return
  const items = { ...s.items }
  s.worn.ids.forEach((i) => items[i] && (items[i] = { ...items[i], worn: Math.max(0, items[i].worn - 1), ago: G[i].ago }))
  const { 9: _, ...plan } = s.plan
  const liked = s.liked.some((l) => keyOf(l.ids) === keyOf(s.worn!.ids)) ? s.liked : [s.worn, ...s.liked]
  set({ items, worn: null, plan, phase: 'after', liked, sel: liked.findIndex((l) => keyOf(l.ids) === keyOf(s.worn!.ids)) })
}

/* ── Plan ── */
export const isBlocked = (ids: string[], s: App = get()) => ids.some((i) => s.items[i]?.dirty)
export function setPlan(day: number, l: { ids: string[]; name: string }, type?: DayType) {
  const s = get()
  set({ plan: { ...s.plan, [day]: { ...s.plan[day], ids: l.ids, name: l.name, type: type ?? s.plan[day]?.type ?? (day > 11 ? 'Dışarı' : 'Günlük'), worn: false } }, planUndo: null, ...(day === 9 ? { usePlanned: true, phase: 'gift' as Phase, worn: null } : {}) })
}
export function clearPlan(day: number) {
  const { [day]: _, ...plan } = get().plan
  set({ plan, planUndo: null })
}
export function planIdea(day: number, type: DayType = TYPES[day % 3]) {
  const s = get()
  const used = Object.entries(s.plan).filter(([d]) => +d >= 7).map(([, p]) => keyOf(p.ids))
  return suggest(pool(s), type, 1, used)[0] ?? suggest(pool(s), type, 1)[0]
}
/** Boş günleri doldurur, kirlideki parçayı değiştirir */
export function planWeek() {
  const undo = get().plan
  const kinds: Record<number, DayType> = { 9: 'Günlük', 10: 'İş', 11: 'Dışarı', 12: 'Günlük', 13: 'Dışarı' }
  let filled = 0
  let swapped = 0
  for (let d = 9; d <= 13; d++) {
    const p = get().plan[d]
    if (p?.worn) continue
    if (!p) {
      const l = planIdea(d, kinds[d])
      if (l) (setPlan(d, l, kinds[d]), filled++)
    } else if (isBlocked(p.ids)) (swapDirty(d), swapped++)
  }
  set({ planUndo: undo })
  return { filled, swapped }
}
/** Kirlideki parçanın yerine aynı türden en uyanı koyar */
export function swapDirty(day: number) {
  const s = get()
  const p = s.plan[day]
  const pl = pool(s)
  const ids = p.ids.map((i) => {
    if (!s.items[i]?.dirty) return i
    const alt = pl.closet.filter((x) => G[x].cat === G[i].cat && !pl.dirty.includes(x))
    return alt.find((x) => x === 'pantolon_kahverengi') ?? alt[0] ?? i
  })
  set({ plan: { ...s.plan, [day]: { ...p, ids } } })
}

/* ── AI görselleri ── */
export const isOffline = () => get().offline || !navigator.onLine
export const canMake = () => get().gift || get().credits > 0
let timer: ReturnType<typeof setTimeout> | undefined
export function makeShot(shot: Omit<Shot, 'id'>, opts: { free?: boolean; replaces?: string } = {}) {
  clearTimeout(timer)
  const job: Job = { id: uid(), shot: { ...shot, id: uid() }, state: 'run', seen: false }
  set({ job })
  timer = setTimeout(() => {
    const s = get()
    if (s.job?.id !== job.id) return
    // Başarısız üretim hak harcamaz
    if (isOffline()) return set({ job: { ...job, state: 'fail' } })
    const useGift = s.gift && shot.kind === 'try'
    set({
      job: { ...job, state: 'done' },
      shots: [job.shot, ...s.shots.filter((x) => x.id !== opts.replaces)],
      ...(opts.free ? {} : useGift ? { gift: false } : { credits: Math.max(0, s.credits - 1) }),
    })
  }, isOffline() ? 1800 : 3600)
}
export const spend = () => set({ credits: Math.max(0, get().credits - 1) })

export function startPlan(p: 'trial' | 'yearly' | 'monthly' | 'free') {
  set({ plan_: p, credits: p === 'free' ? 5 : 100 })
}

/* ── Demo durumları ── */
export type Scenario = 'first' | 'sample' | 'planned' | 'evening' | 'offline' | 'nocredit'
export function scenario(k: Scenario) {
  clearTimeout(timer)
  const base = { offline: false, evening: false, lock: false, planDay: null, selecting: false, job: null, onboarded: true, ai: true }
  if (k === 'first') return set({ ...data, ...base, onboarded: false })
  set({ plan_: 'free', shots: [], gift: false })
  loadSample({ ...base, dayType: 'Günlük' })
  if (k === 'planned') setPlan(9, { ids: LOOK.rain, name: 'Yağmurlu gün' }, 'Günlük')
  if (k === 'evening') (wear({ ids: LOOK.rain, name: 'Yağmurlu gün' }), set({ evening: true, lock: true, phase: 'after' }))
  if (k === 'offline') set({ offline: true })
  if (k === 'nocredit') set({ credits: 0 })
}
export function resetDemo() {
  localStorage.removeItem(KEY)
  scenario('first')
}
