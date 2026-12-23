/** Bugün: hediye, planlı gün, kaydırmalı seçki, seçki sonrası, giyildi, akşam, boş dolap */
import { animate, motion, useMotionValue, useTransform } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { useNav } from '../shell/navigation'
import { useShell } from '../shell/context'
import { toast } from '../shell/toast'
import { keyOf, ready, TYPES, weather, type Cat, type Look } from './data'
import { longDate, dayName, TODAY, useT } from './i18n'
import { openAdd, openShare, startScan, startTry, Weather } from './sheets'
import { chooseForMe, get, loadSample, openDeck, savedOf, setType, swipe, toggleSaved, unwear, useApp, useWhy, wear } from './store'
import { Appear, Chip, Circ, Collage, cx, Ghost, Ghosts, Head, Icon, Img, Link, Main, P, Pill, Pop, SaveBtn } from './ui'

export function Today() {
  const t = useT()
  const s = useApp()
  const nav = useNav()
  const [menu, setMenu] = useState(false)
  const w = s.city ? weather(TODAY, s.city) : null
  const clean = s.closet.filter((i) => !s.items[i].dirty)
  const empty = !ready(clean)
  const planned = s.plan[TODAY]
  const state = empty && !s.worn ? 'empty' : s.worn ? (s.evening ? 'evening' : 'worn') : planned && !planned.worn && s.usePlanned ? 'planned' : s.phase
  return (
    <div className="absolute inset-0 flex flex-col">
      <Head title={w ? `${w[0]}°, ${t(w[1])}` : t('Merhaba')} sub={longDate(s.lang, TODAY)} />
      <div className="relative z-30 mt-[14px] flex shrink-0 items-center gap-2 px-5">
        {!empty && (
          <div className="relative">
            <button type="button" aria-haspopup="menu" onClick={() => setMenu(true)} className="glass pressable flex h-11 items-center gap-1 rounded-full pr-3 pl-4 text-[16px] font-semibold">{t(s.dayType)}<Icon n="down" s={20} /></button>
            <Pop open={menu} onClose={() => setMenu(false)} items={TYPES.map((x) => ({ label: t(x), on: x === s.dayType, onClick: () => setType(x) }))} />
          </div>
        )}
        {!s.city && <button type="button" onClick={() => nav.openSheet(<Weather />)} className="glass pressable flex h-11 items-center gap-2 rounded-full pr-4 pl-3 text-[16px] font-semibold"><Icon n="pin" s={22} />{t('Hava ekle')}</button>}
        {state === 'deck' && <span className="ml-auto text-[15px] font-semibold text-soft">{s.index + 1} / {s.deck.length}</span>}
      </div>
      <div className="relative z-10 flex min-h-0 flex-1 flex-col px-5 pt-[11px]" style={{ paddingBottom: 'calc(var(--tab-h) + 14px)' }}>
        {state === 'empty' && <Empty />}
        {state === 'gift' && <Gift />}
        {state === 'planned' && <Planned />}
        {state === 'deck' && <Deck />}
        {state === 'after' && (s.liked.length ? <After /> : <None />)}
        {state === 'worn' && <Worn />}
        {state === 'evening' && <Evening />}
      </div>
    </div>
  )
}

const Card = ({ children, className, onClick }: { children: ReactNode; className?: string; onClick?: () => void }) => <div onClick={onClick} className={cx('silver lift relative mx-1 flex min-h-0 flex-1 flex-col rounded-[40px] text-ink', className)}>{children}</div>
const Why = ({ children }: { children: ReactNode }) => <p className="shrink-0 px-5 pb-5 text-[15px] leading-5 font-medium">{children}</p>
function useOpen() {
  const nav = useNav()
  return (l: Look) => nav.push('outfit', { ids: l.ids, name: l.name, why: l.why })
}
const Acts = ({ l }: { l: Look }) => {
  const t = useT()
  const nav = useNav()
  return <div className="mt-[18px] flex shrink-0 gap-[10px]"><Ghost className="w-[130px] shrink-0" onClick={() => { wear(l); toast(t('Bugün giydin olarak işaretlendi')) }}>{t('Bunu giy')}</Ghost><Main icon="spark" onClick={() => startTry(nav, l.ids)}>{t('Üstümde gör')}</Main></div>
}

