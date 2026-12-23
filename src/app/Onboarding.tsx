/** Karşılama, 5 soru, tarz sonucu ve teklif */
import { AnimatePresence, motion } from 'motion/react'
import { useState, type ReactNode } from 'react'
import { useNav } from '../shell/navigation'
import { toast } from '../shell/toast'
import { LOOK, modelSrc, tryOn } from './data'
import { now, useT } from './i18n'
import { GOALS, STYLES, DISLIKES } from './Profile'
import { get, loadSample, startPlan, useApp, type Answers } from './store'
import { Brand, CheckDot, Circ, Collage, cx, Ghosts, Icon, Img, Link, Main, P, Toggle } from './ui'

const LOOKS: string[][] = [LOOK.office, LOOK.cream, LOOK.rain, LOOK.dinner, LOOK.navy, LOOK.red]
const PAIRS = [['tisort_beyaz', 'pantolon_siyah'], ['ceket_kahverengi', 'kot_acik_mavi'], ['sweatshirt_krem', 'kot_koyu'], ['blazer_kahverengi', 'gomlek_acik_mavi'], ['kot_ceket', 'pantolon_haki_kargo'], ['uzun_kollu_haki', 'pantolon_kahverengi']]

export function Onboarding() {
  const [step, setStep] = useState(0)
  const done = () => get().set({ onboarded: true })
  const restore = () => { loadSample({ backup: true, gift: true }); done(); toast(now('Demo: örnek yedek yüklendi')) }
  return (
    <div className="absolute inset-0" style={{ background: 'var(--app-bg)' }}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div key={step} className="absolute inset-0" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} transition={{ duration: 0.28, ease: [0.32, 0.72, 0, 1] }}>
          {step === 0 && <Welcome onStart={() => setStep(1)} onRestore={restore} />}
          {step >= 1 && step <= 5 && <Quiz step={step} go={setStep} skip={() => setStep(7)} />}
          {step === 6 && <StyleResult onNext={() => setStep(7)} />}
          {step === 7 && <Offer onDone={done} />}
        </motion.div>
      </AnimatePresence>
    </div>
  )
}
/** Stilim sayfasından sorulara dönüş */
export function Requiz({ params }: { params: { step: number } }) {
  const nav = useNav()
  const [step, setStep] = useState(params.step)
  const one = params.step > 1
  if (step === 6) return <StyleResult onNext={nav.pop} />
  return <Quiz step={step} go={(n) => (n < params.step || one ? nav.pop() : setStep(n))} skip={nav.pop} one={one} />
}
const Frame = ({ children, foot }: { children: ReactNode; foot: ReactNode }) => <div className="absolute inset-0 flex flex-col"><div className="scroll-y flex min-h-0 flex-1 flex-col px-5" style={{ paddingTop: 'calc(var(--top) + 6px)' }}>{children}</div><div className="shrink-0 px-5 pt-3" style={{ paddingBottom: 'var(--foot)' }}>{foot}</div></div>

