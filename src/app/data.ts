/** Kıyafetler, hazır kombinler ve öneri motoru. Görseller: CC0 (bkz. CREDITS.md). */
import dims from './dims.json'

const files = import.meta.glob<string>('../assets/kiyafet/*.webp', { eager: true, import: 'default', query: '?url' })
const models = import.meta.glob<string>('../assets/model/*.webp', { eager: true, import: 'default', query: '?url' })
export const src = (id: string) => files[`../assets/kiyafet/${id}.webp`]
export const modelSrc = (n: string) => models[`../assets/model/${n}.webp`]
export const DIM = dims as unknown as Record<string, [number, number]>

export type Cat = 'Üst' | 'Alt' | 'Dış giyim' | 'Ayakkabı'
export const CATS: Cat[] = ['Dış giyim', 'Üst', 'Alt', 'Ayakkabı']
export type Season = 'Kış' | 'Bahar' | 'Yaz'
export type Garment = { id: string; name: string; cat: Cat; color: string; season: Season; worn: number; ago: number }
const g = (id: string, name: string, cat: Cat, color: string, season: Season, worn: number, ago: number): Garment => ({ id, name, cat, color, season, worn, ago })

export const GARMENTS: Garment[] = [
  g('mont_lacivert_kapitone', 'Lacivert kapitone mont', 'Dış giyim', 'Lacivert', 'Kış', 14, 3),
  g('kazak_kirmizi_balikci', 'Kırmızı balıkçı kazak', 'Üst', 'Kırmızı', 'Kış', 7, 4),
  g('kot_acik_mavi', 'Açık mavi kot', 'Alt', 'Mavi', 'Bahar', 21, 6),
  g('bot_siyah', 'Siyah bot', 'Ayakkabı', 'Siyah', 'Kış', 18, 6),
  g('kazak_yesil', 'Yeşil kazak', 'Üst', 'Yeşil', 'Kış', 12, 5),
  g('pantolon_siyah', 'Siyah pantolon', 'Alt', 'Siyah', 'Kış', 16, 5),
  g('sweatshirt_krem', 'Krem sweatshirt', 'Üst', 'Krem', 'Bahar', 11, 6),
  g('pantolon_lacivert_bol', 'Lacivert bol pantolon', 'Alt', 'Lacivert', 'Bahar', 6, 4),
  g('derbi_siyah', 'Siyah derbi', 'Ayakkabı', 'Siyah', 'Bahar', 15, 2),
  g('gomlek_acik_mavi', 'Açık mavi gömlek', 'Üst', 'Mavi', 'Bahar', 13, 1),
  g('ceket_kahverengi', 'Kahverengi ceket', 'Dış giyim', 'Kahverengi', 'Bahar', 8, 12),
  g('kot_koyu', 'Koyu kot', 'Alt', 'Lacivert', 'Kış', 19, 2),
  g('uzun_kollu_haki', 'Haki uzun kollu', 'Üst', 'Haki', 'Bahar', 5, 18),
  g('bot_kahverengi', 'Kahverengi bot', 'Ayakkabı', 'Kahverengi', 'Kış', 10, 5),
  g('pantolon_kahverengi', 'Kahverengi pantolon', 'Alt', 'Kahverengi', 'Kış', 9, 1),
  g('kazak_lacivert_v', 'Lacivert V yaka kazak', 'Üst', 'Lacivert', 'Kış', 8, 2),
  g('kazak_mavi_orgu', 'Mavi örgü kazak', 'Üst', 'Mavi', 'Kış', 4, 21),
  g('kot_mavi_bol', 'Mavi bol kot', 'Alt', 'Mavi', 'Yaz', 6, 8),
  g('ayakkabi_kahverengi', 'Kahverengi ayakkabı', 'Ayakkabı', 'Kahverengi', 'Bahar', 12, 1),
  g('deri_ceket_kirmizi', 'Kırmızı deri ceket', 'Dış giyim', 'Kırmızı', 'Bahar', 3, 62),
  g('etek_acik', 'Açık renk etek', 'Alt', 'Krem', 'Yaz', 2, 58),
  g('babet_beyaz', 'Beyaz babet', 'Ayakkabı', 'Beyaz', 'Yaz', 2, 55),
  g('kot_ceket', 'Kot ceket', 'Dış giyim', 'Mavi', 'Bahar', 4, 47),
  g('pantolon_haki_kargo', 'Haki kargo pantolon', 'Alt', 'Haki', 'Bahar', 3, 38),
  g('blazer_kahverengi', 'Kahverengi blazer', 'Dış giyim', 'Kahverengi', 'Bahar', 5, 33),
  // Dolapta yok: galeriden ya da mağaza görselinden gelir
  g('tisort_beyaz', 'Beyaz tişört', 'Üst', 'Beyaz', 'Yaz', 0, 0),
  g('tisort_yesil', 'Yeşil tişört', 'Üst', 'Yeşil', 'Yaz', 0, 0),
  g('tisort_siyah', 'Siyah tişört', 'Üst', 'Siyah', 'Yaz', 0, 0),
]
export const G: Record<string, Garment> = Object.fromEntries(GARMENTS.map((x) => [x.id, x]))
export const SAMPLE = GARMENTS.slice(0, 25).map((x) => x.id)
export const SCAN = ['mont_lacivert_kapitone', 'kazak_kirmizi_balikci', 'kazak_yesil', 'gomlek_acik_mavi', 'kot_acik_mavi', 'pantolon_siyah', 'bot_siyah', 'derbi_siyah', 'sweatshirt_krem']
export const COLORS: [string, string][] = [['Siyah', '#17171A'], ['Beyaz', '#FFFFFF'], ['Krem', '#EFE6D2'], ['Lacivert', '#22305A'], ['Mavi', '#6E9BD8'], ['Kahverengi', '#7A4E2D'], ['Yeşil', '#7FB685'], ['Kırmızı', '#D8392B'], ['Haki', '#7A7A52'], ['Gri', '#8A8E98']]
export const SEASONS: Season[] = ['Kış', 'Bahar', 'Yaz']