function Empty() {
  const t = useT()
  const nav = useNav()
  const s = useApp()
  const need = (['Üst', 'Alt', 'Ayakkabı'] as Cat[]).filter((k) => !s.closet.some((i) => s.items[i].cat === k && !s.items[i].dirty))
  return (
    <>
      <div className="relative mx-1 mt-1 min-h-[300px] shrink-0">
        <Ghosts a={-3} b={3} />
        <div className="silver lift relative flex flex-col items-center rounded-[40px] px-5 py-6 text-center text-ink">
          <div className="flex w-full justify-between">{[0, 1, 2, 3, 4].map((i) => <button key={i} type="button" aria-label={t('Parça ekle')} onClick={() => openAdd(nav)} className="pressable grid h-[66px] w-[54px] place-items-center rounded-[18px]" style={{ border: s.closet[i] ? undefined : '1.5px dashed #5e626b', background: s.closet[i] ? 'rgba(255,255,255,.6)' : undefined }}>{s.closet[i] ? <Img id={s.closet[i]} w={44} h={52} /> : <Icon n="plus" s={20} />}</button>)}</div>
          <h2 className="mt-7 text-[30px] leading-9 font-bold tracking-[-0.5px]">{t(s.closet.length ? 'Az kaldı' : '5 parçayla başla')}</h2>
          <p className="mt-2 max-w-[280px] text-[16px] leading-[22px]">{s.closet.length ? t('İlk seçkin için şunu ekle: {x}', { x: need.map((k) => t(k)).join(', ') }) : t('Bir üst, bir alt ve bir ayakkabı olunca ilk seçkin hazır.')}</p>
          <Main icon="video" h={60} className="mt-7 shadow-[0_8px_22px_rgba(20,30,50,.18)]" onClick={() => startScan(nav)}>{t('Dolabımı tara')}</Main>
          <p className="mt-4 text-[14px] font-semibold">{t('{n}/5 parça', { n: Math.min(5, s.closet.length) })}</p>
        </div>
      </div>
      <Link className="mx-auto mt-7" onClick={() => { loadSample({ gift: true }); toast(t('Örnek dolap yüklendi: 25 parça')) }}>{t('Örnek dolapla dene')}</Link>
    </>
  )
}

function Gift() {
  const t = useT()
  const s = useApp()
  const w = s.city ? weather(TODAY, s.city) : null
  const n = s.ai ? 5 : Math.min(5, s.outfits.length)
  return (
    <>
      <div className="relative mx-1 min-h-0 flex-1">
        <Ghosts a={-3} b={4} />
        <button type="button" aria-label={t('Seçkiyi aç')} onClick={() => openDeck()} className="silver lift wiggle absolute inset-0 flex flex-col overflow-hidden rounded-[40px] text-center !text-ink">
          <Collage ids={['mont_lacivert_kapitone', 'sweatshirt_krem', 'kot_acik_mavi', 'bot_siyah'].filter((i) => s.closet.includes(i)).length === 4 ? ['mont_lacivert_kapitone', 'sweatshirt_krem', 'kot_acik_mavi', 'bot_siyah'] : s.closet.slice(0, 1)} className="min-h-0 flex-1 opacity-70 blur-[16px]" />
          <span className="absolute top-[31%] left-1/2 grid size-20 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white shadow-[0_10px_26px_rgba(20,30,50,.2)]"><Icon n="gift" s={36} /></span>
          <span className="absolute inset-x-0 bottom-0 px-5 pb-10"><span className="block text-[28px] leading-[34px] font-bold tracking-[-0.5px]">{t('Bugünün seçkisi hazır')}</span><span className="mx-auto mt-2 block max-w-[270px] text-[16px] leading-[22px]">{w?.[1] === 'yağmurlu' && n === 5 ? t('Yağmurlu bir gün için dolabından 5 kombin.') : t('Bugün için dolabından {n} kombin.', { n: n || 5 })}</span></span>
        </button>
      </div>
      <Main icon="gift" className="mt-[18px] shrink-0" onClick={() => openDeck()}>{t('Seçkiyi aç')}</Main>
      <Link className="mx-auto mt-3 -mb-1" onClick={chooseForMe}>{t('Benim için seç')}</Link>
    </>
  )
}
function Planned() {
  const t = useT()
  const open = useOpen()
  const p = useApp((s) => s.plan[TODAY])
  const l = { ids: p.ids, name: p.name, why: p.name === 'Yağmurlu gün' ? 'Yağmurlu gün. Pazartesi akşamı planladın.' : 'Bu kombini Plan’dan seçtin.' }
  return (
    <>
      <Card onClick={() => open(l)}><Pill className="absolute top-[18px] left-[18px] z-10">{t('Planladığın kombin')}</Pill><Collage ids={l.ids} className="mt-6 min-h-0 flex-1" /><Why>{t(l.why)}</Why></Card>
      <Acts l={l} />
      <Link className="mx-auto mt-3 -mb-1" onClick={() => openDeck()}>{t('Seçkiyi yine de aç')}</Link>
    </>
  )
}

