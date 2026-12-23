/** AI Studio: AI Sor, Üstümde gör, satın almadan dene, fotoğrafı iyileştir, paylaşım görseli */
import { useEffect, useRef, useState, type PointerEvent as RPE, type ReactNode } from 'react'
import { useNav, useIsTop } from '../shell/navigation'
import { toast } from '../shell/toast'
import { G, keyOf, LOOK, modelSrc, pick, src, tryOn, type Look } from './data'
import { useT } from './i18n'
import { answer, QUESTIONS, type Msg } from './answers'
import { Confirm, NoCredit, openShare, Outfits, Photos, Picker, startTry } from './sheets'
import { canMake, get, isOffline, makeShot, patchItem, pool, saveOutfit, savedOf, spend, toggleSaved, useApp, type Shot } from './store'
import { addPiece, editPiece } from './Outfit'
import { Bar, Cap, CheckDot, Chip, Chips, Circ, Collage, cx, Ghost, H, Head, Icon, Img, Link, List, Main, P, Page, Pill, SaveBtn, Seg, SheetHead, Strip, Switch2, Tile, Toggle } from './ui'

const NOTE = 'Demo önizlemesi: yalnızca üst parçanın rengi ve kumaşı gösterilir.'
/** Son görseller: çevrimdışı mı */
function useOffline() {
  const off = useApp((s) => s.offline)
  const [n, setN] = useState(!navigator.onLine)
  useEffect(() => {
    const f = () => setN(!navigator.onLine)
    addEventListener('online', f)
    addEventListener('offline', f)
    return () => { removeEventListener('online', f); removeEventListener('offline', f) }
  }, [])
  return off || n
}
const todayLook = () => { const s = get(); return s.worn?.ids ?? s.liked[s.sel]?.ids ?? s.outfits[0]?.ids ?? LOOK.rain }

export function Studio() {
  const t = useT()
  const nav = useNav()
  const s = useApp()
  const off = useOffline()
  const pad = { paddingBottom: 'calc(var(--tab-h) + 20px)' }
  if (!s.ai) {
    const ids = todayLook()
    return (
      <div className="absolute inset-0 flex flex-col">
        <Head title={t('AI Studio')} sub={t('AI özellikleri kapalı')} />
        <div className="flex min-h-0 flex-1 flex-col px-5 pt-4" style={pad}>
          <div className="silver lift mx-1 flex min-h-0 flex-1 rounded-[40px] p-2"><Collage ids={ids} className="flex-1" /></div>
          <h2 className="t-h2 mt-5">{t('Düz kolaj')}</h2><P className="mt-1">{t('AI kapalıyken kombinlerini kolaj olarak paylaşabilirsin. Hak harcamaz.')}</P>
          <Main icon="share" h={56} className="mt-4 shrink-0" onClick={() => openShare(nav, { ids })}>{t('Kolajı paylaş')}</Main>
          <Link className="mx-auto mt-2 -mb-2" onClick={() => s.set({ ai: true })}>{t('AI özelliklerini aç')}</Link>
        </div>
      </div>
    )
  }
  const tool = (n: string, l: string, on: () => void) => <button key={l} type="button" onClick={on} className="flat pressable flex h-[100px] flex-1 flex-col justify-between rounded-[24px] p-3 text-[14px] leading-[18px] font-semibold"><Icon n={n} s={22} />{t(l)}</button>
  const open = (x: Shot) => (x.kind === 'share' ? openShare(nav, sharePic(x)) : nav.push('result', { id: x.id }))
  return (
    <div className="absolute inset-0 flex flex-col">
      <Head title={t('AI Studio')} sub={t('Bu ay {n} AI hakkın kaldı', { n: s.credits })} />
      <div className="scroll-y min-h-0 flex-1 px-5 pt-3" style={pad}>
        {off ? <div className="flat flex min-h-12 items-center gap-3 rounded-[24px] px-4 py-2 text-[15px] leading-5 font-medium"><Icon n="off" s={22} />{t('Bağlantı yok. Görsel, bağlantı gelince oluşur.')}</div> : <button type="button" onClick={() => nav.push('ask')} className="glass pressable flex h-12 w-full items-center gap-2 rounded-full px-4 text-[15px]"><Icon n="chat" s={22} /><b className="font-semibold">{t('AI Sor')}</b><span className="flex-1 truncate text-soft">{t('Kahverengi ile ne yakışır?')}</span><Icon n="right" s={20} /></button>}
        <div className="silver lift relative mt-[14px] h-[260px] overflow-hidden rounded-[40px] text-ink">
          <img src={modelSrc('model_tisort_yesil')} alt="" draggable={false} className="absolute top-[22px] right-[8px] w-[220px] max-w-none" />
          <div className="absolute top-6 left-6 w-[136px]"><h2 className="text-[28px] leading-[32px] font-bold tracking-[-0.5px]">{t('Üstümde gör')}</h2><p className="mt-2 text-[15px] leading-5">{t('Kombinini giymeden önce gör')}</p></div>
          <Main icon="spark" h={56} className="!absolute inset-x-[14px] bottom-[14px] !w-auto shadow-[0_8px_22px_rgba(20,30,50,.2)]" onClick={() => nav.openSheet(<Outfits onPick={(l) => { nav.closeSheet(); startTry(nav, l.ids) }} />)}>{t('Kombin seç')}</Main>
        </div>
        <div className="mt-3 flex gap-[10px]">
          {tool('photo', 'Satın almadan dene', () => nav.push('which'))}
          {tool('light', 'Fotoğrafı iyileştir', () => nav.openSheet(<Picker title={t('Hangi parça?')} onPick={(id) => { nav.closeSheet(); nav.push('enhance', { id }) }} />))}
          {tool('share', 'Paylaşım görseli', () => nav.openSheet(<Outfits onPick={(l) => { nav.closeSheet(); nav.push('shareimg', { ids: l.ids }) }} />))}
        </div>
        {!!s.shots.length && <><H className="!text-white">{t('Son görseller')}</H><div className="grid grid-cols-3 gap-[10px]">{s.shots.map((x) => <button key={x.id} type="button" aria-label={t(x.kind === 'share' ? 'Paylaşım görseli' : 'Üstümde gör')} onClick={() => open(x)} className="silver pressable h-[132px] overflow-hidden rounded-[22px]"><Thumb x={x} /></button>)}</div></>}
      </div>
    </div>
  )
}
const photoOf = (x: Shot) => (x.scene === 'flat' ? undefined : tryOn(x.ids, x.scene ? (x.scene === 'street' ? 'photo' : 'model') : x.who))
const sharePic = (x: Shot) => ({ ids: x.ids, photo: photoOf(x), ratio: x.ratio })
const Thumb = ({ x }: { x: Shot }) => { const p = photoOf(x); return p ? <img src={p} alt="" draggable={false} className="size-full scale-110 object-cover object-top" /> : <Collage ids={x.ids} className="h-full" shadow={false} /> }

