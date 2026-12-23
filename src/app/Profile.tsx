/** Profil ve alt sayfaları */
import { useState, type ReactNode } from 'react'
import { useNav, type NavApi } from '../shell/navigation'
import { toast } from '../shell/toast'
import { modelSrc } from './data'
import { useT, type Lang } from './i18n'
import { Offer } from './Onboarding'
import { Ask, Confirm, Weather } from './sheets'
import { download } from './share'
import { get, scenario, startPlan, useApp, type Scenario } from './store'
import { Bar, Circ, Col, cx, Foot, H, Icon, Img, Link, List, Main, P, Page, Radio, SheetHead, Switch2 } from './ui'

export const SCENES: [Scenario, string, string][] = [['sample', 'hang', 'Örnek dolap, 25 parça'], ['planned', 'plan', 'Planlı gün'], ['evening', 'moon', 'Akşam bildirimi'], ['offline', 'off', 'Bağlantı yok'], ['nocredit', 'spark', 'AI hakkı bitti'], ['first', 'user', 'İlk açılış']]
export const STYLES = ['Modern', 'Vintage', 'Minimal', 'Klasik', 'Sokak', 'Bohem']
export const GOALS: [string, string, string][] = [['sun', 'Sabah karar veremiyorum', 'Sabah karar vermek'], ['undo', 'Hep aynı şeyleri giyiyorum', 'Farklı giyinmek'], ['photo', 'Almadan denemek istiyorum', 'Almadan denemek'], ['spark', 'Tarzımı arıyorum', 'Tarzımı bulmak']]
const lines = (s: ReturnType<typeof get>) => s.plan_ === 'free' ? 'Ücretsiz' : s.plan_ === 'trial' ? 'Pro deneme' : s.plan_ === 'yearly' ? 'Pro, yıllık' : 'Pro, aylık'

