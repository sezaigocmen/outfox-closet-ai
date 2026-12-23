/** AI Sor: cevaplar cihazda, dolaptaki parçalardan hazırlanır. Dış servise bir şey gitmez. */
import { complete, CURATED, fit, G, keyOf, LOOK, suggest, type Look, type Pool } from './data'
import { tr } from './i18n'

export type Msg = { me?: string; text?: string; v?: Record<string, string>; looks?: Look[]; notes?: string[]; items?: string[]; extra?: string; chips?: string[] }
export const QUESTIONS = ['Kahverengi ile ne yakışır?', 'Hem şık hem rahat nasıl giyinirim?', 'Smart casual için kombin öner', 'Bohem stili nedir, hangi parçalarla olur?', 'Hafta sonu için ne giysem?']
const A = ['Daha şık olsun', 'Ayakkabıyı değiştir', 'Başka öner']
const has = (q: string, ...w: string[]) => w.some((x) => q.includes(x))
const look = (ids: string[]): Look => { const c = CURATED.find((x) => keyOf(x.ids) === keyOf(ids)); return { ids, name: c?.name ?? 'Yeni kombin', why: c?.why ?? '' } }

export function answer(raw: string, p: Pool, last?: Msg): Msg {
  // Türkçe ve İngilizce aynı anda aranır
  const q = (raw + ' ' + tr('en', raw)).toLocaleLowerCase('tr')
  const own = (ids: string[]) => ids.every((i) => p.closet.includes(i) && !p.dirty.includes(i) && !p.avoid?.includes(i))
  const all = suggest(p, 'Günlük', 40)
  if (!all.length) return { text: 'Dolabında bir üst, bir alt ve bir ayakkabı olunca kombin önerebilirim.' }
  const own1 = last?.items?.filter((x, j, a) => a.findIndex((y) => G[y].cat === G[x].cat) === j)
  const cur = last?.looks?.[0] ?? (own1 && look(complete(p, own1)))
  const pickLooks = (pref: string[][], n: number, skip: string[] = []) => {
    const a = pref.filter((x) => own(x) && !skip.includes(keyOf(x))).map(look)
    for (const l of all) if (a.length < n && !skip.includes(keyOf(l.ids)) && !a.some((x) => keyOf(x.ids) === keyOf(l.ids))) a.push(l)
    return a.slice(0, n)
  }

  // Devam soruları
  if (cur && has(q, 'ayakkabı', 'shoes')) {
    const rest = cur.ids.filter((i) => G[i].cat !== 'Ayakkabı')
    const old = cur.ids.find((i) => G[i].cat === 'Ayakkabı')
    const alt = p.closet.filter((i) => G[i].cat === 'Ayakkabı' && i !== old && !p.dirty.includes(i)).sort((a, b) => fit(b, rest) - fit(a, rest))[0]
    return alt ? { text: 'Ayakkabıyı değiştirdim: {x}.', v: { x: G[alt].name }, looks: [look([...rest, alt])], chips: ['Başka öner', 'Daha sıcak tutsun'] } : { text: 'Dolabında başka uygun ayakkabı yok.' }
  }
  if (cur && has(q, 'sıcak', 'warmer', 'kışın', 'winter')) {
    const base = cur.ids.filter((i) => G[i].cat !== 'Dış giyim')
    const coat = p.closet.includes('mont_lacivert_kapitone') && !p.dirty.includes('mont_lacivert_kapitone') ? ['mont_lacivert_kapitone', ...base] : complete(p, base)
    return { text: 'Üstüne dış giyim ekledim. 9° ve yağmur için yeterli.', looks: [look(coat)], chips: ['Ayakkabıyı değiştir', 'Başka öner'] }
  }
  if (cur && has(q, 'sade', 'simpler')) return { text: 'Dış giyimi çıkardım, üç parçaya indirdim.', looks: [look(complete(p, cur.ids).filter((i) => G[i].cat !== 'Dış giyim'))], chips: ['Daha sıcak tutsun', 'Başka öner'] }
  if (cur && has(q, 'daha şık', 'smarter')) return { text: 'Daha toplu bir kombin: blazer ya da kumaş pantolon işi değiştirir.', looks: pickLooks([LOOK.blazer, LOOK.smart, LOOK.office], 1, [keyOf(cur.ids)]), chips: ['Daha sade olsun', 'Ayakkabıyı değiştir'] }
  if (cur && has(q, 'başka öner', 'something else', 'another')) return { text: 'Bir de bunlara bak:', looks: pickLooks([], 3, [cur, ...(last?.looks ?? [])].map((l) => keyOf(l.ids))), chips: ['Daha sıcak tutsun', 'Ayakkabıyı değiştir'] }

  if (has(q, 'bohem', 'boho')) {
    const items = ['uzun_kollu_haki', 'ceket_kahverengi', 'bot_kahverengi', 'pantolon_kahverengi'].filter((i) => own([i])).slice(0, 3)
    return { text: 'Bol kesimler, doğal kumaşlar ve toprak tonları. Katmanlı giyilir, desen ve püskül sever.', items: items.length ? items : undefined, extra: 'Desenli şal ya da örgü hırka', looks: undefined, chips: ['Daha sade olsun', 'Kışın nasıl giyilir?'] }
  }
  if (has(q, 'smart casual')) return { text: 'Rahat parçaları tek bir şık parçayla birleştir. Dolabından 3 öneri:', looks: pickLooks([LOOK.blazer, LOOK.smart, LOOK.brown], 3), notes: ['Toplantıya da uyar', 'En rahatı', 'Akşama kalırsan'], chips: ['Daha sıcak tutsun', 'Başka öner'] }
  if (has(q, 'hafta sonu', 'weekend')) return { text: 'Hafta sonu 12° ve bulutlu. Rahat ama özenli 3 öneri:', looks: pickLooks([LOOK.red, LOOK.cream, LOOK.khaki], 3), chips: ['Daha sıcak tutsun', 'Başka öner'] }
  if (has(q, 'rahat', 'comfy', 'comfort')) return { text: 'Yumuşak bir kazağı kumaş pantolonla giy: rahat kalır, toplu görünür. Dolabından bir kombin:', looks: pickLooks([LOOK.smart, LOOK.dinner], 1), chips: A }
  const colors: [string, string[], string, string[]][] = [
    ['Kahverengi', ['kahverengi', 'brown'], 'Krem, açık mavi ve lacivert kahverengiyle iyi gider. Dolabından bir kombin hazırladım:', LOOK.brown],
    ['Kırmızı', ['kırmızı', 'red'], 'Kırmızıyı lacivert ve siyahla sakinleştir. Dolabından bir kombin hazırladım:', LOOK.red],
    ['Lacivert', ['lacivert', 'navy'], 'Lacivert; krem, gri ve kahverengiyle iyi gider. Dolabından bir kombin hazırladım:', LOOK.smart],
    ['Yeşil', ['yeşil', 'green'], 'Yeşil; siyah, krem ve kahverengiyle iyi gider. Dolabından bir kombin hazırladım:', LOOK.dinner],
    ['Haki', ['haki', 'khaki'], 'Haki; açık mavi ve kahverengiyle iyi gider. Dolabından bir kombin hazırladım:', LOOK.khaki],
    ['Mavi', ['mavi', 'blue'], 'Mavi; kahverengi ve kremle iyi gider. Dolabından bir kombin hazırladım:', LOOK.office],
    ['Siyah', ['siyah', 'black'], 'Siyah her renkle gider, tek bir canlı parça ekle. Dolabından bir kombin hazırladım:', LOOK.dinner],
  ]
  for (const [c, w, text, ids] of colors) if (has(q, ...w)) {
    const l = own(ids) ? look(ids) : all.find((x) => x.ids.some((i) => G[i].color === c))
    return l ? { text, looks: [l], chips: A } : { text: 'Bu renkte temiz bir parça bulamadım. Şu kombin de bugüne uyar:', looks: pickLooks([], 1), chips: A }
  }
  if (has(q, 'iş', 'ofis', 'toplantı', 'work', 'office', 'meeting', 'mülakat', 'interview')) return { text: 'İş için toplu duran 3 öneri:', looks: pickLooks([LOOK.office, LOOK.blazer, LOOK.smart], 3), chips: ['Daha sıcak tutsun', 'Başka öner'] }
  if (has(q, 'akşam', 'yemek', 'buluşma', 'dinner', 'date', 'party', 'düğün', 'wedding')) return { text: 'Akşam için bir kombin hazırladım:', looks: pickLooks([LOOK.dinner, LOOK.blazer], 1), chips: A }
  if (has(q, 'yağmur', 'rain', 'soğuk', 'cold', 'hava', 'weather')) return { text: 'Akşama kadar yağmur var. Kapitone mont ve bot bugüne uygun.', looks: pickLooks([LOOK.rain], 1), chips: ['Ayakkabıyı değiştir', 'Başka öner'] }
  return { text: 'Bugünün havasına göre dolabından bunu öneririm:', looks: pickLooks([], 1), chips: A }
}
