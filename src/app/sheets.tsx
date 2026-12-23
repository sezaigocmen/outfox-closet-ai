/** Birden fazla ekranın kullandığı paneller ve akış başlangıçları */
import { useEffect, useState, type ReactNode } from 'react'
import { useNav, type NavApi } from '../shell/navigation'
import { toast } from '../shell/toast'
import { CATS, CITIES, COLORS, fit, G, GARMENTS, order, SCAN, SEASONS, suggest, tryOn, type Cat } from './data'
import { now, useT, type T } from './i18n'
import { compose, download, share } from './share'
import { get, patchItem, pool, useApp } from './store'
import { CheckDot, Chip, Chips, Col, Collage, cx, Danger, Field, Foot, Ghost, Grid, Icon, Link, Main, P, Radio, SheetHead, SRow, Tile } from './ui'

/** Kombine parça koy: her türden bir parça */
export const put = (ids: string[], id: string) => order([...ids.filter((i) => G[i].cat !== G[id].cat), id])
export const missing = () => GARMENTS.map((g) => g.id).filter((i) => !get().closet.includes(i))
/** Taramada bulunacaklar: dolapta olmayanlar */
export function scanSet() {
  const c = get().closet
  const main = SCAN.filter((i) => !c.includes(i))
  const rest = missing()
  return { found: main.length ? main : rest.slice(0, 9), unsure: main.length && !c.includes('ceket_kahverengi') ? 'ceket_kahverengi' : null }
}

