import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'
import mark from '../assets/brand/mark.webp'
import icon from '../assets/brand/icon.png'
import { Navigator, useNav, type NavApi, type ScreenMap } from '../shell/navigation'
import { AskAi, Brush, Enhance, ModelScreen, PhotoScreen, Result, ShareImage, Studio, TryOn, Wait, Which, Who } from './Studio'
import { Closet, ItemScreen, Review, Scan, Unworn } from './Closet'
import { Onboarding, Requiz } from './Onboarding'
import { Builder, OutfitScreen } from './Outfit'
import { Plan } from './Plan'
import { Backup, Help, MyData, Notify, OfferScreen, Profile, Style } from './Profile'
import { Today } from './Today'
import { longDate, TODAY, useT } from './i18n'
import { weather } from './data'
import { get, useApp } from './store'
import { cx, Icon } from './ui'

const TABS = [{ id: 'today', screen: 'today' }, { id: 'closet', screen: 'closet' }, { id: 'studio', screen: 'studio' }, { id: 'plan', screen: 'plan' }]
const NAMES: Record<string, [string, string]> = { today: ['sun', 'Bugün'], closet: ['hang', 'Dolap'], studio: ['studio', 'AI Studio'], plan: ['plan', 'Plan'] }
const SCREENS: ScreenMap = {
  today: Today, closet: Closet, studio: Studio, plan: Plan,
  item: ItemScreen, unworn: Unworn, scan: Scan, review: Review, outfit: OutfitScreen, builder: Builder,
  who: Who, model: ModelScreen, photo: PhotoScreen, tryon: TryOn, wait: Wait, result: Result, which: Which, enhance: Enhance, brush: Brush, shareimg: ShareImage, ask: AskAi,
  profile: Profile, style: Style, requiz: Requiz, notify: Notify, backup: Backup, help: Help, mydata: MyData, offer: OfferScreen,
}