export type DayType = 'Günlük' | 'İş' | 'Dışarı' | 'Spor'
export const TYPES: DayType[] = ['Günlük', 'İş', 'Dışarı', 'Spor']

export type Look = { ids: string[]; name: string; why: string }
type Curated = Look & { types: DayType[] }
const c = (ids: string[], name: string, why: string, types: DayType[]): Curated => ({ ids, name, why, types })

export const LOOK = {
  rain: ['mont_lacivert_kapitone', 'sweatshirt_krem', 'kot_acik_mavi', 'bot_siyah'],
  red: ['kazak_kirmizi_balikci', 'pantolon_lacivert_bol', 'derbi_siyah'],
  office: ['gomlek_acik_mavi', 'pantolon_kahverengi', 'ayakkabi_kahverengi'],
  dinner: ['kazak_yesil', 'pantolon_siyah', 'bot_kahverengi'],
  navy: ['kazak_lacivert_v', 'kot_koyu', 'derbi_siyah'],
  cream: ['sweatshirt_krem', 'kot_mavi_bol', 'bot_kahverengi'],
  brown: ['ceket_kahverengi', 'gomlek_acik_mavi', 'kot_koyu', 'ayakkabi_kahverengi'],
  blazer: ['blazer_kahverengi', 'gomlek_acik_mavi', 'kot_koyu', 'derbi_siyah'],
  smart: ['kazak_lacivert_v', 'pantolon_kahverengi', 'ayakkabi_kahverengi'],
  khaki: ['uzun_kollu_haki', 'kot_acik_mavi', 'ayakkabi_kahverengi'],
}
export const CURATED: Curated[] = [
  c(LOOK.rain, 'Yağmurlu gün', 'Akşama kadar yağmur var. Kapitone mont ve bot bugüne uygun.', ['Günlük']),
  c(LOOK.red, 'Balıkçı kazak', 'Bol pantolon rahat, balıkçı yaka sıcak tutar. Şemsiyeni al.', ['Günlük', 'Dışarı']),
  c(LOOK.navy, 'Lacivert kazak', 'Lacivert ve koyu kot birbirini tamamlar. Derbi yağmurda da rahat.', ['Günlük', 'İş']),
  c(LOOK.office, 'Ofis', 'Açık mavi, kahverengiyle iyi gider. Gömlek toplantıya da uyar.', ['Günlük', 'İş']),
  c(LOOK.cream, 'Krem sweatshirt', 'Krem sweatshirt ve bol kot: sade, rahat, kolay.', ['Günlük', 'Spor']),
  c(LOOK.blazer, 'Blazer ve gömlek', 'Blazer işi toparlar, koyu kot rahat bırakır.', ['İş', 'Dışarı']),
  c(LOOK.smart, 'Kazak ve kumaş pantolon', 'Kumaş pantolon şık, V yaka kazak sıcak tutar.', ['İş', 'Dışarı']),
  c(LOOK.brown, 'Ceket ve koyu kot', 'Kahverengi ceket açık mavi gömleği öne çıkarır.', ['İş', 'Dışarı', 'Günlük']),
  c(LOOK.dinner, 'Akşam yemeği', 'Yeşil kazak siyahla sakinleşir. Akşam için yeterince şık.', ['Dışarı']),
  c(LOOK.khaki, 'Haki uzun kollu', 'Toprak tonları açık kotla hafifler. 18 gündür giymedin.', ['Günlük', 'Spor']),
  c(['deri_ceket_kirmizi', 'uzun_kollu_haki', 'kot_koyu', 'bot_siyah'], 'Kırmızı deri ceket', 'Deri ceketi 62 gündür giymedin. Koyu kotla dengelenir.', ['Dışarı']),
  c(['kot_ceket', 'sweatshirt_krem', 'pantolon_haki_kargo', 'bot_siyah'], 'Kot ceket ve kargo', 'Kargo pantolon hareket için rahat, kot ceket rüzgarı keser.', ['Spor', 'Günlük']),
  c(['kazak_mavi_orgu', 'kot_acik_mavi', 'bot_kahverengi'], 'Mavi örgü kazak', 'Örgü kazak tek başına sıcak tutar. Mavi tonlar uyumlu.', ['Spor', 'Günlük']),
  c(['uzun_kollu_haki', 'pantolon_haki_kargo', 'bot_kahverengi'], 'Haki takım', 'Aynı tonlar bütün görünür, kargo pantolon rahat.', ['Spor']),
  c(['mont_lacivert_kapitone', 'gomlek_acik_mavi', 'pantolon_siyah', 'derbi_siyah'], 'Mont ve gömlek', 'Mont yağmuru tutar, gömlek ve derbi ofise uyar.', ['İş']),
  c(['kazak_mavi_orgu', 'pantolon_kahverengi', 'ayakkabi_kahverengi'], 'Mavi ve kahverengi', 'Mavi örgü, kahverengi kumaşla canlanır.', ['Dışarı', 'İş']),
  c(['mont_lacivert_kapitone', 'kazak_kirmizi_balikci', 'kot_acik_mavi', 'bot_siyah'], 'Kırmızı ve mont', 'Kırmızı kazak griyi kırar, mont ve bot yağmuru tutar.', ['Günlük', 'Spor']),
]