export function startScan(nav: NavApi) {
  if (get().consent) return nav.push('scan')
  nav.openSheet(<Consent />)
}
function Consent() {
  const t = useT()
  const nav = useNav()
  return (
    <>
      <SheetHead title={t('Videon AI ile işlensin mi?')} />
      <p className="text-[16px] leading-[22px]">{t('Parçaları bulmak için videon işlenir. Bulunanları eklemeden önce sana gösteririz.')}</p>
      <Foot>{t('Profil, Verilerim ve gizlilik’ten istediğin zaman kapatırsın.')}</Foot>
      <Main icon="video" className="mt-4" onClick={() => { get().set({ consent: true }); nav.closeSheet(); nav.push('scan') }}>{t('İzin ver ve tara')}</Main>
      <Link className="mx-auto mt-2" onClick={() => openAdd(nav)}>{t('Elle ekleyeceğim')}</Link>
    </>
  )
}
export const openAdd = (nav: NavApi) => nav.openSheet(<AddSheet />)
function AddSheet() {
  const t = useT()
  const nav = useNav()
  const go = (one: boolean) => nav.openSheet(<Photos one={one} onDone={(ids) => { nav.closeSheet(); nav.push('review', { ids }) }} />)
  return (
    <>
      <SheetHead title={t('Parça ekle')} />
      <Col>
        <SRow icon="video" a={t('Dolabı videoya çek')} b={t('Parçaları tek seferde bulur')} onClick={() => (nav.closeSheet(), startScan(nav))} />
        <SRow icon="photo" a={t('Galeriden seç')} b={t('Birden fazla fotoğraf olabilir')} onClick={() => go(false)} />
        <SRow icon="cam" a={t('Tek fotoğraf çek')} b={t('Bir parça için en hızlısı')} onClick={() => go(true)} />
      </Col>
      <Foot>{t('Bulunan parçalar eklenmeden önce sana gösterilir.')}</Foot>
    </>
  )
}
/** Telefonun fotoğraf seçicisi yerine geçen örnek galeri */
export function Photos({ one, onDone }: { one?: boolean; onDone: (ids: string[]) => void }) {
  const t = useT()
  const [list] = useState(missing)
  const [sel, setSel] = useState<string[]>([])
  return (
    <>
      <SheetHead title={t(one ? 'Fotoğraf çek' : 'Galeriden seç')} sub={t('Demo: örnek fotoğraflardan seç. Kendi fotoğrafların istenmez.')} />
      {list.length ? <Grid>{list.map((id) => <Tile key={id} id={id} w="100%" h={116} sel={sel.includes(id)} onClick={() => setSel(one ? [id] : sel.includes(id) ? sel.filter((x) => x !== id) : [...sel, id])} />)}</Grid> : <P>{t('Bütün örnek parçalar zaten dolabında.')}</P>}
      <div className="sticky bottom-0 pt-4"><Main disabled={!sel.length} onClick={() => onDone(sel)}>{sel.length ? t('{n} fotoğrafı kullan', { n: sel.length }) : t('Fotoğraf seç')}</Main></div>
    </>
  )
}
/** Dolaptan tek parça seç */
export function Picker({ cat, ids = [], onPick, title }: { cat?: Cat; ids?: string[]; onPick: (id: string) => void; title?: string }) {
  const t = useT()
  const s = useApp()
  const [k, setK] = useState<Cat | null>(cat ?? null)
  const list = s.closet.filter((i) => !k || G[i].cat === k).sort((a, b) => +!!s.items[a].dirty - +!!s.items[b].dirty || (ids.length ? fit(b, ids) - fit(a, ids) : 0))
  return (
    <>
      <SheetHead title={title ?? t(cat ?? 'Dolabımdan seç')} sub={ids.length ? t('En uyanlar başta') : undefined} />
      {!cat && <div className="mb-3 overflow-hidden"><Chips><Chip sheet on={!k} onClick={() => setK(null)}>{t('Hepsi')}</Chip>{CATS.map((c) => <Chip sheet key={c} on={k === c} onClick={() => setK(c)}>{t(c)}</Chip>)}</Chips></div>}
      {list.length ? <Grid>{list.map((id) => <Tile key={id} id={id} w="100%" h={116} dirty={s.items[id].dirty} onClick={() => (s.items[id].dirty ? toast(t('Bu parça kirlide')) : onPick(id))} />)}</Grid> : <P>{t('Dolabında bu türden parça yok.')}</P>}
    </>
  )
}
/** Kombin seç: kayıtlılar ve bugünün önerileri */
export function Outfits({ onPick, title }: { onPick: (l: { ids: string[]; name: string }) => void; title?: string }) {
  const t = useT()
  const s = useApp()
  const [ideas] = useState(() => suggest(pool(s), s.dayType, 4))
  const card = (l: { ids: string[]; name: string }, k: string) => (
    <button key={k} type="button" onClick={() => onPick(l)} className="pressable"><div className="silver h-[150px] rounded-[24px] p-1"><Collage ids={l.ids} className="h-full" /></div><p className="mt-1 truncate text-[14px] font-semibold">{t(l.name)}</p></button>
  )
  return (
    <>
      <SheetHead title={title ?? t('Kombin seç')} />
      {!!s.outfits.length && <><p className="mb-2 text-[14px] font-semibold text-sheet">{t('Kayıtlı kombinlerin')}</p><div className="grid grid-cols-2 gap-3">{s.outfits.map((o) => card(o, o.id))}</div></>}
      {!!ideas.length && <><p className="mt-4 mb-2 text-[14px] font-semibold text-sheet">{t('Dolabından öneriler')}</p><div className="grid grid-cols-2 gap-3">{ideas.map((o, i) => card(o, 'i' + i))}</div></>}
      {!s.outfits.length && !ideas.length && <P>{t('Bir üst, bir alt ve bir ayakkabı olunca ilk kombinin hazır.')}</P>}
    </>
  )
}
/** Etiketleri düzelt: tür, renk, mevsim */
export function Tags({ ids }: { ids: string[] }) {
  const t = useT()
  const nav = useNav()
  const s = useApp()
  const cur = (k: 'cat' | 'color' | 'season') => (ids.every((i) => s.items[i]?.[k] === s.items[ids[0]]?.[k]) ? s.items[ids[0]]?.[k] : undefined)
  const set = (p: Record<string, string>) => ids.forEach((i) => patchItem(i, p))
  const H2 = ({ children }: { children: ReactNode }) => <p className="mt-4 mb-2 text-[14px] font-semibold text-sheet">{children}</p>
  return (
    <>
      <SheetHead title={t('Etiketleri düzelt')} sub={ids.length > 1 ? t('{n} parçaya uygulanır', { n: ids.length }) : t(G[ids[0]].name)} />
      <H2>{t('Tür')}</H2><div className="flex flex-wrap gap-2">{CATS.map((c) => <Chip sheet key={c} on={cur('cat') === c} onClick={() => set({ cat: c })}>{t(c)}</Chip>)}</div>
      <H2>{t('Renk')}</H2><div className="flex flex-wrap gap-2">{COLORS.map(([c, h]) => <Chip sheet key={c} on={cur('color') === c} onClick={() => set({ color: c })}><Dot c={h} />{t(c)}</Chip>)}</div>
      <H2>{t('Mevsim')}</H2><div className="flex flex-wrap gap-2">{SEASONS.map((c) => <Chip sheet key={c} on={cur('season') === c} onClick={() => set({ season: c })}>{t(c)}</Chip>)}</div>
      <Main className="mt-5" onClick={() => (nav.closeSheet(), toast(t('Etiketler kaydedildi')))}>{t('Tamam')}</Main>
    </>
  )
}
export const Dot = ({ c }: { c: string }) => <span className="mr-1 size-5 rounded-full" style={{ background: c, boxShadow: 'inset 0 0 0 1px rgba(255,255,255,.35)' }} />

export function Confirm({ title, text, note, yes, onYes }: { title: string; text: string; note?: string; yes: string; onYes: () => void }) {
  const t = useT()
  const nav = useNav()
  return (
    <>
      <SheetHead title={title} />
      <p className="text-[16px] leading-[22px]">{text}</p>
      {note && <Foot>{note}</Foot>}
      <Col className="mt-5 gap-3"><Danger onClick={() => { nav.closeSheet(); onYes() }}>{yes}</Danger><Main onClick={nav.closeSheet}>{t('Vazgeç')}</Main></Col>
    </>
  )
}
export function Ask({ title, value, placeholder, onSave }: { title: string; value?: string; placeholder?: string; onSave: (v: string) => void }) {
  const t = useT()
  const nav = useNav()
  const [v, setV] = useState(value ?? '')
  const ok = () => { if (v.trim()) { nav.closeSheet(); onSave(v.trim()) } }
  return (
    <form onSubmit={(e) => (e.preventDefault(), ok())}>
      <SheetHead title={title} />
      <Field value={v} placeholder={placeholder} maxLength={40} aria-label={title} onChange={(e) => setV(e.target.value)} />
      <Main className="mt-4" disabled={!v.trim()} onClick={ok}>{t('Kaydet')}</Main>
    </form>
  )
}

