/**
 * MOBİL WEB APP ŞABLONU – iOS tarzı navigasyon (v2)
 * - Her sekmenin kendi sayfa yığını vardır; push / replace / pop, sol kenardan kaydırarak geri
 * - openSheet(): alttan açılan cam panel
 * - Tarayıcı ve Android geri tuşu tek bir "bekçi" geçmiş kaydıyla çalışır; panel kapatıp hemen sayfa açmak güvenlidir
 */
import { animate, AnimatePresence, motion, motionValue, type MotionValue } from 'motion/react'
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ComponentType, type PointerEvent as RPointerEvent, type ReactNode } from 'react'
import { useShell } from './context'
import { SheetView } from './Sheet'

export type Params = Record<string, unknown>
export type Route = { key: string; name: string; params: Params }
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type ScreenMap = Record<string, ComponentType<{ params: any }>>
export type TabDef = { id: string; screen: string }
type SheetContent = ReactNode | ((close: () => void) => ReactNode)

export interface NavApi {
  tab: string
  setTab: (tab: string) => void
  push: (name: string, params?: Params) => void
  /** Yeni sayfayı açar, altındaki sayfayı yığından çıkarır */
  replace: (name: string, params?: Params) => void
  pop: () => void
  /** Sekmeye geçer ve o sekmenin en başına döner */
  home: (tab: string) => void
  openSheet: (content: SheetContent, opts?: { scrim?: number; onClose?: () => void }) => void
  closeSheet: () => void
  /** Sekmenin ilk sayfasındaki geçici bir görünümü (arama, seçim) geri tuşuna bağlar */
  setBack: (fn: (() => void) | null) => void
}
/** `on` iken tarayıcı ve Android geri tuşu `fn` çalıştırır */
export function useBack(on: boolean, fn: () => void) {
  const { setBack } = useNav()
  const ref = useRef(fn)
  ref.current = fn
  useEffect(() => {
    if (!on) return
    setBack(() => ref.current())
    return () => setBack(null)
  }, [on, setBack])
}

const NavContext = createContext<NavApi | null>(null)
export const useNav = () => {
  const ctx = useContext(NavContext)
  if (!ctx) throw new Error('useNav must be used inside <Navigator>')
  return ctx
}
const TopContext = createContext(true)
/** Bu ekran şu an en üstte mi */
export const useIsTop = () => useContext(TopContext)

const EASE = [0.32, 0.72, 0, 1] as const
const DURATION = 0.42
const PARALLAX = 0.3
let seq = 0
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const dur = (d: number) => (reduced() ? 0 : d)