function Welcome({ onStart, onRestore }: { onStart: () => void; onRestore: () => void }) {
  const t = useT()
  return (
    <Frame foot={<><Main onClick={onStart}>{t('Başla')}</Main><Link className="mx-auto mt-3" onClick={onRestore}>{t('Yedeğim var, giriş yap')}</Link></>}>
      <Brand />
      <div className="relative mt-4 min-h-[250px] flex-1"><div className="absolute top-0 left-1/2 aspect-[250/360] h-full max-h-[420px] -translate-x-1/2">
        {[[-10, LOOK.red, '-18%'], [10, LOOK.office, '18%']].map(([r, ids, x]) => <div key={String(r)} aria-hidden className="silver absolute inset-y-[7%] inset-x-0 rounded-[36px] p-2 opacity-45" style={{ transform: `translateX(${x}) rotate(${r}deg)` }}><Collage ids={ids as string[]} className="h-full" shadow={false} /></div>)}
        <div className="silver absolute inset-0 overflow-hidden rounded-[40px] shadow-[0_18px_40px_rgba(0,0,0,.4)]"><img src={modelSrc('model_tisort_yesil')} alt={t('Yeşil tişörtlü model')} draggable={false} className="absolute top-[4%] left-[-2%] w-[104%] max-w-none" /></div>
      </div></div>
      <h1 className="mt-8 text-center text-[32px] leading-[38px] font-bold tracking-[-0.7px]">{t('Dolabından kombin yap, üstünde gör')}</h1><P className="mt-3 mb-4 text-center !text-[16px]">{t('5 kısa soruyla tarzını tanıyalım.')}</P>
    </Frame>
  )
}
const Opt = ({ on, icon, label, square, onClick, h = 72 }: { on: boolean; icon?: string; label: string; square?: boolean; onClick: () => void; h?: number }) => <button type="button" role={square ? 'checkbox' : 'radio'} aria-checked={on} onClick={onClick} className={cx('pressable flex w-full shrink-0 items-center gap-3 rounded-[28px] px-[18px] text-[17px] leading-[21px] font-semibold', on ? 'ring3 bg-white/[.16]' : 'flat')} style={{ height: h }}>{icon && <Icon n={icon} />}<span className="flex-1">{label}</span>{on ? <CheckDot /> : <span className={cx('size-7 border-[1.5px] border-[#8a8e98]', square ? 'rounded-[9px]' : 'rounded-full')} />}</button>
function Quiz({ step, go, skip, one }: { step: number; go: (n: number) => void; skip: () => void; one?: boolean }) {
  const t = useT()
  const a = useApp((s) => s.answers)
  const up = (p: Partial<Answers>) => useApp.setState({ answers: { ...get().answers, ...p } })
  const flip = <X,>(v: X[], x: X) => (v.includes(x) ? v.filter((y) => y !== x) : [...v, x])
  const head = [['Seni buraya ne getirdi?', 'Uygulamayı buna göre açalım.'], ['Neler önerelim?', 'Önerilerin ve modelin buna göre hazırlanır.'], ['Hangilerini giyerdin?', 'Birden fazla seçebilirsin.'], ['Senin tarzın nasıl?', 'Birden fazla seçebilirsin.'], ['Neleri sevmezsin?', 'Bunları önermeyiz. Birden fazla seçebilirsin.']][step - 1]
  const card = (i: number, on: boolean, click: () => void, body: ReactNode, label: string) => <button key={i} type="button" aria-label={label} aria-pressed={on} onClick={click} className={cx('silver pressable relative h-[clamp(118px,18.4vh,154px)] rounded-[28px] !text-ink', on && 'ring3')}>{body}{on && <span className="absolute top-3 right-3 z-10"><CheckDot /></span>}</button>
  return (
    <Frame foot={<><Main onClick={() => go(step + 1)}>{t(one ? 'Kaydet' : step === 5 ? 'Tarzımı gör' : 'Devam et')}</Main></>}>
      <div className="flex shrink-0 items-center gap-[14px]"><Circ n="back" label={t('Geri')} onClick={() => go(step - 1)} /><div role="progressbar" aria-label={t(`Soru ${step}, toplam 5`)} aria-valuenow={step} aria-valuemax={5} className="h-[5px] flex-1 overflow-hidden rounded bg-white/20"><motion.div className="h-full rounded bg-white" initial={false} animate={{ width: `${step * 20}%` }} /></div><Link className="-mr-3" onClick={skip}>{t(one ? 'Vazgeç' : 'Atla')}</Link></div>
      <h1 className="t-big mt-5">{t(head[0])}</h1><P className="mt-1 mb-5">{t(head[1])}</P>
      {step === 1 && <div className="flex flex-col gap-[10px] px-[3px]">{GOALS.map(([ic, l], i) => <Opt key={l} icon={ic} label={t(l)} on={a.goal === i} onClick={() => up({ goal: i })} />)}</div>}
      {step === 2 && <div className="flex flex-col gap-[10px] px-[3px]">{['Kadın giyim', 'Erkek giyim', 'Karışık'].map((l, i) => <Opt key={l} label={t(l)} on={a.wear === i} onClick={() => up({ wear: i })} />)}<button type="button" role="switch" aria-checked={a.hijab} onClick={() => up({ hijab: !a.hijab })} className="flat pressable mt-3 flex h-[60px] items-center gap-3 rounded-[28px] px-[18px] text-[17px] font-semibold"><Icon n="user" /><span className="flex-1">{t('Başörtüsü kullanıyorum')}</span><Toggle on={a.hijab} /></button><P className="!text-[14px]">{t('İsteğe bağlı')}</P></div>}
      {step === 3 && <div className="grid grid-cols-2 gap-3 px-[3px] py-1">{LOOKS.map((ids, i) => card(i, a.looks.includes(i), () => up({ looks: flip(a.looks, i) }), <Collage ids={ids} className="h-full p-1" shadow={false} />, t(`Kombin ${i + 1}`)))}</div>}
      {step === 4 && <div className="grid grid-cols-2 gap-3 px-[3px] py-1">{PAIRS.map((p, i) => card(i, a.styles.includes(STYLES[i]), () => up({ styles: flip(a.styles, STYLES[i]) }), <><span className="flex h-full items-center justify-center gap-2 pb-6"><Img id={p[0]} w={84} h={80} /><Img id={p[1]} w={56} h={92} /></span><span className="absolute bottom-3 left-4 text-[16px] font-semibold">{t(STYLES[i])}</span></>, t(STYLES[i])))}</div>}
      {step === 5 && <div className="flex flex-col gap-[10px] px-[3px]">{DISLIKES.map((l) => <Opt key={l} square h={66} label={t(l)} on={a.dislikes.includes(l)} onClick={() => up({ dislikes: flip(a.dislikes, l) })} />)}<Link className="mt-2" onClick={() => { up({ dislikes: [] }); go(6) }}>{t('Fark etmez, hepsi olur')}</Link></div>}
      {(step === 3 || step === 4) && !one && <P className="mt-auto pt-4 text-center !text-[14px]">{t('İstediğin zaman Profil, Stilim’den değiştirirsin.')}</P>}
    </Frame>
  )
}
function StyleResult({ onNext }: { onNext: () => void }) {
  const t = useT()
  const a = useApp((s) => s.answers)
  const ids = LOOKS[a.looks.includes(1) || !a.looks.length ? 1 : a.looks[0]]
  const main = a.styles[0]
  const tags = [...a.styles.slice(0, 2), a.dislikes.includes('Dar kesim') ? 'Bol kesim' : 'Rahat kesim']
  return (
    <Frame foot={<Main onClick={onNext}>{t('Devam et')}</Main>}>
      <p className="mt-2 text-center text-[16px] text-soft">{t('Tarzın')}</p><h1 className="text-center text-[32px] leading-[40px] font-bold tracking-[-0.7px]">{main ? t('{a} ve rahat', { a: t(main) }) : t('Sade ve rahat')}</h1>
      <div className="relative mx-3 mt-6 min-h-[260px] max-h-[400px] flex-1"><Ghosts a={-3} b={3} /><motion.div className="silver lift absolute inset-0 flex flex-col rounded-[40px] text-ink" initial={{ scale: 0.92, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ delay: 0.15, duration: 0.4 }}><Collage ids={ids} className="mt-2 min-h-0 flex-1" />{ids === LOOK.cream && <p className="px-5 pb-4 text-[15px] leading-5 font-medium">{t('Krem sweatshirt ve bol kot: sade, rahat, kolay.')}</p>}</motion.div></div>
      <div className="mt-8 flex justify-center gap-2">{tags.map((x) => <span key={x} className="flat rounded-full px-[14px] py-[7px] text-[14px] font-semibold">{t(x)}</span>)}</div>
      <P className="mx-auto mt-6 mb-4 max-w-[290px] text-center !text-[16px] !leading-[22px]">{t('Bu kombin örnek parçalardan. Sıradakiler senin dolabından.')}</P>
    </Frame>
  )
}