function Deck() {
  const t = useT()
  const nav = useNav()
  const s = useApp()
  const fly = useRef<((like: boolean) => void) | null>(null)
  const cur = s.deck[s.index]
  const next = s.deck[s.index + 1]
  if (!cur) return null
  return (
    <>
      <div className="relative mx-1 min-h-0 flex-1">
        <Ghosts a={-3} b={3} />
        {next && <Face key={'n' + (s.index + 1)} l={next} />}
        <Swipe key={s.index} l={cur} fly={fly} />
      </div>
      <div className="mt-3 flex shrink-0 justify-between text-[14px] leading-5 font-medium"><span className="flex items-center text-soft"><Icon n="left" s={18} />{t('Sola kaydır, geç')}</span><span className="flex items-center">{t('Sağa kaydır, beğen')}<Icon n="right" s={18} /></span></div>
      <div className="mt-3 flex shrink-0 items-center gap-3 px-1"><Circ big n="x" label={t('Geç')} onClick={() => fly.current?.(false)} /><Main icon="spark" onClick={() => startTry(nav, cur.ids)}>{t('Üstümde gör')}</Main><Circ big n="heart" label={t('Beğen')} onClick={() => fly.current?.(true)} /></div>
    </>
  )
}
function Face({ l }: { l: Look }) {
  const t = useT()
  const why = useWhy()
  const saved = useApp((s) => !!s.outfits.find((o) => keyOf(o.ids) === keyOf(l.ids)))
  return <div className="silver lift absolute inset-0 flex flex-col rounded-[40px] text-ink"><SaveBtn on={saved} onClick={() => { toggleSaved(l.ids, l.name); toast(t(saved ? 'Kayıtlardan çıkarıldı' : 'Kombinlerine kaydedildi')) }} /><Collage ids={l.ids} className="mt-3 min-h-0 flex-1" /><Why>{t(why(l.why))}</Why></div>
}
function Swipe({ l, fly }: { l: Look; fly: RefObject<((like: boolean) => void) | null> }) {
  const t = useT()
  const open = useOpen()
  const { scale } = useShell()
  const x = useMotionValue(0)
  const rotate = useTransform(x, [-340, 340], [-16, 16])
  const like = useTransform(x, [30, 110], [0, 1])
  const pass = useTransform(x, [-110, -30], [1, 0])
  const busy = useRef(false)
  const moved = useRef(false)
  const go = (v: boolean) => {
    if (busy.current) return
    busy.current = true
    animate(x, v ? 520 : -520, { duration: 0.32, ease: 'easeOut' }).then(() => swipe(v))
  }
  useEffect(() => { fly.current = go })
  // Sürükleme elle izlenir: çerçeve küçültülmüş olsa da parmakla birebir gider
  const down = (e: React.PointerEvent<HTMLDivElement>) => {
    if (busy.current || (e.target as Element).closest('button')) return
    const el = e.currentTarget
    const x0 = e.clientX
    let lx = x0, lt = e.timeStamp, v = 0
    moved.current = false
    const mv = (m: PointerEvent) => {
      const d = (m.clientX - x0) / scale
      if (!moved.current && Math.abs(d) < 6) return
      if (!moved.current) { moved.current = true; el.setPointerCapture(m.pointerId) }
      x.set(d)
      v = (m.clientX - lx) / Math.max(1, m.timeStamp - lt)
      lx = m.clientX
      lt = m.timeStamp
    }
    const up = (m: PointerEvent) => {
      el.removeEventListener('pointermove', mv)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
      const d = x.get()
      if (m.type === 'pointerup' && (Math.abs(d) > 105 || (Math.abs(v) > 0.5 && Math.abs(d) > 25))) go(d > 0)
      else animate(x, 0, { type: 'spring', stiffness: 420, damping: 32 })
    }
    el.addEventListener('pointermove', mv)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
  }
  return (
    <motion.div data-card className="absolute inset-0" style={{ x, rotate, touchAction: 'pan-y' }} onPointerDown={down} onClick={(e) => !moved.current && !busy.current && !(e.target as Element).closest('button') && open(l)}>
      <Face l={l} />
      <motion.span className="absolute top-7 left-6 z-20 flex h-12 -rotate-6 items-center gap-2 rounded-full bg-ink px-5 text-[18px] font-bold text-white" style={{ opacity: like }}><Icon n="heart" />{t('Beğen')}</motion.span>
      <motion.span className="absolute top-7 right-6 z-20 flex h-12 rotate-6 items-center gap-2 rounded-full bg-ink px-5 text-[18px] font-bold text-white" style={{ opacity: pass }}><Icon n="x" />{t('Geç')}</motion.span>
    </motion.div>
  )
}