export function Profile() {
  const t = useT()
  const nav = useNav()
  const s = useApp()
  const n = (v: number, l: string) => <div className="flat flex flex-1 flex-col items-center rounded-[24px] py-3"><span className="text-[20px] leading-6 font-bold">{v}</span><span className="text-[14px] leading-5 text-soft">{t(l)}</span></div>
  return (
    <div className="absolute inset-0 flex flex-col">
      <header className="flex shrink-0 items-center px-5 pb-3" style={{ paddingTop: 'calc(var(--top) + 6px)' }}><h1 className="t-title flex-1">{t('Profil')}</h1><Circ n="x" label={t('Kapat')} onClick={nav.pop} /></header>
      <div className="scroll-y min-h-0 flex-1 px-5" style={{ paddingBottom: 'calc(var(--foot) + 12px)' }}>
        <button type="button" onClick={() => nav.openSheet(<Ask title={t('Adın')} value={s.name} onSave={(v) => s.set({ name: v })} />)} className="pressable flex items-center gap-4"><span className="silver block size-[72px] overflow-hidden rounded-full"><img src={modelSrc('model_tisort_siyah')} alt="" className="w-full origin-[50%_14%] scale-[2.1] translate-y-[14px]" /></span><span><span className="block text-[22px] leading-7 font-bold">{s.name}</span><span className="text-[15px] text-soft">{t('Düzenle')}</span></span></button>
        <div className="mt-5 flex gap-[10px]">{n(s.closet.length, 'parça')}{n(s.outfits.length, 'kombin')}{n(s.credits, 'AI hakkı')}</div>
        <div className="mt-4"><List rows={[{ icon: 'studio', label: t('Modelim ve fotoğrafım'), onClick: () => nav.push('who', {}) }, { icon: 'card', label: t('Planım'), value: t(lines(s)), onClick: () => (s.plan_ === 'free' ? nav.push('offer') : nav.openSheet(<MyPlan />)) }]} /></div>
        <H>{t('Tercihler')}</H>
        <List rows={[
          { icon: 'hang', label: t('Stilim'), value: s.answers.styles.map((x) => t(x)).join(', '), onClick: () => nav.push('style') },
          { icon: 'bell', label: t('Bildirimler'), value: s.remind ? s.remindAt : t('Kapalı'), onClick: () => nav.push('notify') },
          { icon: 'pin', label: t('Hava ve konum'), value: s.city ? t(s.city) : t('Kapalı'), onClick: () => nav.openSheet(<Weather />) },
          { icon: 'moon', label: t('Görünüm'), value: t('Koyu'), onClick: () => nav.openSheet(<Look />) },
          { icon: 'globe', label: t('Dil'), value: s.lang === 'tr' ? 'Türkçe' : 'English', onClick: () => openLang(nav) },
          { icon: 'spark', label: t('AI özellikleri'), on: s.ai, onClick: () => s.set({ ai: !s.ai }) },
        ]} />
        <H>{t('Hesap')}</H>
        <List rows={[{ icon: 'cloud', label: t('Yedekleme'), value: t(s.backup ? 'Açık' : 'Kapalı'), onClick: () => nav.push('backup') }, { icon: 'lock', label: t('Verilerim ve gizlilik'), onClick: () => nav.push('mydata') }, { icon: 'help', label: t('Yardım'), onClick: () => nav.push('help') }]} />
        <H>{t('Demo durumları')}</H>
        <List rows={SCENES.map(([k, icon, l]) => ({ icon, label: t(l), onClick: () => { nav.home('today'); setTimeout(() => scenario(k), 60) } }))} />
        <p className="mt-6 text-center text-[14px] text-soft">{t('Outfox Closet AI, sürüm 2.0')}</p>
      </div>
    </div>
  )
}
export const openLang = (nav: NavApi) => nav.openSheet(<LangSheet />)
function LangSheet() {
  const t = useT()
  const nav = useNav()
  const s = useApp()
  return <><SheetHead title={t('Dil')} /><Col>{([['tr', 'Türkçe'], ['en', 'English']] as [Lang, string][]).map(([k, l]) => <Radio key={k} icon="globe" a={l} on={s.lang === k} onClick={() => s.set({ lang: k })} />)}</Col><Foot>{t('Uygulamanın dili hemen değişir.')}</Foot><Main className="mt-4" onClick={nav.closeSheet}>{t('Tamam')}</Main></>
}
function Look() {
  const t = useT()
  const nav = useNav()
  const soon = () => toast(t('Açık tema henüz tasarlanmadı'))
  return <><SheetHead title={t('Görünüm')} /><Col><Radio icon="studio" a={t('Cihazla aynı')} on={false} onClick={soon} /><Radio icon="moon" a={t('Koyu')} on onClick={() => {}} /><Radio icon="sun" a={t('Açık')} on={false} onClick={soon} /></Col><Main className="mt-5" onClick={nav.closeSheet}>{t('Tamam')}</Main></>
}
function MyPlan() {
  const t = useT()
  const nav = useNav()
  const s = useApp()
  return <><SheetHead title={t(lines(s))} sub={t('Ayda 100 AI görseli')} /><p className="text-[16px] leading-[22px]">{t('Bu bir demo. Ödeme alınmadı ve abonelik başlamadı.')}</p><Main className="mt-5" onClick={nav.closeSheet}>{t('Tamam')}</Main><Link className="mx-auto mt-2" onClick={() => { startPlan('free'); nav.closeSheet(); toast(t('Ücretsiz plana dönüldü')) }}>{t('Ücretsiz plana dön')}</Link></>
}
export function OfferScreen() {
  const nav = useNav()
  return <Offer onDone={nav.pop} onBack={nav.pop} />
}