const PLANS = [
  { k: 'trial', a: '7 gün ücretsiz dene', b: 'Bugün ödeme yok', p: '₺999,99', q: 'sonra, yılda', cta: '7 günlük denemeyi başlat' },
  { k: 'yearly', a: 'Yıllık', b: 'Denemesiz, ₺100 daha az', p: '₺899,99', q: 'yılda', cta: 'Yıllık planı başlat', note: 'Bugün ₺899,99 ödenir. Her yıl yenilenir, istediğin zaman iptal edersin.' },
  { k: 'monthly', a: 'Aylık', b: 'Denemesiz', p: '₺149,99', q: 'ayda', cta: 'Aylık planı başlat', note: 'Bugün ₺149,99 ödenir. Her ay yenilenir, istediğin zaman iptal edersin.' },
] as const
export function Offer({ onDone, onBack }: { onDone: () => void; onBack?: () => void }) {
  const t = useT()
  const [i, setI] = useState(0)
  const [doc, setDoc] = useState<string | null>(null)
  const p = PLANS[i]
  const start = () => { startPlan(p.k); toast(t('Demo: Pro açıldı, ödeme alınmadı')); onDone() }
  const free = () => { if (onBack) return onBack(); startPlan('free'); onDone() }
  return (
    <div className="absolute inset-0 flex flex-col">
      <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-[212px] overflow-hidden" style={{ maskImage: 'linear-gradient(180deg,#000 62%,transparent)', WebkitMaskImage: 'linear-gradient(180deg,#000 62%,transparent)' }}>
        {[[-10, 'photo', -99], [10, 'model', 99]].map(([r, w, x]) => <div key={String(r)} className="silver absolute left-1/2 h-[190px] w-[140px] overflow-hidden rounded-[30px] opacity-60 blur-[3px]" style={{ top: 'calc(var(--top) + 66px)', transform: `translateX(calc(-50% + ${x}px)) rotate(${r}deg)` }}><img src={tryOn(['tisort_yesil'], w as 'model')} alt="" className="w-full" /></div>)}
        <div className="silver absolute left-1/2 h-[230px] w-[168px] -translate-x-1/2 overflow-hidden rounded-[30px] shadow-[0_14px_34px_rgba(0,0,0,.45)]" style={{ top: 'calc(var(--top) + 42px)' }}><img src={modelSrc('model_tisort_yesil')} alt="" className="mt-[10px] w-[176px] max-w-none -translate-x-1" /></div>
      </div>
      <div className="relative z-10 shrink-0" style={{ paddingTop: 'calc(var(--top) + 6px)' }}>{onBack && <Circ n="x" label={t('Kapat')} onClick={onBack} className="!absolute right-5 z-10" />}<Brand /></div>
      <div className="scroll-y relative flex min-h-0 flex-1 flex-col px-5" style={{ marginTop: 100 }}>
        <h1 className="t-big mt-3 text-center">{t('Her kombini üstünde gör')}</h1>
        <ul className="mt-2 ml-[14px] flex flex-col gap-[6px]">{['Ayda 5 yerine 100 AI görseli', 'Almadan önce üstünde dene', 'İstediğin zaman iptal et'].map((x) => <li key={x} className="flex items-center gap-[10px] text-[15px] leading-5 font-medium"><Icon n="check" s={18} />{t(x)}</li>)}</ul>
        <div role="radiogroup" aria-label={t('Plan seç')} className="mt-4 flex shrink-0 flex-col gap-[10px] px-[3px]">{PLANS.map((x, j) => <button key={x.k} type="button" role="radio" aria-checked={i === j} onClick={() => setI(j)} className={cx('pressable flex items-center gap-3 rounded-[26px] pr-[18px] pl-4', i === j ? 'ring3 bg-white/[.16]' : 'flat')} style={{ height: j ? 64 : 78 }}>{i === j ? <CheckDot s={26} /> : <span className="size-[26px] rounded-full border-[1.5px] border-[#8a8e98]" />}<span className="flex-1"><span className="block text-[17px] leading-[22px] font-semibold">{t(x.a)}</span><span className={cx('block leading-5', j ? 'text-[14px] text-soft' : 'text-[16px] font-semibold')}>{t(x.b)}</span></span><span className="text-right"><span className="block text-[18px] leading-[22px] font-bold">{x.p}</span><span className="block text-[13px] leading-4 text-soft">{t(x.q)}</span></span></button>)}</div>
        <div className="my-4 min-h-[56px]">{'note' in p ? <P className="px-4 text-center">{t(p.note)}</P> : <ol aria-label={t('Deneme takvimi')} className="relative flex justify-between text-center"><span className="absolute top-[7px] right-[56px] left-[56px] h-[2px] bg-white/25" />{[['Bugün', 'Pro açılır'], ['5. gün', 'Hatırlatırız'], ['Deneme bitince', '₺999,99 ödenir']].map(([a, b], j) => <li key={a} className="relative flex w-[112px] flex-col items-center"><span className="mb-1 size-4 rounded-full" style={{ background: j ? '#9aa3b5' : '#fff' }} /><span className="text-[13px] leading-[17px] font-semibold">{t(a)}</span><span className="text-[13px] leading-[17px] text-soft">{t(b)}</span></li>)}</ol>}</div>
      </div>
      <div className="relative z-10 shrink-0 px-5" style={{ paddingBottom: 'max(10px, calc(var(--safe-bottom) - 6px))' }}><Main h={60} onClick={start}>{t(p.cta)}</Main><Link className="mx-auto mt-1" onClick={free}>{t('Ücretsiz planla devam et')}</Link><div className="flex justify-center text-[13px] text-soft">{['Geri yükle', 'Koşullar', 'Gizlilik'].map((x) => <button key={x} type="button" onClick={() => (x === 'Geri yükle' ? toast(t('Demo: geri yüklenecek satın alma yok')) : setDoc(x))} className="pressable h-9 px-3">{t(x)}</button>)}</div></div>
      <AnimatePresence>{doc && <motion.div className="absolute inset-0 z-50 flex items-end bg-black/60 p-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDoc(null)}><motion.div className="sheet w-full rounded-[40px] p-5" initial={{ y: 200 }} animate={{ y: 0 }} exit={{ y: 300 }} transition={{ duration: 0.3 }}><h2 className="t-h2 mb-3">{t(doc)}</h2><p className="text-[16px] leading-[23px]">{t('Bu bir portfolyo demosudur. Hesap açılmaz, ödeme alınmaz, fotoğraf istenmez. Seçimlerin yalnızca bu tarayıcıda saklanır ve Verilerim’den silinir.')}</p><Main className="mt-5">{t('Tamam')}</Main></motion.div></motion.div>}</AnimatePresence>
    </div>
  )
}