function After() {
  const t = useT()
  const why = useWhy()
  const s = useApp()
  const open = useOpen()
  const l = s.liked[Math.min(s.sel, s.liked.length - 1)]
  const saved = !!savedOf(l.ids, s)
  return (
    <>
      <p className="text-[15px] leading-5 font-semibold text-soft">{t(s.liked.length === 1 && s.deck.length === 0 ? 'Senin için seçtim' : 'Beğendiklerin')}</p>
      <div className="scroll-x nosnap -mx-5 flex shrink-0 gap-[10px] px-5 py-2">
        {s.liked.map((x, i) => <button key={keyOf(x.ids)} type="button" aria-label={t(x.name)} aria-pressed={l === x} onClick={() => s.set({ sel: i })} className={cx('silver pressable h-[92px] w-[80px] shrink-0 rounded-[20px] p-[2px]', l === x && 'ring3')}><Collage ids={x.ids} className="h-full" shadow={false} /></button>)}
        <button type="button" onClick={() => openDeck(true)} className="flat pressable flex h-[92px] w-[80px] shrink-0 flex-col items-center justify-center gap-1 rounded-[20px] !text-center text-[13px] leading-4 font-semibold"><Icon n="plus" s={22} />{t('5 öneri daha')}</button>
      </div>
      <Card className="mt-1" onClick={() => open(l)}><SaveBtn on={saved} onClick={() => { toggleSaved(l.ids, l.name); toast(t(saved ? 'Kayıtlardan çıkarıldı' : 'Kombinlerine kaydedildi')) }} /><Appear key={keyOf(l.ids)} className="flex min-h-0 flex-1 flex-col"><Collage ids={l.ids} className="mt-2 min-h-0 flex-1" /></Appear><Why>{t(why(l.why))}</Why></Card>
      <Acts l={l} />
    </>
  )
}
function None() {
  const t = useT()
  const s = useApp()
  return (
    <div className="scroll-y my-auto flex flex-col items-center py-4 text-center">
      <span className="flat grid size-20 place-items-center rounded-full"><Icon n="spark" s={36} /></span>
      <h2 className="t-big mt-6">{t('Bugün hiçbiri olmadı mı?')}</h2>
      <P className="mt-2 max-w-[310px] !text-[16px] !leading-[22px]">{t('Günün tipini değiştir ya da 5 yeni öneri iste. Geçtiklerin silinmedi.')}</P>
      <div className="mt-7 flex gap-2">{TYPES.map((x) => <Chip key={x} on={x === s.dayType} onClick={() => setType(x)}>{t(x)}</Chip>)}</div>
      <Main icon="spark" className="mt-8" onClick={() => openDeck(true)}>{t('5 öneri daha')}</Main>
    </div>
  )
}
function Worn() {
  const t = useT()
  const nav = useNav()
  const open = useOpen()
  const l = useApp((s) => s.worn)!
  return (
    <>
      <Card onClick={() => open(l)}><Pill className="absolute top-[18px] left-[18px] z-10">{t('Bugün giydin')}</Pill><Collage ids={l.ids} className="mt-6 min-h-0 flex-1" /><Why>{l.name === 'Yağmurlu gün' ? t('Yağmurlu gün. Plan’a da işlendi.') : t('{x}. Plan’a da işlendi.', { x: t(l.name) })}</Why></Card>
      <div className="mt-[18px] mb-[56px] flex shrink-0 gap-3"><Ghost icon="undo" h={60} className="flex-1" onClick={() => { unwear(); toast(t('Geri alındı')) }}>{t('Değiştir')}</Ghost><Ghost icon="share" h={60} className="flex-1" onClick={() => openShare(nav, { ids: l.ids })}>{t('Paylaş')}</Ghost></div>
    </>
  )
}
function Evening() {
  const t = useT()
  const nav = useNav()
  const open = useOpen()
  const s = useApp()
  const l = s.worn!
  const w = s.city ? weather(10, s.city) : null
  const done = s.plan[10]
  return (
    <>
      <Card onClick={() => open(l)}><Pill className="absolute top-[18px] left-[18px] z-10">{t('Bugün giydin')}</Pill><Collage ids={l.ids} className="my-4 min-h-0 flex-1" /></Card>
      <section className="flat mt-5 shrink-0 rounded-[32px] p-4 pt-5">
        <div className="flex items-center gap-3 px-1"><Icon n={w?.[1] === 'yağmurlu' ? 'rain' : 'cloud'} s={26} /><div><h2 className="text-[18px] leading-6 font-semibold">{t(done ? 'Yarın hazır' : 'Yarını planla')}</h2><P className="!text-[14px]">{dayName(s.lang, 10)}{w ? `, ${t('{a}° ve {b}', { a: w[0], b: t(w[1]) })}` : ''}</P></div></div>
        <p className="my-5 px-1 text-[15px] font-medium">{done ? t(done.name) : t('Akşamdan seç, sabah hazır olsun.')}</p>
        <Main icon="plan" h={60} onClick={() => (nav.setTab('plan'), get().set({ planDay: 10 }))}>{t(done ? 'Plan’da aç' : 'Yarına kombin seç')}</Main>
      </section>
    </>
  )
}