/* ── Kimin üstünde ── */
export function Who({ params: { ids } }: { params: { ids?: string[] } }) {
  const t = useT()
  const nav = useNav()
  const s = useApp()
  const [w, setW] = useState<'model' | 'photo'>(s.who ?? 'model')
  const card = (k: 'model' | 'photo', a: string, b: string) => (
    <button type="button" aria-pressed={w === k} onClick={() => setW(k)} className="pressable flex-1"><div className={cx('silver relative h-[290px] overflow-hidden rounded-[32px]', w === k && 'ring3')}><img src={modelSrc(`${k === 'model' ? 'model' : 'sahne'}_tisort_siyah`)} alt="" draggable={false} className="absolute bottom-0 left-1/2 h-[97%] max-w-none -translate-x-1/2 object-cover" style={k === 'photo' ? { height: '100%' } : undefined} />{w === k && <span className="absolute top-3 right-3"><CheckDot /></span>}</div><p className="mt-4 text-[17px] font-semibold">{t(a)}</p><P className="mt-1 !text-[14px]">{t(b)}</P></button>
  )
  return (
    <Page head={<Bar />} foot={<Main onClick={() => (ids ? nav.replace : nav.push)(w === 'model' ? 'model' : 'photo', { ids })}>{t('Devam et')}</Main>}>
      <h1 className="t-big">{t('Kimin üstünde görelim?')}</h1><P className="mt-1 mb-8">{t('Seçimin hatırlanır, istediğin zaman değiştirirsin.')}</P>
      <div className="flex shrink-0 gap-3">{card('model', 'Modelim', 'Sana benzeyen, gerçekçi bir AI model')}{card('photo', 'Kendi fotoğrafım', 'Bir boy fotoğrafın yeter')}</div>
      {s.gift && <p className="mt-auto pt-6 text-center text-[15px] font-medium">{t('İlk denemen hediye, hak harcamaz.')}</p>}
    </Page>
  )
}
const SKIN = [['Çok açık', '#F3D9C6'], ['Açık', '#E5BC9B'], ['Buğday', '#CF9B71'], ['Esmer', '#A8744B'], ['Koyu esmer', '#7A4C30'], ['Koyu', '#4A2C1F']]
export function ModelScreen({ params: { ids, edit } }: { params: { ids?: string[]; edit?: boolean } }) {
  const t = useT()
  const nav = useNav()
  const s = useApp()
  const [m, setM] = useState(s.model)
  const up = (p: Partial<typeof m>) => setM({ ...m, ...p })
  const hair = m.g ? ['Kısa', 'Orta', 'Uzun'] : ['Kısa', 'Uzun', 'Başörtüsü']
  const Row = ({ l, children }: { l: string; children: ReactNode }) => <div className="flex min-h-[56px] shrink-0 items-center justify-between"><span className="text-[16px] font-semibold">{t(l)}</span><div className="flex items-center gap-[7px]">{children}</div></div>
  const save = () => { s.set({ model: m, who: 'model' }); toast(t('Modelin kaydedildi')); if (ids) nav.replace('tryon', { ids }); else nav.pop() }
  return (
    <Page head={<Bar title={t('Modelim')} />} foot={<><Main disabled={!m.g} onClick={save}>{t('Kaydet')}</Main><Cap>{t('Modeli oluşturmak hak harcamaz')}</Cap></>}>
      <div className="silver lift relative mx-1 h-[296px] shrink-0 overflow-hidden rounded-[40px] text-ink">
        {m.g ? <><Pill className="absolute top-[18px] left-[18px] z-10">{t('AI model')}</Pill><img src={modelSrc('model_tisort_siyah')} alt={t('Siyah tişörtlü model')} draggable={false} className="absolute top-6 left-1/2 max-w-none origin-top -translate-x-1/2 transition-transform duration-300" style={{ width: 258, transform: `scale(${0.94 + (m.size - 2) * 0.02 + (m.h - 178) * 0.002})` }} /></> : <div className="flex h-full flex-col items-center justify-center gap-3 px-8 text-center"><span className="pulse"><Icon n="spark" s={40} /></span><p className="text-[17px] font-semibold">{t('Modelin hazırlanıyor')}</p><p className="text-[14px] leading-5">{t('Kadın model görseli bu demoda henüz yok. Erkek modeli kullanabilirsin.')}</p></div>}
      </div>
      <div className="mt-3">
        <Row l="Model">{['Kadın', 'Erkek'].map((x, i) => <Chip key={x} on={m.g === i} onClick={() => up({ g: i, hair: i ? 0 : s.answers.hijab ? 2 : 0, h: i ? 178 : 166, size: i ? 3 : 2 })}>{t(x)}</Chip>)}</Row>
        <Row l="Boy"><button type="button" aria-label={t('Boyu azalt')} onClick={() => up({ h: Math.max(145, m.h - 1) })} className="flat pressable grid size-11 place-items-center rounded-full"><Icon n="minus" s={20} /></button><span className="w-[70px] text-center text-[16px] font-semibold tabular-nums">{m.h} cm</span><button type="button" aria-label={t('Boyu artır')} onClick={() => up({ h: Math.min(205, m.h + 1) })} className="flat pressable grid size-11 place-items-center rounded-full"><Icon n="plus" s={20} /></button></Row>
        <Row l="Beden">{['XS', 'S', 'M', 'L', 'XL'].map((x, i) => <button key={x} type="button" aria-pressed={m.size === i} onClick={() => up({ size: i })} className={cx('pressable size-11 rounded-full !text-center text-[15px] font-semibold', m.size === i ? 'blue' : 'flat')}>{x}</button>)}</Row>
        <Row l="Ten">{SKIN.map(([x, c], i) => <button key={x} type="button" aria-label={t(x)} aria-pressed={m.skin === i} onClick={() => up({ skin: i })} className="pressable size-9 rounded-full" style={{ background: c, boxShadow: m.skin === i ? '0 0 0 3px #1E62EB, 0 0 0 4.5px #fff' : undefined }} />)}</Row>
        <Row l="Saç">{hair.map((x, i) => <Chip key={x} on={m.hair === i} onClick={() => up({ hair: i })}>{t(x)}</Chip>)}</Row>
        <P className="mt-1 !text-[13px]">{t(edit ? 'Ayarların kaydedilir. Demoda tek bir örnek model görseli var.' : 'Demoda tek bir örnek model görseli var.')}</P>
      </div>
    </Page>
  )
}
export function PhotoScreen({ params: { ids } }: { params: { ids?: string[] } }) {
  const t = useT()
  const nav = useNav()
  const s = useApp()
  const choose = () => nav.openSheet(<><SheetHead title={t('Fotoğraf seç')} sub={t('Demo: örnek fotoğraf kullanılır. Kendi fotoğrafın istenmez.')} /><button type="button" aria-label={t('Örnek fotoğraf')} onClick={() => { s.set({ photo: true }); nav.closeSheet() }} className="pressable h-[210px] w-[140px] overflow-hidden rounded-[24px]"><img src={modelSrc('sahne_tisort_siyah')} alt="" className="size-full object-cover" /></button></>)
  const note = t('Fotoğrafın yalnızca deneme görsellerini oluşturmak için AI ile işlenir. İstediğin zaman silebilirsin.')
  if (s.photo) return (
    <Page head={<Bar title={t('Kendi fotoğrafım')} right={<Circ n="trash" label={t('Fotoğrafı sil')} onClick={() => nav.openSheet(<Confirm title={t('Fotoğraf silinsin mi?')} text={t('Fotoğrafın bu telefondan kaldırılır. Eski görsellerin kalır.')} yes={t('Fotoğrafı sil')} onYes={() => s.set({ photo: false, who: s.who === 'photo' ? null : s.who })} />)} />} />} foot={<div className="flex gap-[10px]"><Ghost className="w-[130px] shrink-0" onClick={choose}>{t('Değiştir')}</Ghost><Main onClick={() => { s.set({ who: 'photo' }); if (ids) nav.replace('tryon', { ids }); else { toast(t('Fotoğrafın kaydedildi')); nav.pop() } }}>{t('Bunu kullan')}</Main></div>}>
      <div className="lift relative mx-1 min-h-[280px] flex-1 overflow-hidden rounded-[40px]"><img src={modelSrc('sahne_tisort_siyah')} alt="" draggable={false} className="absolute inset-0 size-full object-cover" /></div><P className="mt-5">{note}</P>
    </Page>
  )
  return (
    <Page head={<Bar title={t('Kendi fotoğrafım')} />} foot={<div className="flex gap-3"><Main icon="photo" onClick={choose}>{t('Fotoğraf seç')}</Main><Circ big n="cam" label={t('Fotoğraf çek')} onClick={choose} /></div>}>
      <button type="button" onClick={choose} className="pressable mx-1 flex min-h-[240px] flex-1 flex-col items-center justify-center gap-4 rounded-[40px] bg-white/[.06] text-[17px] font-semibold" style={{ border: '1.5px dashed rgba(255,255,255,.4)' }}><Icon n="studio" s={64} w={1.3} />{t('Bir boy fotoğrafı ekle')}</button>
      <ul className="mt-5 flex shrink-0 flex-col gap-2">{['Karede yalnızca sen ol', 'Önden, ayakta ve boydan', 'Işık yüzüne gelsin'].map((x) => <li key={x} className="flex items-center gap-3 text-[16px] font-medium"><Icon n="check" s={18} />{t(x)}</li>)}</ul>
      <P className="mt-5 !text-[14px]">{note}</P>
    </Page>
  )
}