export function Navigator({ tabs, initialTab, screens, tabBar }: {
  tabs: TabDef[]
  initialTab: string
  screens: ScreenMap
  tabBar?: (nav: NavApi, info: { depth: number; route: string }) => ReactNode
}) {
  const { scale } = useShell()
  const [tab, setTabState] = useState(initialTab)
  const [stacks, setStacks] = useState<Record<string, Route[]>>(() => Object.fromEntries(tabs.map((t) => [t.id, [{ key: t.id, name: t.screen, params: {} }]])))
  const [sheet, setSheet] = useState<{ id: number; content: SheetContent; scrim: number; onClose?: () => void } | null>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const xs = useRef(new Map<string, MotionValue<number>>())
  /** Kapanış animasyonu süren sayfalar: yığında durur ama artık yok sayılır */
  const leaving = useRef(new Set<string>())
  const guarded = useRef(false)
  const back = useRef<{ tab: string; fn: () => void } | null>(null)
  // Anlık durum: aynı tıklamada art arda yapılan işlemler doğru sırayla çalışsın
  const live = useRef({ tab, stacks, sheet })

  const width = () => rootRef.current?.clientWidth ?? 393
  const getX = (key: string, initial = 0) => {
    let mv = xs.current.get(key)
    if (!mv) xs.current.set(key, (mv = motionValue(initial)))
    return mv
  }
  const commit = (s: Record<string, Route[]>) => {
    live.current.stacks = s
    setStacks(s)
  }
  const active = (t = live.current.tab) => live.current.stacks[t].filter((r) => !leaving.current.has(r.key))
  const guard = () => {
    if (!guarded.current) {
      history.pushState({ guard: 1 }, '')
      guarded.current = true
    }
  }
  const drop = (t: string, keys: string[]) => {
    commit({ ...live.current.stacks, [t]: live.current.stacks[t].filter((r) => !keys.includes(r.key)) })
    keys.forEach((k) => (xs.current.delete(k), leaving.current.delete(k)))
  }

  const open = useCallback((name: string, params: Params = {}, replace = false) => {
    guard()
    const t = live.current.tab
    const below = active(t).at(-1)!
    const W = width()
    const key = `${name}-${++seq}`
    const x = getX(key, W)
    const bx = getX(below.key)
    const rm = replace && active(t).length > 1
    commit({ ...live.current.stacks, [t]: [...live.current.stacks[t], { key, name, params }] })
    requestAnimationFrame(() => {
      if (!rm) animate(bx, -W * PARALLAX, { duration: dur(DURATION), ease: EASE })
      animate(x, 0, { duration: dur(DURATION), ease: EASE }).then(() => rm && drop(t, [below.key]))
    })
  }, [])
  const push = useCallback((n: string, p?: Params) => open(n, p), [open])
  const replace = useCallback((n: string, p?: Params) => open(n, p, true), [open])

  const pop = useCallback(() => {
    const t = live.current.tab
    const st = active(t)
    if (st.length < 2) return
    const top = st.at(-1)!
    const below = st.at(-2)!
    leaving.current.add(top.key)
    setStacks({ ...live.current.stacks })
    animate(getX(below.key), 0, { duration: dur(DURATION * 0.85), ease: EASE })
    animate(getX(top.key), width(), { duration: dur(DURATION * 0.85), ease: EASE }).then(() => drop(t, [top.key]))
  }, [])

  const reset = (t: string) => {
    const [first, ...rest] = live.current.stacks[t]
    getX(first.key).set(0)
    if (rest.length) drop(t, rest.map((r) => r.key))
  }
  const setTab = useCallback((next: string) => {
    if (next === live.current.tab) return reset(next)
    live.current.tab = next
    setTabState(next)
  }, [])
  const home = useCallback((next: string) => {
    live.current.sheet = null
    setSheet(null)
    if (next === live.current.tab) {
      // Aynı sekmede: üstteki sayfa kayarak kapansın, aradakiler sessizce kalksın
      const st = active(next)
      if (st.length > 2) drop(next, st.slice(1, -1).map((r) => r.key))
      if (st.length > 1) pop()
      return
    }
    reset(live.current.tab)
    reset(next)
    live.current.tab = next
    setTabState(next)
  }, [pop])

  const openSheet = useCallback((content: SheetContent, opts?: { scrim?: number; onClose?: () => void }) => {
    guard()
    live.current.sheet?.onClose?.()
    const s = { id: ++seq, content, scrim: opts?.scrim ?? 0.6, onClose: opts?.onClose }
    live.current.sheet = s
    setSheet(s)
  }, [])
  const closeSheet = useCallback(() => {
    live.current.sheet?.onClose?.()
    live.current.sheet = null
    setSheet(null)
  }, [])

  const setBack = useCallback((fn: (() => void) | null) => {
    back.current = fn && { tab: live.current.tab, fn }
    if (fn) guard()
  }, [])
  const special = () => (back.current?.tab === live.current.tab ? back.current : null)

  useEffect(() => {
    const onPop = () => {
      guarded.current = false
      if (live.current.sheet) closeSheet()
      else if (active().length > 1) pop()
      else if (special()) {
        special()!.fn()
        return
      } else return
      if (live.current.sheet || active().length > 1 || special()) guard()
    }
    window.addEventListener('popstate', onPop)
    return () => window.removeEventListener('popstate', onPop)
  }, [closeSheet, pop])

  const api = useMemo<NavApi>(() => ({ tab, setTab, push, replace, pop, home, openSheet, closeSheet, setBack }), [tab, setTab, push, replace, pop, home, openSheet, closeSheet, setBack])

  /** Sol kenardan sağa kaydırarak geri gitme */
  const onEdge = (e: RPointerEvent<HTMLDivElement>, topKey: string, belowKey: string) => {
    const el = e.currentTarget
    el.setPointerCapture(e.pointerId)
    const W = width()
    const x0 = e.clientX
    const top = getX(topKey)
    const below = getX(belowKey)
    let lx = x0
    let lt = performance.now()
    let v = 0
    const move = (ev: PointerEvent) => {
      const dx = Math.min(W, Math.max(0, (ev.clientX - x0) / scale))
      top.set(dx)
      below.set(-W * PARALLAX * (1 - dx / W))
      const now = performance.now()
      v = (ev.clientX - lx) / scale / Math.max(0.001, (now - lt) / 1000)
      lx = ev.clientX
      lt = now
    }
    const end = () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', end)
      el.removeEventListener('pointercancel', end)
      if (top.get() > W * 0.35 || (v > 500 && top.get() > 10)) pop()
      else {
        animate(top, 0, { duration: 0.3, ease: EASE })
        animate(below, -W * PARALLAX, { duration: 0.3, ease: EASE })
      }
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', end)
    el.addEventListener('pointercancel', end)
  }

  const now = stacks[tab].filter((r) => !leaving.current.has(r.key))
  return (
    <NavContext.Provider value={api}>
      <div ref={rootRef} className="absolute inset-0 overflow-hidden">
        {tabs.map((t) => (
          <div key={t.id} className="absolute inset-0" style={{ display: t.id === tab ? 'block' : 'none' }}>
            {stacks[t.id].map((r, i, arr) => {
              const Screen = screens[r.name]
              const isTop = t.id === tab && r.key === now.at(-1)?.key
              const hidden = i < arr.length - 2
              return (
                <motion.div key={r.key} inert={!isTop} className="absolute inset-0 overflow-hidden" style={{ x: getX(r.key), zIndex: i, background: 'var(--app-bg)', boxShadow: i > 0 ? '-10px 0 30px rgb(0 0 0 / 0.25)' : undefined, visibility: hidden ? 'hidden' : undefined }}>
                  <TopContext.Provider value={isTop}>
                    <Screen params={r.params} />
                  </TopContext.Provider>
                  {isTop && i > 0 && <div data-edge className="absolute inset-y-0 left-0 z-[100] w-4" style={{ touchAction: 'none' }} onPointerDown={(e) => onEdge(e, r.key, arr[i - 1].key)} />}
                </motion.div>
              )
            })}
          </div>
        ))}
        {tabBar?.(api, { depth: now.length - 1, route: now.at(-1)!.name })}
        <AnimatePresence>
          {sheet && (
            <SheetView key={sheet.id} onClose={closeSheet} scrim={sheet.scrim}>
              {typeof sheet.content === 'function' ? sheet.content(closeSheet) : sheet.content}
            </SheetView>
          )}
        </AnimatePresence>
      </div>
    </NavContext.Provider>
  )
}