export const catOf = (id: string) => G[id].cat
export const order = (ids: string[]) => [...ids].sort((a, b) => CATS.indexOf(catOf(a)) - CATS.indexOf(catOf(b)))
export const keyOf = (ids: string[]) => [...ids].sort().join('+')
export const pick = (ids: string[], cat: Cat) => ids.find((i) => catOf(i) === cat)

/** Giyilebilir bir kombin: bir üst, bir alt ve bir ayakkabı */
export const ready = (ids: string[]) => (['Üst', 'Alt', 'Ayakkabı'] as Cat[]).every((k) => ids.some((i) => catOf(i) === k))

const NEUTRAL = ['Siyah', 'Beyaz', 'Krem', 'Lacivert', 'Haki', 'Kahverengi']
/** Basit uyum puanı: nötr renkler, mevsim ve aynı renkten kaçınma */
export function fit(id: string, others: string[]) {
  const a = G[id]
  let s = a.season === 'Kış' ? 2 : a.season === 'Bahar' ? 1 : -2
  if (NEUTRAL.includes(a.color)) s += 1
  for (const o of others) {
    const b = G[o]
    if (a.color === b.color) s -= a.cat === 'Ayakkabı' ? 0 : 1.5
    else if (NEUTRAL.includes(a.color) || NEUTRAL.includes(b.color)) s += 1
    if (a.cat === 'Ayakkabı' && b.color === a.color) s += 1
  }
  return s
}
export type Pool = { closet: string[]; dirty: string[]; banned: string[]; avoid?: string[] }
const usable = (p: Pool) => p.closet.filter((i) => !p.dirty.includes(i) && !p.avoid?.includes(i))