/* ── Üstümde gör ── */
export function TryOn({ params }: { params: { ids: string[] } }) {
  const t = useT()
  const nav = useNav()
  const s = useApp()
  const [ids, set] = useState(params.ids)
  const who = s.who ?? 'model'
  const setWho = (w: 'model' | 'photo') => (w === 'photo' && !s.photo ? nav.push('photo', {}) : s.set({ who: w }))
  const go = () => {
    if (!canMake()) return nav.openSheet(<NoCredit />)
    if (!pick(ids, 'Üst')) return toast(t('Denemek için bir üst parça ekle'))
    makeShot({ kind: 'try', ids, who })
    nav.replace('wait')
  }
  return (
    <Page head={<Bar title={t('Üstümde gör')} />} foot={<><Main icon="spark" onClick={go}>{t('Oluştur')}</Main><Cap>{s.gift ? t('İlk denemen hediye, hak harcamaz.') : s.credits ? t('1 hak kullanır, {n} hakkın var', { n: s.credits }) : t('1 hak kullanır, bu ay hakkın kalmadı')}</Cap></>}>
      <Seg items={[t('Modelim'), t('Kendi fotoğrafım')]} i={who === 'model' ? 0 : 1} onChange={(i) => setWho(i ? 'photo' : 'model')} />
      <div className="silver lift relative mx-1 mt-4 min-h-[230px] flex-1 overflow-hidden rounded-[40px]"><img src={modelSrc(who === 'model' ? 'model_tisort_siyah' : 'sahne_tisort_siyah')} alt="" draggable={false} className={cx('absolute inset-x-0 bottom-0 mx-auto', who === 'model' ? 'h-[96%] object-contain object-bottom' : 'size-full object-cover')} /></div>
      <div className="mt-4 shrink-0"><Strip ids={ids} out={ids.filter((i) => !s.closet.includes(i))} onPick={(id) => editPiece(nav, id, ids, set)} onAdd={() => addPiece(nav, ids, set)} /></div>
      <P className="mt-3 shrink-0">{t('Önizlemedir, beden garantisi değildir.')} {t(NOTE)}</P>
    </Page>
  )
}
export function Wait() {
  const t = useT()
  const nav = useNav()
  const top = useIsTop()
  const job = useApp((s) => s.job)
  const off = useOffline()
  const [first] = useState(job)
  useEffect(() => {
    if (job?.state === 'done' && !job.seen && top) {
      get().set({ job: { ...job, seen: true } })
      nav.replace('result', { id: job.shot.id })
    }
  }, [job, top, nav])
  const shot = (job ?? first)?.shot
  if (!shot) return <Page head={<Bar title={t('Üstümde gör')} />} />
  const fail = job?.state === 'fail'
  return (
    <Page head={<Bar title={t('Üstümde gör')} />} foot={fail ? <Main onClick={() => { if (isOffline()) toast(t('Hâlâ bağlantı yok')); makeShot(shot) }}>{t('Tekrar dene')}</Main> : <Ghost className="mx-auto w-[250px]" onClick={() => nav.home('today')}>{t('Gezmeye devam et')}</Ghost>}>
      <div className="silver lift relative mx-1 min-h-[240px] flex-1 overflow-hidden rounded-[40px] text-ink">
        <img src={tryOn(shot.ids, shot.who)} alt="" draggable={false} className="absolute inset-0 size-full object-cover object-top" style={fail ? { filter: 'grayscale(1)', opacity: 0.6 } : { filter: 'blur(16px) grayscale(.5)', transform: 'scale(1.05)' }} />
        {!fail && <><div className="shine absolute inset-0" /><span className="pulse absolute top-1/2 left-1/2 -mt-6 -ml-6"><Icon n="spark" s={48} /></span></>}
      </div>
      <div className="flex shrink-0 flex-col items-center py-6 text-center" role="status">{fail && <span className="mb-2 text-warn"><Icon n="warn" s={26} /></span>}<h1 className="t-big">{t(fail ? 'Görsel oluşturulamadı' : 'Hazırlanıyor')}</h1><P className="mt-1 max-w-[320px] !text-[16px] !leading-[22px]">{t(fail ? 'Bağlantı koptu. Hakkın harcanmadı, seçtiklerin duruyor.' : 'Beklemen gerekmiyor. Uygulamada gez, hazır olunca haber verelim.')}</P>
        {fail && off && get().offline && <Link onClick={() => { get().set({ offline: false }); toast(t('Bağlantı geri geldi')) }}>{t('Demo: bağlantıyı geri getir')}</Link>}</div>
    </Page>
  )
}
export function Result({ params: { id } }: { params: { id: string } }) {
  const t = useT()
  const nav = useNav()
  const s = useApp()
  const x = s.shots.find((y) => y.id === id)
  const [hold, setHold] = useState(false)
  if (!x) return null
  const top = pick(x.ids, 'Üst')!
  const saved = !!savedOf(x.ids, s)
  return (
    <Page head={<Bar title={t(G[top].name)} right={<Circ n="share" label={t('Paylaş')} onClick={() => openShare(nav, { ids: x.ids, photo: tryOn(x.ids, x.who) })} />} />} foot={<Main icon="save" onClick={() => { if (!saved) saveOutfit(x.ids); toast(t(saved ? 'Zaten kayıtlı' : 'Kombinlerine kaydedildi')) }}>{t(saved ? 'Kaydedildi' : 'Kaydet')}</Main>}>
      <div role="img" aria-label={t('Basılı tut, orijinal kıyafetini gör')} onPointerDown={() => setHold(true)} onPointerUp={() => setHold(false)} onPointerLeave={() => setHold(false)} onPointerCancel={() => setHold(false)} onContextMenu={(e) => e.preventDefault()} className="silver lift relative mx-1 grid min-h-[260px] flex-1 place-items-center overflow-hidden rounded-[40px]" style={{ touchAction: 'none' }}>
        <Pill className="absolute top-[18px] left-[18px] z-10">{t(hold ? 'Orijinal kıyafet' : 'AI önizleme')}</Pill>
        {hold ? <Img id={top} w={300} h={300} /> : <img src={tryOn(x.ids, x.who)} alt="" draggable={false} className="absolute inset-0 size-full object-cover" style={{ objectPosition: '50% 20%' }} />}
      </div>
      <P className="mt-4 shrink-0 text-center">{t(hold ? 'Bırakınca önizlemeye döner' : 'Basılı tut, orijinal kıyafetini gör')}</P>
      <p className="mt-1 text-center text-[13px] leading-[18px] text-soft">{t(NOTE)}</p>
      {!x.retried ? <Ghost h={48} className="mx-auto mt-3 w-[250px]" onClick={() => nav.openSheet(<Changed x={x} />)}>{t('Kıyafetim değişmiş')}</Ghost> : <p className="mt-3 text-center text-[14px] font-medium text-soft">{t('Ücretsiz yeniden oluşturma kullanıldı.')}</p>}
    </Page>
  )
}
function Changed({ x }: { x: Shot }) {
  const t = useT()
  const nav = useNav()
  const [v, setV] = useState<string[]>(['Renk'])
  return (
    <>
      <SheetHead title={t('Ne değişmiş?')} sub={t('Birden fazla seçebilirsin.')} />
      <div className="flex flex-wrap gap-2">{['Renk', 'Kesim', 'Boy', 'Desen', 'Yazı ya da logo'].map((c) => <Chip sheet key={c} on={v.includes(c)} onClick={() => setV(v.includes(c) ? v.filter((y) => y !== c) : [...v, c])}>{t(c)}</Chip>)}</div>
      <p className="mt-4 mb-3 text-[15px] font-medium">{t('Bir kez ücretsiz, hak harcamaz.')}</p>
      <Main icon="spark" disabled={!v.length} onClick={() => { const { id, ...rest } = x; makeShot({ ...rest, retried: true }, { free: true, replaces: id }); nav.closeSheet(); nav.replace('wait') }}>{t('Ücretsiz yeniden oluştur')}</Main>
    </>
  )
}
export function Which() {
  const t = useT()
  const nav = useNav()
  const [v, setV] = useState('Tişört')
  const tags: [string, number, number][] = [['Şapka', 69, 11], ['Tişört', 51, 29], ['Pantolon', 37, 56.5], ['Bot', 8, 75]]
  return (
    <Page head={<Bar title={t('Satın almadan dene')} />} foot={<Main onClick={() => (v === 'Tişört' ? startTry(nav, ['tisort_beyaz', 'pantolon_siyah'].filter((i) => i !== 'pantolon_siyah' || get().closet.includes(i))) : toast(t('Demoda yalnızca tişört denenebiliyor')))}>{v === 'Tişört' ? t('Tişörtü dene') : t('{x} dene', { x: t(v) })}</Main>}>
      <div className="lift relative mx-1 min-h-[280px] flex-1 overflow-hidden rounded-[40px]"><img src={modelSrc('ekran_goruntusu')} alt={t('Mağazadan ekran görüntüsü')} draggable={false} className="absolute inset-0 size-full object-cover" />{tags.map(([x, l, tp]) => <button key={x} type="button" aria-pressed={v === x} onClick={() => setV(x)} className="pressable absolute flex h-11 items-center gap-1 rounded-full px-4 text-[15px] font-semibold" style={{ left: `${l}%`, top: `${tp}%`, background: v === x ? '#1E62EB' : 'rgba(23,23,26,.94)' }}>{v === x && <Icon n="check" s={18} />}{t(x)}</button>)}</div>
      <h1 className="t-big mt-5">{t('Hangisini deneyelim?')}</h1><P className="mt-1">{t('Görselde 4 parça bulduk.')}</P>
    </Page>
  )
}