const many = (v: string[], set: (x: string[]) => void, x: string) => set(v.includes(x) ? v.filter((y) => y !== x) : [...v, x])
function Multi({ title, opts, value, onChange }: { title: string; opts: string[]; value: string[]; onChange: (v: string[]) => void }) {
  const t = useT()
  const nav = useNav()
  const [v, setV] = useState(value)
  return <><SheetHead title={title} sub={t('Birden fazla seçebilirsin.')} /><Col>{opts.map((o) => <Radio key={o} icon="hang" a={t(o)} on={v.includes(o)} onClick={() => many(v, (x) => { setV(x); onChange(x) }, o)} />)}</Col><Main className="mt-5" onClick={nav.closeSheet}>{t('Tamam')}</Main></>
}
function One({ title, opts, value, onPick }: { title: string; opts: string[]; value: number; onPick: (i: number) => void }) {
  const t = useT()
  const nav = useNav()
  return <><SheetHead title={title} /><Col>{opts.map((o, i) => <Radio key={o} icon="hang" a={t(o)} on={value === i} onClick={() => { onPick(i); nav.closeSheet() }} />)}</Col></>
}
export const DISLIKES = ['Dar kesim', 'Kısa boy', 'Topuklu', 'Parlak renkler', 'Desenli parçalar']
export function Style() {
  const t = useT()
  const nav = useNav()
  const s = useApp()
  const a = s.answers
  const up = (p: Partial<typeof a>) => s.set({ answers: { ...get().answers, ...p }, deck: [], phase: 'gift' })
  const none = t('Seçilmedi')
  const rows: [string, string, () => void][] = [
    ['Tarzım', a.styles.map((x) => t(x)).join(', '), () => nav.openSheet(<Multi title={t('Tarzım')} opts={STYLES} value={a.styles} onChange={(styles) => up({ styles })} />)],
    ['Giyerim dediklerim', a.looks.length ? t('{n} kombin', { n: a.looks.length }) : '', () => nav.push('requiz', { step: 3 })],
    ['Sevmediklerim', a.dislikes.map((x) => t(x)).join(', '), () => nav.openSheet(<Multi title={t('Sevmediklerim')} opts={DISLIKES} value={a.dislikes} onChange={(dislikes) => up({ dislikes })} />)],
    ['Öneriler', t(['Kadın giyim', 'Erkek giyim', 'Karışık giyim'][a.wear]), () => nav.openSheet(<One title={t('Öneriler')} opts={['Kadın giyim', 'Erkek giyim', 'Karışık']} value={a.wear} onPick={(wear) => up({ wear })} />)],
    ['Amacım', t(GOALS[a.goal][2]), () => nav.openSheet(<One title={t('Amacım')} opts={GOALS.map((g) => g[2])} value={a.goal} onPick={(goal) => up({ goal })} />)],
  ]
  return (
    <Page head={<Bar title={t('Stilim')} />} foot={<Main onClick={() => nav.push('requiz', { step: 1 })}>{t('Soruları yeniden cevapla')}</Main>}>
      <P className="mb-3">{t('Önerilerini bu cevaplara göre hazırlarız.')}</P>
      <div className="flat shrink-0 rounded-[28px] py-1">{rows.map(([l, v, on]) => <button key={l} type="button" onClick={on} className="pressable flex min-h-[60px] w-full items-center gap-3 px-4"><span className="min-w-0 flex-1"><span className="block text-[14px] leading-[18px] text-soft">{t(l)}</span><span className="block truncate text-[16px] leading-[22px] font-semibold">{v || none}</span></span><Icon n="right" s={20} /></button>)}</div>
      {!!s.banned.length && <><H>{t('Bir daha önerilmesin')}</H><Col>{s.banned.map((b, i) => <div key={b.join()} className="flat flex shrink-0 items-center gap-2 rounded-[28px] p-3">{b.map((id) => <span key={id} className="silver grid size-[60px] place-items-center rounded-[16px]"><Img id={id} w={46} h={48} /></span>)}<Link className="ml-auto" onClick={() => { s.set({ banned: s.banned.filter((_, j) => j !== i) }); toast(t('Yeniden önerilebilir')) }}>{t('Geri al')}</Link></div>)}</Col></>}
    </Page>
  )
}
export function Notify() {
  const t = useT()
  const nav = useNav()
  const s = useApp()
  const Box = ({ children }: { children: ReactNode }) => <div className="flat shrink-0 rounded-[28px]">{children}</div>
  return (
    <Page head={<Bar title={t('Bildirimler')} />}>
      <H className="!mt-0">{t('Akşam hatırlatması')}</H>
      <List rows={[{ icon: 'bell', label: t('Yarını planla'), on: s.remind, onClick: () => s.set({ remind: !s.remind }) }, ...(s.remind ? [{ icon: 'clock', label: t('Saat'), value: s.remindAt, onClick: () => nav.openSheet(<One title={t('Saat')} opts={['18.00', '19.00', '20.00', '21.00', '22.00']} value={['18.00', '19.00', '20.00', '21.00', '22.00'].indexOf(s.remindAt)} onPick={(i) => s.set({ remindAt: ['18.00', '19.00', '20.00', '21.00', '22.00'][i] })} />) }] : [])]} />
      <P className="mt-3">{t('Yarının havasını söyler, kombinini seçmeni hatırlatır. Planın hazırsa gelmez.')}</P>
      {s.remind && <Link className="-ml-3 self-start" onClick={() => s.set({ lock: true })}>{t('Bildirimi önizle')}</Link>}
      <H>{t('AI Studio')}</H>
      <Box><Switch2 icon="spark" a={t('Görselim hazır olunca')} b={t('Uygulamada gezerken haber verir')} on={s.notifyReady} onClick={() => s.set({ notifyReady: !s.notifyReady })} /></Box>
      <P className="mt-3">{t('Reklam ve kampanya bildirimi göndermeyiz.')}</P>
    </Page>
  )
}
export function Backup() {
  const t = useT()
  const s = useApp()
  return (
    <Page head={<Bar title={t('Yedekleme')} />} foot={<><p className="mb-4 text-center text-[15px] font-medium">{t(s.backup ? 'Demo: gerçek hesap açılmadı, veri gönderilmedi.' : 'Giriş yapmadan da her şeyi kullanabilirsin.')}</p>{s.backup ? <Main onClick={() => s.set({ backup: false })}>{t('Çıkış yap')}</Main> : <Main onClick={() => { s.set({ backup: true }); toast(t('Yedekleme açıldı')) }}>{t('Apple ile giriş yap')}</Main>}</>}>
      <div className="my-auto flex flex-col items-center py-6 text-center"><span className="silver lift grid size-[140px] place-items-center rounded-[40px] text-ink"><Icon n={s.backup ? 'check' : 'cloud'} s={64} w={1.4} /></span><h1 className="t-big mt-10">{t(s.backup ? 'Dolabın yedekte' : 'Dolabın kaybolmasın')}</h1><P className="mt-2 max-w-[320px] !text-[16px] !leading-[22px]">{t('Giriş yaparsan parçaların, kombinlerin ve planın yedeklenir. Telefon değiştirince geri gelir.')}</P></div>
    </Page>
  )
}
const FAQ: [string, string][] = [
  ['AI hakkım ne zaman yenilenir?', 'Ücretsiz planda her ayın ilk günü 5 hak yenilenir. Kullanmadığın haklar sonraki aya geçmez.'],
  ['Kıyafetim görselde değişti', 'Görselin altındaki “Kıyafetim değişmiş” düğmesine dokun. Bir kez ücretsiz yeniden oluşturulur.'],
  ['Parça yanlış etiketlendi', 'Dolap’ta parçayı aç ve etiketlerin yanındaki kaleme dokun. Tür, renk ve mevsimi değiştirebilirsin.'],
  ['Aboneliği nasıl iptal ederim?', 'App Store ayarlarında Abonelikler’den iptal edersin. Dönem sonuna kadar Pro açık kalır.'],
]
const LEGAL = 'Bu bir portfolyo demosudur. Hesap açılmaz, ödeme alınmaz, fotoğraf istenmez. Seçimlerin yalnızca bu tarayıcıda saklanır ve Verilerim’den silinir.'
const Info = ({ a, b }: { a: string; b: string }) => { const t = useT(); const nav = useNav(); return <><SheetHead title={t(a)} /><p className="text-[16px] leading-[23px]">{t(b)}</p><Main className="mt-6" onClick={nav.closeSheet}>{t('Tamam')}</Main></> }
export const openInfo = (nav: NavApi, a: string, b = LEGAL) => nav.openSheet(<Info a={a} b={b} />)
export function Help() {
  const t = useT()
  const nav = useNav()
  const write = (title: string) => nav.openSheet(<Ask title={t(title)} placeholder={t('Mesajın')} onSave={() => toast(t('Demo: mesaj gönderilmedi'))} />)
  return (
    <Page head={<Bar title={t('Yardım')} />}>
      <H className="!mt-0">{t('Sık sorulanlar')}</H><List rows={FAQ.map(([a, b]) => ({ label: t(a), onClick: () => openInfo(nav, a, b) }))} />
      <H>{t('Bize ulaş')}</H><List rows={[{ icon: 'mail', label: t('Bize yaz'), onClick: () => write('Bize yaz') }, { icon: 'warn', label: t('Sorun bildir'), onClick: () => write('Sorun bildir') }]} />
      <H>{t('Hakkında')}</H><List rows={['Kullanım koşulları', 'Gizlilik politikası'].map((l) => ({ label: t(l), onClick: () => openInfo(nav, l) }))} />
      <div className="h-8 shrink-0" />
    </Page>
  )
}
export function MyData() {
  const t = useT()
  const nav = useNav()
  const s = useApp()
  const ask = (title: string, text: string, yes: string, on: () => void, note?: string) => nav.openSheet(<Confirm title={t(title)} text={text} yes={t(yes)} note={note} onYes={on} />)
  const save = () => {
    const { closet, items, outfits, folders, banned, plan, answers, model, shots, name, city, lang } = s
    download(new Blob([JSON.stringify({ app: 'Outfox Closet AI (demo)', name, city, lang, answers, closet: closet.map((i) => items[i]), outfits, folders, banned, plan, model, shots }, null, 2)], { type: 'application/json' }), 'outfox-closet-ai.json')
    toast(t('Verilerin indirildi'))
  }
  return (
    <Page head={<Bar title={t('Verilerim ve gizlilik')} />} foot={<Main icon="save2" onClick={save}>{t('Verilerimi dışa aktar')}</Main>}>
      <H className="!mt-0 !text-white">{t('AI işleme')}</H><p className="text-[16px] leading-[22px]">{t('Fotoğrafların parça bulmak ve deneme görseli oluşturmak için işlenir. İstemezsen AI özelliklerini Profil’den kapat, dolabın olduğu gibi kalır.')}</p>
      <H>{t('Verilerim')}</H>
      <List rows={[
        { icon: 'studio', label: t('Modelimi ve fotoğrafımı sil'), onClick: () => ask('Model ve fotoğraf silinsin mi?', t('Bir sonraki denemede yeniden seçersin.'), 'Sil', () => { s.set({ who: null, photo: false, model: { g: 1, h: 178, size: 3, skin: 1, hair: 0 } }); toast(t('Silindi')) }) },
        { icon: 'photo', label: t('AI Studio görsellerini sil'), onClick: () => ask('AI Studio görselleri silinsin mi?', t('{n} görsel silinir. Geri alınamaz.', { n: s.shots.length }), 'Sil', () => { s.set({ shots: [] }); toast(t('Silindi')) }) },
        { icon: 'lock', label: t('Gizlilik politikası'), onClick: () => openInfo(nav, 'Gizlilik politikası') },
      ]} />
      <button type="button" onClick={() => ask('Her şey silinsin mi?', t('{a} parça, {b} kombin, planın, modelin ve görsellerin kalıcı olarak silinir. Geri alınamaz.', { a: s.closet.length, b: s.outfits.length }), 'Kalıcı olarak sil', () => scenario('first'), t('Pro aboneliğin varsa App Store ayarlarından ayrıca iptal etmelisin.'))} className={cx('flat pressable mt-4 flex h-14 shrink-0 items-center gap-[14px] rounded-[28px] px-4 text-[16px] font-semibold !text-red')}><Icon n="trash" />{t('Hesabımı ve verilerimi sil')}</button>
    </Page>
  )
}