/** Günün seçkisi: önce hazır kombinler, yetmezse dolaptaki parçalardan yenileri */
export function suggest(p: Pool, type: DayType, n: number, skip: string[] = []): Look[] {
  // Sevmediklerin çıkınca kombin kalmıyorsa tercihler esnetilir
  if (p.avoid?.length && !ready(usable(p))) p = { ...p, avoid: [] }
  const ok = new Set(usable(p))
  const seen = new Set([...skip, ...p.banned])
  const out: Look[] = []
  const add = (l: Look) => {
    const k = keyOf(l.ids)
    if (seen.has(k) || out.length >= n) return
    seen.add(k)
    out.push({ ids: l.ids, name: l.name, why: l.why })
  }
  const can = CURATED.filter((x) => x.ids.every((i) => ok.has(i)))
  can.filter((x) => x.types.includes(type)).forEach(add)
  can.filter((x) => !x.types.includes(type)).forEach(add)
  const by = (k: Cat) => [...ok].filter((i) => catOf(i) === k)
  const combos: { ids: string[]; s: number }[] = []
  for (const u of by('Üst')) for (const a of by('Alt')) {
    const shoes = by('Ayakkabı').sort((x, y) => fit(y, [u, a]) - fit(x, [u, a]))[0]
    if (!shoes) continue
    const coat = by('Dış giyim').sort((x, y) => fit(y, [u, a]) - fit(x, [u, a]))[0]
    combos.push({ ids: [u, a, shoes], s: fit(u, [a]) + fit(a, [u]) + fit(shoes, [u, a]) })
    if (coat) combos.push({ ids: [coat, u, a, shoes], s: fit(u, [a]) + fit(a, [u]) + fit(shoes, [u, a]) + 0.5 })
  }
  combos.sort((a, b) => b.s - a.s).forEach((x) => add({ ids: x.ids, name: 'Yeni kombin', why: pick(x.ids, 'Dış giyim') ? 'Yağmur için dış giyim eklendi, renkler birbirini dengeler.' : 'Renkler birbirini dengeler, 11° için yeterince sıcak.' }))
  return out
}
/** Karşılamadaki "Neleri sevmezsin?" cevabı → önerilmeyecek parçalar */
export const AVOID: Record<string, string[]> = { 'Dar kesim': ['kot_acik_mavi', 'kot_koyu', 'pantolon_siyah'], 'Kısa boy': ['etek_acik'], Topuklu: [], 'Parlak renkler': ['kazak_kirmizi_balikci', 'deri_ceket_kirmizi'], 'Desenli parçalar': ['mont_lacivert_kapitone'] }

/** Eksik parçaları dolaptan tamamlar */
export function complete(p: Pool, ids: string[]): string[] {
  const res = [...ids]
  for (const k of ['Üst', 'Alt', 'Ayakkabı', 'Dış giyim'] as Cat[]) {
    if (pick(res, k)) continue
    const best = usable(p).filter((i) => catOf(i) === k).sort((a, b) => fit(b, res) - fit(a, res))[0]
    if (best) res.push(best)
  }
  return order(res)
}
export function nameFor(ids: string[]): string {
  const k = keyOf(ids)
  return CURATED.find((x) => keyOf(x.ids) === k)?.name ?? 'Yeni kombin'
}