/* ── Fotoğrafı iyileştir ── */
const DULL = 'brightness(.72) saturate(.55) sepia(.18)'
const TAUPE = 'linear-gradient(180deg,#8E8375,#6F6558)'
export function Enhance({ params: { id } }: { params: { id: string } }) {
  const t = useT()
  const nav = useNav()
  const s = useApp()
  const [x, setX] = useState(50)
  const [o, setO] = useState({ l: true, w: true, b: true })
  const [busy, setBusy] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const move = (e: RPE) => { if (e.type === 'pointermove' && !e.buttons) return; const r = box.current!.getBoundingClientRect(); setX(Math.min(96, Math.max(4, ((e.clientX - r.left) / r.width) * 100))) }
  const go = () => {
    if (!s.credits) return nav.openSheet(<NoCredit />)
    if (isOffline()) return toast(t('Bağlantı yok. Hakkın harcanmadı.'))
    setBusy(true)
    setTimeout(() => { spend(); patchItem(id, { clean: true }); setBusy(false); toast(t('Fotoğraf iyileştirildi')); if (get().closet.includes(id)) nav.pop() }, 1500)
  }
  const row = (k: 'l' | 'w' | 'b', n: string, a: string, b: string) => <Switch2 icon={n} a={t(a)} b={t(b)} on={o[k]} onClick={() => setO({ ...o, [k]: !o[k] })} />
  return (
    <Page head={<Bar title={t('Fotoğrafı iyileştir')} />} foot={<><Main icon="spark" disabled={busy || !(o.l || o.w || o.b)} onClick={go}>{t(busy ? 'Hazırlanıyor' : 'Uygula')}</Main><Cap>{t('1 hak kullanır, orijinal saklanır')}</Cap></>}>
      <div ref={box} role="slider" aria-label={t('Öncesi ve sonrası arasında kaydır')} aria-valuenow={Math.round(x)} tabIndex={0} onKeyDown={(e) => { if (e.key === 'ArrowLeft') setX(Math.max(4, x - 4)); if (e.key === 'ArrowRight') setX(Math.min(96, x + 4)) }} onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); move(e) }} onPointerMove={move} className="lift relative mx-1 h-[330px] shrink-0 overflow-hidden rounded-[40px]" style={{ touchAction: 'none' }}>
        <div className={cx('absolute inset-0 grid place-items-center', o.b && 'silver')} style={{ background: o.b ? undefined : TAUPE, filter: o.w ? undefined : 'contrast(1.05)' }}><div style={{ filter: o.l ? undefined : DULL }}><Img id={id} w={290} h={250} /></div></div>
        <div className="absolute inset-0 grid place-items-center" style={{ background: TAUPE, clipPath: `inset(0 ${100 - x}% 0 0)` }}><div style={{ filter: DULL }}><Img id={id} w={290} h={250} /></div></div>
        {busy && <div className="shine absolute inset-0" />}
        <div className="absolute inset-y-0 w-[3px] -translate-x-1/2 bg-white" style={{ left: `${x}%` }}><span className="absolute top-1/2 left-1/2 flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-ink"><Icon n="left" s={18} /><Icon n="right" s={18} /></span></div>
        <Pill className="absolute bottom-[18px] left-[18px]">{t('Önce')}</Pill><Pill className="absolute right-[18px] bottom-[18px]">{t('Sonra')}</Pill>
      </div>
      <div className="flat mt-4 shrink-0 rounded-[28px] py-1">{row('l', 'light', 'Işık', 'Rengi gerçeğine yaklaştırır')}{row('w', 'iron', 'Kırışıklık', 'Kumaşı düzeltir, kesimi bozmaz')}{row('b', 'photo', 'Arka plan', 'Temiz zemine alır')}</div>
      <div className="mt-[10px] shrink-0"><List rows={[{ icon: 'brush', label: t('Fırçayla düzelt'), value: t('Ücretsiz'), onClick: () => nav.push('brush', { id }) }]} /></div>
    </Page>
  )
}
type Stroke = { e: boolean; s: number; p: [number, number][] }
export function Brush({ params: { id } }: { params: { id: string } }) {
  const t = useT()
  const nav = useNav()
  const [mode, setMode] = useState(0)
  const [size, setSize] = useState(34)
  const [st, setSt] = useState<Stroke[]>([])
  const cv = useRef<HTMLCanvasElement>(null)
  const cur = useRef<Stroke | null>(null)
  const draw = (list: Stroke[]) => {
    const c = cv.current
    if (!c) return
    const w = c.clientWidth, h = c.clientHeight, d = 2
    if (c.width !== w * d) { c.width = w * d; c.height = h * d }
    const x = c.getContext('2d')!
    x.setTransform(d, 0, 0, d, 0, 0)
    x.clearRect(0, 0, w, h)
    // Silinmesi gereken arka plan kalıntıları
    const line = (p: [number, number][], s: number, e: boolean) => { x.globalCompositeOperation = e ? 'destination-out' : 'source-over'; x.strokeStyle = x.fillStyle = '#857B6E'; x.lineWidth = s; x.lineCap = x.lineJoin = 'round'; x.beginPath(); p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); if (p.length === 1) x.lineTo(p[0][0] + 0.1, p[0][1]); x.stroke() }
    line([[w * 0.14, h * 0.7], [w * 0.3, h * 0.8], [w * 0.5, h * 0.83], [w * 0.7, h * 0.8]], 24, false)
    line([[w * 0.8, h * 0.18], [w * 0.88, h * 0.26]], 20, false)
    list.forEach((k) => line(k.p, k.s, k.e))
  }
  useEffect(() => { draw(st) })
  const pt = (e: RPE): [number, number] => { const c = cv.current!, r = c.getBoundingClientRect(), k = c.clientWidth / r.width; return [(e.clientX - r.left) * k, (e.clientY - r.top) * k] }
  return (
    <Page head={<Bar title={t('Fırça')} right={<Circ n="undo" label={t('Geri al')} onClick={() => setSt(st.slice(0, -1))} />} />} foot={<><Main onClick={() => { toast(t(st.length ? 'Düzeltme kaydedildi' : 'Değişiklik yok')); nav.pop() }}>{t('Bitti')}</Main><Cap>{t('Fırça ücretsiz, orijinal saklanır')}</Cap></>}>
      <div className="silver lift relative mx-1 grid min-h-[260px] flex-1 place-items-center overflow-hidden rounded-[40px]">
        <canvas ref={cv} className="absolute inset-0 z-10 size-full" style={{ touchAction: 'none' }} onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); cur.current = { e: mode === 0, s: size, p: [pt(e)] }; draw([...st, cur.current]) }} onPointerMove={(e) => { if (cur.current) { cur.current.p.push(pt(e)); draw([...st, cur.current]) } }} onPointerUp={() => { if (cur.current) { const k = cur.current; cur.current = null; setSt((v) => [...v, k]) } }} />
        <Img id={id} w={290} h={260} className="relative -mt-10" />
      </div>
      <Seg className="mt-5" items={[t('Sil'), t('Geri getir')]} i={mode} onChange={setMode} />
      <label className="mt-4 flex h-11 shrink-0 items-center gap-4 text-[16px] font-semibold">{t('Boyut')}<input type="range" min={12} max={70} value={size} onChange={(e) => setSize(+e.target.value)} className="flex-1" /></label>
      <P>{t('Kalan arka planı parmağınla boya.')}</P>
    </Page>
  )
}