/* ── Hava ── */
export function Weather() {
  const t = useT()
  const nav = useNav()
  const s = useApp()
  const [pick, setPick] = useState(false)
  if (pick) return (
    <>
      <SheetHead title={t('Şehir seç')} />
      <Col>{CITIES.map(([c]) => <Radio key={c} icon="pin" a={t(c)} on={s.city === c && !s.gps} onClick={() => { s.set({ city: c, gps: false }); setPick(false) }} />)}</Col>
    </>
  )
  return (
    <>
      <SheetHead title={t('Hava ve konum')} />
      <Col>
        <Radio icon="pin" a={t('Konumumu kullan')} on={s.gps} onClick={() => { s.set({ city: 'İstanbul', gps: true }); toast(t('Demo: konum İstanbul kabul edildi')) }} />
        <Radio icon="search" a={s.city && !s.gps ? t('Şehir: {c}', { c: t(s.city) }) : t('Şehir seç')} on={!!s.city && !s.gps} onClick={() => setPick(true)} />
      </Col>
      <Foot>{t('Konumun yalnızca hava durumu için kullanılır.')}</Foot>
      <Main className="mt-4" onClick={nav.closeSheet}>{t('Tamam')}</Main>
    </>
  )
}

/* ── AI ── */
export function startTry(nav: NavApi, ids: string[]) {
  const s = get()
  if (!s.ai) return nav.openSheet(<AiOff />)
  nav.push(s.who ? 'tryon' : 'who', { ids })
}
function AiOff() {
  const t = useT()
  const nav = useNav()
  return (<><SheetHead title={t('AI özellikleri kapalı')} /><p className="text-[16px] leading-[22px]">{t('Üstünde görmek için AI özelliklerini aç. İstediğin zaman Profil’den kapatırsın.')}</p><Main icon="spark" className="mt-5" onClick={() => { get().set({ ai: true }); nav.closeSheet() }}>{t('AI özelliklerini aç')}</Main><Link className="mx-auto mt-2" onClick={nav.closeSheet}>{t('Vazgeç')}</Link></>)
}
export function NoCredit() {
  const t = useT()
  const nav = useNav()
  return (
    <>
      <SheetHead title={t('Bu ayın AI hakları bitti')} />
      <p className="text-[16px] leading-[22px]">{t('Seçimlerin kaydedildi. 5 hakkın 1 Ocak’ta yenilenir ya da Pro ile hemen devam edersin.')}</p>
      <ul className="srow my-5 flex flex-col gap-2 rounded-[24px] px-5 py-4 text-[15px] font-medium">{['Ayda 100 AI görseli', '7 gün ücretsiz, sonra yılda ₺999,99', 'İstediğin zaman iptal et'].map((x) => <li key={x} className="flex items-center gap-3"><Icon n="check" s={18} />{t(x)}</li>)}</ul>
      <Main onClick={() => { nav.closeSheet(); nav.push('offer') }}>{t('7 gün ücretsiz dene')}</Main>
      <Link className="mx-auto mt-2" onClick={nav.closeSheet}>{t('1 Ocak’ı bekle')}</Link>
    </>
  )
}

/* ── Paylaş ── */
export type Pic = { ids: string[]; photo?: string; ratio?: 'story' | 'post' }
export const openShare = (nav: NavApi, pic: Pic) => nav.openSheet(<ShareSheet pic={pic} />)
function ShareSheet({ pic }: { pic: Pic }) {
  const t = useT()
  const [blob, setBlob] = useState<Blob | null>(null)
  const [url, setUrl] = useState('')
  useEffect(() => {
    let u = ''
    let alive = true
    compose(pic).then((b) => { if (alive) (setBlob(b), setUrl((u = URL.createObjectURL(b)))) })
    return () => { alive = false; URL.revokeObjectURL(u) }
  }, [pic])
  return (
    <>
      <SheetHead title={t('Paylaş')} />
      <div className="silver mx-auto h-[300px] overflow-hidden rounded-[24px]" style={{ aspectRatio: pic.ratio === 'post' ? '4/5' : '9/16' }}>{url && <img src={url} alt="" className="size-full object-cover" />}</div>
      <div className="mt-5 flex gap-[10px]"><Ghost icon="save2" onClick={() => blob && download(blob, 'outfox-closet-ai.jpg')}>{t('İndir')}</Ghost><Main icon="share" disabled={!blob} onClick={() => blob && share(blob, 'outfox-closet-ai.jpg')}>{t('Paylaş')}</Main></div>
    </>
  )
}
export { CheckDot, cx, now, tryOn }
export type { T }