export function App() {
  const on = useApp((s) => s.onboarded)
  const lang = useApp((s) => s.lang)
  const [splash, setSplash] = useState(!on)
  useEffect(() => { const x = setTimeout(() => setSplash(false), 1100); return () => clearTimeout(x) }, [])
  useEffect(() => { document.documentElement.lang = lang }, [lang])
  return (
    <>
      {on ? <Navigator tabs={TABS} initialTab="today" screens={SCREENS} tabBar={(nav, i) => <><TabBar nav={nav} hidden={i.depth > 0} /><Ready /><Lock /></>} /> : <Onboarding />}
      <AnimatePresence>{splash && <motion.div key="s" className="absolute inset-0 z-[950] grid place-items-center" style={{ background: 'var(--app-bg)' }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}><motion.img src={mark} alt="Outfox Closet AI" className="w-[118px]" initial={{ scale: 0.86, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.5 }} /></motion.div>}</AnimatePresence>
    </>
  )
}
function TabBar({ nav, hidden }: { nav: NavApi; hidden: boolean }) {
  const t = useT()
  const selecting = useApp((s) => s.selecting) && nav.tab === 'closet'
  const i = TABS.findIndex((x) => x.id === nav.tab)
  const off = hidden || selecting
  // Karartma yalnızca altından ızgara kayan sekmelerde
  const fade = useApp((s) => (nav.tab === 'closet' ? s.closet.length > 0 : nav.tab === 'studio' ? s.ai : nav.tab === 'plan'))
  return (
    <motion.div className="pointer-events-none absolute inset-x-0 bottom-0 z-[200] h-[190px]" initial={false} animate={{ y: off ? 200 : 0 }} transition={{ duration: 0.36, ease: [0.32, 0.72, 0, 1] }} inert={off}>
      {fade && <div className="fade-b absolute inset-0" />}
      <nav aria-label={t('Sekmeler')} className="glass pointer-events-auto absolute inset-x-5 flex h-[62px] rounded-[31px] p-1" style={{ bottom: 'var(--tab-bottom)' }}>
        <span aria-hidden className="blue absolute inset-y-1 rounded-[27px] transition-[left] duration-300 ease-[cubic-bezier(.32,.72,0,1)]" style={{ width: 'calc((100% - 8px) / 4)', left: `calc(4px + (100% - 8px) / 4 * ${i})` }} />
        {TABS.map((x) => <button key={x.id} type="button" aria-current={x.id === nav.tab ? 'page' : undefined} onClick={() => { if (get().selecting) get().set({ selecting: false }); nav.setTab(x.id) }} className={cx('relative flex flex-1 flex-col items-center justify-center gap-[3px] text-[11px] leading-[13px] font-semibold')}><Icon n={NAMES[x.id][0]} />{t(NAMES[x.id][1])}</button>)}
      </nav>
    </motion.div>
  )
}
const Note = ({ title, text, onClick, onClose, className }: { title: string; text: string; onClick: () => void; onClose?: () => void; className?: string }) => {
  const t = useT()
  return <motion.button type="button" onClick={onClick} drag={onClose ? 'y' : false} dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 1, bottom: 0.1 }} onDragEnd={(_, i) => i.offset.y < -20 && onClose?.()} className={cx('sheet flex items-center gap-3 rounded-[28px] p-3 pr-4 text-[15px] leading-5', className)}><img src={icon} alt="" className="size-11 shrink-0" /><span className="min-w-0 flex-1"><span className="flex justify-between font-semibold"><span>{title}</span><span className="text-[13px] font-medium text-soft">{t('şimdi')}</span></span><span className="block">{text}</span></span></motion.button>
}
/** Görsel arka planda hazır olunca üstten gelen bildirim */
function Ready() {
  const t = useT()
  const nav = useNav()
  const job = useApp((s) => s.job)
  const want = useApp((s) => s.notifyReady)
  const [show, setShow] = useState(false)
  const st = job && !job.seen && job.state !== 'run' ? job.state : null
  useEffect(() => {
    if (!st) return setShow(false)
    // Bekleme ekranı açıksa sonucu kendisi gösterir
    const a = setTimeout(() => { const j = get().job; if (j && !j.seen && !document.querySelector('[role=status] h1')) setShow(true) }, 350)
    const b = setTimeout(() => setShow(false), 7000)
    return () => { clearTimeout(a); clearTimeout(b) }
  }, [st, job?.id])
  const open = () => { if (!job) return; setShow(false); get().set({ job: { ...job, seen: true } }); if (job.state === 'done') nav.push('result', { id: job.shot.id }); else nav.push('tryon', { ids: job.shot.ids }) }
  return <AnimatePresence>{show && want && <motion.div className="absolute inset-x-3 z-[700]" style={{ top: 'calc(var(--safe-top) + 6px)' }} initial={{ y: -140 }} animate={{ y: 0 }} exit={{ y: -160 }} transition={{ duration: 0.4, ease: [0.32, 0.72, 0, 1] }}><Note className="w-full" title={t(st === 'fail' ? 'Görsel oluşturulamadı' : 'Görselin hazır')} text={t(st === 'fail' ? 'Hakkın harcanmadı. Tekrar denemek için dokun.' : 'Kombinini üstünde görmek için dokun.')} onClick={open} onClose={() => setShow(false)} /></motion.div>}</AnimatePresence>
}
/** Akşam bildirimi: kilit ekranı */
function Lock() {
  const t = useT()
  const nav = useNav()
  const s = useApp()
  const w = s.city ? weather(10, s.city) : null
  const go = () => { nav.home('plan'); s.set({ lock: false, planDay: 10 }) }
  return (
    <AnimatePresence>{s.lock && <motion.div className="absolute inset-0 z-[800] flex flex-col items-center px-3" style={{ background: 'var(--app-bg)', paddingTop: 'calc(var(--top) + 44px)', paddingBottom: 'calc(var(--foot) + 60px)' }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ y: '-100%' }} transition={{ duration: 0.4, ease: [0.32, 0.72, 0, 1] }}>
      <p className="text-[20px] font-semibold">{longDate(s.lang, TODAY)}</p><p className="text-[92px] leading-[104px] font-bold tracking-[-3px]">{s.lang === 'en' ? s.remindAt.replace('.', ':') : s.remindAt}</p>
      <motion.div className="mt-auto w-full" initial={{ y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5, duration: 0.45 }}><Note className="w-full" title={w ? t('Yarın {a}° ve {b}', { a: w[0], b: t(w[1]) }) : t('Yarını planla')} text={t('Kombinini şimdi seç, sabah hazır olsun.')} onClick={go} /></motion.div>
      <button type="button" onClick={() => s.set({ lock: false })} className="mt-8 h-11 text-[15px] font-medium text-soft">{t('Kilidi aç')}</button>
    </motion.div>}</AnimatePresence>
  )
}