/* ── Kolaj yerleşimi (342 × 358 alanda) ── */
export type Placed = { id: string; x: number; y: number; w: number; z: number }
const L = (a: [string, number, number, number][]): Placed[] => a.map(([id, x, y, w], z) => ({ id, x, y, w, z: z + 1 }))
const FIXED: Record<string, Placed[]> = Object.fromEntries(
  [
    L([['sweatshirt_krem', 142, 50, 178], ['kot_acik_mavi', 212, 148, 104], ['mont_lacivert_kapitone', 10, 44, 204], ['bot_siyah', 58, 200, 90]]),
    L([['kazak_kirmizi_balikci', 12, 28, 190], ['pantolon_lacivert_bol', 182, 120, 146], ['derbi_siyah', 62, 216, 98]]),
    L([['gomlek_acik_mavi', 16, 30, 180], ['pantolon_kahverengi', 196, 96, 134], ['ayakkabi_kahverengi', 66, 206, 92]]),
    L([['kazak_yesil', 10, 36, 208], ['pantolon_siyah', 192, 124, 140], ['bot_kahverengi', 52, 196, 118]]),
    L([['kazak_lacivert_v', 12, 30, 190], ['kot_koyu', 206, 96, 120], ['derbi_siyah', 62, 216, 98]]),
    L([['sweatshirt_krem', 14, 36, 190], ['kot_mavi_bol', 196, 96, 126], ['bot_kahverengi', 52, 206, 108]]),
    L([['gomlek_acik_mavi', 150, 14, 158], ['kot_koyu', 226, 112, 100], ['ceket_kahverengi', 18, 24, 168], ['ayakkabi_kahverengi', 84, 190, 78]]),
    L([['blazer_kahverengi', 14, 26, 176], ['gomlek_acik_mavi', 176, 20, 150], ['kot_koyu', 216, 128, 100], ['derbi_siyah', 84, 226, 92]]),
    L([['kazak_lacivert_v', 12, 30, 190], ['pantolon_kahverengi', 200, 92, 132], ['ayakkabi_kahverengi', 66, 212, 92]]),
    L([['uzun_kollu_haki', 12, 36, 190], ['kot_acik_mavi', 216, 100, 104], ['ayakkabi_kahverengi', 66, 212, 92]]),
  ].map((l) => [keyOf(l.map((p) => p.id)), l]),
)
type Box = [number, number, number, number, number]
const WITH: Record<Cat, Box> = { 'Üst': [150, 24, 172, 136, 1], 'Alt': [200, 128, 128, 214, 2], 'Dış giyim': [12, 26, 188, 164, 3], 'Ayakkabı': [48, 198, 116, 146, 4] }
const WITHOUT: Record<Cat, Box> = { 'Üst': [12, 28, 194, 176, 1], 'Alt': [190, 96, 142, 240, 2], 'Dış giyim': [12, 26, 188, 164, 3], 'Ayakkabı': [52, 208, 118, 138, 4] }
export function layout(ids: string[]): Placed[] {
  const f = FIXED[keyOf(ids)]
  if (f) return f
  const boxes = pick(ids, 'Dış giyim') && pick(ids, 'Üst') ? WITH : WITHOUT
  return ids.map((id) => {
    const [x, y, bw, bh, z] = boxes[catOf(id)]
    const [w, h] = DIM[id]
    const s = Math.min(bw / w, bh / h)
    return { id, x: x + (bw - w * s) / 2, y: y + (bh - h * s) / 2, w: w * s, z }
  })
}
/** Üstümde gör: seçilen üst parçanın kumaşı ve rengiyle hazırlanmış görsel */
export const tryOn = (ids: string[], who: 'model' | 'photo') => modelSrc(`${who === 'model' ? 'model' : 'sahne'}_${pick(ids, 'Üst') ?? 'tisort_siyah'}`)

/* ── Hava ── */
export const CITIES: [string, number][] = [['İstanbul', 0], ['Ankara', -6], ['İzmir', 4], ['Antalya', 6], ['Bursa', -1]]
const W: Record<number, [number, string]> = { 9: [11, 'yağmurlu'], 10: [9, 'yağmurlu'], 11: [10, 'bulutlu'], 12: [12, 'bulutlu'], 13: [13, 'güneşli'] }
/** Yalnızca tahmin olan günlerde görünür */
export const weather = (day: number, city: string): [number, string] | null => (W[day] ? [W[day][0] + (CITIES.find((x) => x[0] === city)?.[1] ?? 0), W[day][1]] : null)