/* ── Paylaşım görseli ── */
export function ShareImage({ params: { ids } }: { params: { ids: string[] } }) {
  const t = useT()
  const nav = useNav()
  const s = useApp()
  const [r, setR] = useState(0)
  const [sc, setSc] = useState<'studio' | 'street' | 'flat'>('street')
  const [busy, setBusy] = useState(false)
  const img = sc === 'flat' ? undefined : tryOn(ids, sc === 'street' ? 'photo' : 'model')
  const ratio = r ? 'post' : 'story'
  const go = () => {
    const free = sc === 'flat'
    if (!free && !s.credits) return nav.openSheet(<NoCredit />)
    if (!free && isOffline()) return toast(t('Bağlantı yok. Hakkın harcanmadı.'))
    setBusy(true)
    setTimeout(() => {
      if (!free) spend()
      const x: Shot = { id: Math.random().toString(36).slice(2), kind: 'share', ids, who: sc === 'street' ? 'photo' : 'model', scene: sc, ratio }
      get().set({ shots: [x, ...get().shots] })
      setBusy(false)
      openShare(nav, sharePic(x))
    }, free ? 200 : 1600)
  }
  return (
    <Page head={<Bar title={t('Paylaşım görseli')} />} foot={<><Main icon="spark" disabled={busy} onClick={go}>{t(busy ? 'Hazırlanıyor' : 'Oluştur')}</Main><Cap>{t('1 hak kullanır. Düz kolaj ücretsiz.')}</Cap></>}>
      <Seg items={[t('Hikaye'), t('Gönderi')]} i={r} onChange={setR} />
      <div className="mt-4 grid min-h-[230px] flex-1 place-items-center overflow-hidden"><div className="silver relative h-full max-h-[388px] max-w-full overflow-hidden rounded-[28px]" style={{ aspectRatio: r ? '4/5' : '9/16' }}><Pill className="absolute top-3 left-3 z-10">{t('Örnek sahne')}</Pill>{img ? <img src={img} alt="" draggable={false} className="absolute inset-0 size-full object-cover" /> : <Collage ids={ids} className="absolute inset-0" />}{busy && <div className="shine absolute inset-0" />}</div></div>
      <div className="mt-4 flex shrink-0 gap-[10px] pb-1">{([['studio', 'Stüdyo'], ['street', 'Sokak'], ['flat', 'Düz kolaj']] as const).map(([k, l]) => <button key={k} type="button" aria-pressed={sc === k} onClick={() => setSc(k)} className="pressable flex-1 pt-[5px] !text-center text-[14px] font-semibold"><span className={cx('silver mb-2 block h-[82px] overflow-hidden rounded-[22px]', sc === k && 'ring3')}>{k === 'flat' ? <Collage ids={ids} className="h-full" shadow={false} /> : <img src={tryOn(ids, k === 'street' ? 'photo' : 'model')} alt="" className="size-full object-cover object-[50%_12%]" />}</span>{t(l)}</button>)}</div>
    </Page>
  )
}

/* ── AI Sor ── */
export function AskAi() {
  const t = useT()
  const nav = useNav()
  const s = useApp()
  const [ms, setMs] = useState<Msg[]>([])
  const [busy, setBusy] = useState(false)
  const [q, setQ] = useState('')
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => { const box = end.current?.parentElement; box?.scrollTo({ top: ms.length > 2 ? box.scrollHeight : 0, behavior: 'smooth' }) }, [ms, busy])
  const send = (x: string) => {
    if (!x.trim() || busy) return
    if (isOffline()) return toast(t('Bağlantı yok. Biraz sonra yeniden dene.'))
    const last = [...ms].reverse().find((m) => m.looks || m.items)
    setMs([...ms, { me: x.trim() }])
    setQ('')
    setBusy(true)
    setTimeout(() => { setMs((v) => [...v, answer(x, pool(), last)]); setBusy(false) }, 900)
  }
  return (
    <Page
      head={<Bar title={t('AI Sor')} right={!!ms.length && <Circ n="edit" label={t('Yeni soru')} onClick={() => setMs([])} />} />}
      foot={<><form onSubmit={(e) => (e.preventDefault(), send(q))} className="glass flex h-14 items-center gap-2 rounded-full pr-[6px] pl-[18px]"><input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t(ms.length ? 'Devam et' : 'Sorunu yaz')} aria-label={t('Sorunu yaz')} enterKeyHint="send" maxLength={160} className="min-w-0 flex-1 bg-transparent text-[16px] font-medium outline-none" /><button type="submit" aria-label={t('Gönder')} className="pressable grid size-11 place-items-center rounded-full bg-white !text-ink"><Icon n="up" /></button></form><p className="mt-2 text-center text-[12px] text-soft">{t('AI yanılabilir. Sorular görsel hakkını harcamaz.')}</p></>}
    >
      {!ms.length && <><h1 className="t-big mt-3">{t('Ne giymek istiyorsun?')}</h1><P className="mt-1 mb-6 !text-[16px]">{t('Cevapları dolabındaki parçalarla veririm.')}</P><div className="flex flex-col gap-3">{QUESTIONS.map((x) => <button key={x} type="button" onClick={() => send(t(x))} className="flat pressable flex min-h-[62px] shrink-0 items-center gap-3 rounded-[28px] px-5 py-2 text-[16px] leading-[21px] font-semibold"><span className="flex-1">{t(x)}</span><Icon n="right" s={20} /></button>)}</div></>}
      {ms.map((m, i) => (m.me ? <p key={i} className="mt-4 max-w-[270px] shrink-0 self-end rounded-[22px_22px_6px_22px] bg-white/[.18] px-4 py-[11px] text-[16px] leading-[22px] font-medium first:mt-0">{m.me}</p> : <Reply key={i} m={m} last={i === ms.length - 1} send={send} />))}
      {busy && <div className="mt-5 flex shrink-0 gap-[6px] px-1" role="status" aria-label={t('Hazırlanıyor')}>{[0, 1, 2].map((i) => <span key={i} className="dot size-[9px] rounded-full bg-white" style={{ animationDelay: `${i * 0.18}s` }} />)}</div>}
      <div ref={end} className="h-3 shrink-0" />
      {!s.closet.length && <P>{t('Dolabın boş. Önce birkaç parça ekle.')}</P>}
      <span hidden>{nav.tab}</span>
    </Page>
  )
}
function Reply({ m, last, send }: { m: Msg; last: boolean; send: (x: string) => void }) {
  const t = useT()
  const nav = useNav()
  const s = useApp()
  const [i, setI] = useState(0)
  const l: Look | undefined = m.looks?.[i]
  const saved = l && s.outfits.some((o) => keyOf(o.ids) === keyOf(l.ids))
  const save = () => { toggleSaved(l!.ids, l!.name); toast(t(saved ? 'Kayıtlardan çıkarıldı' : 'Kombinlerine kaydedildi')) }
  const open = (x: Look) => nav.push('outfit', { ids: x.ids, name: x.name, why: x.why || undefined })
  return (
    <div className="mt-4 shrink-0">
      <p className="text-[16px] leading-[23px]">{t(m.text!, m.v && Object.fromEntries(Object.entries(m.v).map(([k, v]) => [k, t(v)])))}</p>
      {m.looks?.length === 1 && <div className="silver lift relative mt-4 h-[300px] rounded-[40px] p-2" onClick={() => open(l!)}><SaveBtn on={!!saved} onClick={save} /><Collage ids={l!.ids} className="h-full" /></div>}
      {m.looks && m.looks.length > 1 && <div className="scroll-x nosnap -mx-5 mt-3 flex gap-4 px-5 py-2">{m.looks.map((x, j) => <button key={j} type="button" aria-pressed={i === j} onClick={() => (i === j ? open(x) : setI(j))} className="pressable w-[236px] shrink-0"><div className={cx('silver relative h-[262px] rounded-[36px] p-1', i === j && 'ring3')}><Collage ids={x.ids} className="h-full" />{i === j && <span className="absolute top-4 right-4"><CheckDot /></span>}</div><p className="mt-3 text-[17px] font-semibold">{t(x.name)}</p>{m.notes?.[j] && <P>{t(m.notes[j])}</P>}</button>)}</div>}
      {m.items && <><H>{t('Dolabında uyanlar')}</H><div className="grid grid-cols-3 gap-[10px]">{m.items.map((x) => <Tile key={x} id={x} w="100%" onClick={() => nav.push('item', { id: x })} />)}</div></>}
      {m.extra && <section className="flat mt-4 rounded-[28px] px-5 py-4"><p className="text-[14px] font-medium text-soft">{t('Tamamlayan parça')}</p><p className="mt-1 text-[17px] font-semibold">{t(m.extra)}</p></section>}
      {l && <div className="mt-4 flex gap-[10px]">{m.looks!.length > 1 && <Ghost h={56} className="w-[110px] shrink-0" onClick={save}>{t(saved ? 'Kaydedildi' : 'Kaydet')}</Ghost>}<Main icon="spark" h={56} onClick={() => startTry(nav, l.ids)}>{t('Üstümde gör')}</Main></div>}
      {m.items && <Main icon="plus" h={56} className="mt-4" onClick={() => nav.push('builder', { ids: m.items!.filter((x, j, a) => a.findIndex((y) => G[y].cat === G[x].cat) === j) })}>{t('Bunlarla kombin yap')}</Main>}
      {last && m.chips && <Chips className="mt-3">{m.chips.map((c) => <Chip key={c} onClick={() => send(t(c))}>{t(c)}</Chip>)}</Chips>}
    </div>
  )
}
export { Photos, src, Toggle }
