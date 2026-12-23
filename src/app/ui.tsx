/** Tasarım sistemi bileşenleri (DESIGN.md). Ölçüler 390 × 844 tasarımından. */
import { AnimatePresence, motion } from 'motion/react'
import { memo, useRef, type CSSProperties, type InputHTMLAttributes, type ReactNode } from 'react'
import mark from '../assets/brand/mark.webp'
import { useNav } from '../shell/navigation'
import { DIM, G, layout, src } from './data'
import { useT } from './i18n'

const I: Record<string, string> = {
  warn: '<path d="M12 4.5 20.5 19h-17ZM12 10v4M12 16.5h.01"/>', user: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 19.5c.8-3.5 3.5-5.5 7-5.5s6.2 2 7 5.5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
  down: '<path d="m7 10 5 5 5-5"/>', right: '<path d="m10 7 5 5-5 5"/>', left: '<path d="m14 7-5 5 5 5"/>', back: '<path d="m14 6-6 6 6 6"/>', x: '<path d="M6.5 6.5 17.5 17.5M17.5 6.5 6.5 17.5"/>',
  check: '<path d="m6 12.5 4 4 8-9"/>', save: '<path d="M7 4.5h10v15l-5-4-5 4Z"/>', share: '<path d="M12 15V4M8 7.5 12 4l4 3.5M7 11H6a1.5 1.5 0 0 0-1.5 1.5v6A1.5 1.5 0 0 0 6 20h12a1.5 1.5 0 0 0 1.5-1.5v-6A1.5 1.5 0 0 0 18 11h-1"/>',
  more: '<path d="M6 12h.01M12 12h.01M18 12h.01" stroke-width="3"/>', heart: '<path d="M12 19.5S4.5 15 4.5 9.7A4 4 0 0 1 12 7.8a4 4 0 0 1 7.5 1.9C19.5 15 12 19.5 12 19.5Z"/>',
  spark: '<path d="M11 4c.8 4.3 2.7 6.2 7 7-4.3.8-6.2 2.7-7 7-.8-4.3-2.7-6.2-7-7 4.3-.8 6.2-2.7 7-7ZM18.5 15.5c.3 1.7 1 2.4 2.5 2.7-1.5.3-2.2 1-2.5 2.7-.3-1.7-1-2.4-2.5-2.7 1.5-.3 2.2-1 2.5-2.7Z"/>',
  video: '<rect x="3.5" y="6.5" width="11.5" height="11" rx="3"/><path d="m15 11 5.5-3v8L15 13"/>', photo: '<rect x="4" y="5" width="16" height="14" rx="3"/><circle cx="9" cy="10" r="1.5"/><path d="m4.5 17 5-4 3 2.5 3-3 4 4"/>',
  cam: '<path d="M4 9.5A2 2 0 0 1 6 7.5h2l1.5-2h5l1.5 2h2a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z"/><circle cx="12" cy="13" r="3.2"/>',
  paste: '<rect x="5.5" y="5.5" width="13" height="15" rx="2.5"/><path d="M9 5.5V4.5A1 1 0 0 1 10 3.5h4a1 1 0 0 1 1 1v1ZM9 12h6M9 15.5h4"/>',
  wash: '<path d="M4.5 9.5h15l-1.5 9a1.8 1.8 0 0 1-1.8 1.5H7.8A1.8 1.8 0 0 1 6 18.5ZM8 9.5 10 4.5M16 9.5 14 4.5M10 13v3.5M14 13v3.5"/>',
  tag: '<path d="M4.5 5.5v6l8 8 7-7-8-8h-6a1 1 0 0 0-1 1Z"/><path d="M8.5 8.5h.01" stroke-width="2.6"/>', trash: '<path d="M5 7.5h14M9.5 7.5V5h5v2.5M7 7.5 8 19.5h8l1-12M10.5 11v5M13.5 11v5"/>',
  edit: '<path d="m5 19 1-4L15.5 5.5l3 3L9 18Z"/>', hang: '<path d="M9.8 6.6a2.2 2.2 0 1 1 3 2c-.5.2-.8.6-.8 1.2V11l8.2 5.3c1 .7.6 2.2-.7 2.2H4.5c-1.3 0-1.7-1.5-.7-2.2L12 11"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',
  studio: '<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><circle cx="12" cy="9.5" r="2"/><path d="M8.5 16.5c.3-2.2 1.7-3.5 3.5-3.5s3.2 1.3 3.5 3.5"/>',
  plan: '<rect x="4" y="5.5" width="16" height="14.5" rx="3"/><path d="M4 10h16M8.5 3.5v3.5M15.5 3.5v3.5"/>',
  undo: '<path d="M8 5 4 9l4 4M4.5 9H14a5 5 0 0 1 0 10h-4"/>', brush: '<path d="M19.5 4.5 11 13M9.5 12.5c-2.5-.5-4.5 1-4.5 3.5 0 1.5-.5 2.5-1.5 3 3.5 1 8 .5 8-3.5 0-1.5-.8-2.7-2-3Z"/>',
  light: '<path d="M9.5 18h5M10.5 21h3M9 15.5c0-1.5-3-2.7-3-6.5a6 6 0 0 1 12 0c0 3.8-3 5-3 6.5Z"/>', iron: '<path d="M4 8c2.5-2.5 5.5 2.5 8 0s5.5 2.5 8 0M4 15c2.5-2.5 5.5 2.5 8 0s5.5 2.5 8 0"/>',
  chat: '<path d="M5 5.5h14a1.5 1.5 0 0 1 1.5 1.5v9a1.5 1.5 0 0 1-1.5 1.5h-7L7.5 21v-3.5H5A1.5 1.5 0 0 1 3.5 16V7A1.5 1.5 0 0 1 5 5.5Z"/>', up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  globe: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c5 5 5 12 0 17M12 3.5c-5 5-5 12 0 17"/>', gift: '<rect x="4" y="9" width="16" height="11" rx="2.5"/><path d="M3.5 9h17M12 9v11M12 9c-1.5-3.5-5.5-4-5.5-1.5S9.5 9 12 9Zm0 0c1.5-3.5 5.5-4 5.5-1.5S14.5 9 12 9Z"/>',
  rain: '<path d="M7.5 15.5a4 4 0 0 1-.5-8 5.5 5.5 0 0 1 10.5 1 3.5 3.5 0 0 1 0 7ZM9 18.5l-1 2M13 18.5l-1 2M17 18.5l-1 2"/>', off: '<path d="M4 4l16 16M8.5 8.8A5 5 0 0 0 7 18.5h10.5M17.5 11a3.5 3.5 0 0 1 2 5.8M10.5 6.2A5.5 5.5 0 0 1 17.5 9"/>',
  bell: '<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 1.5h-15ZM10 20.5h4"/>', pin: '<path d="M12 21c4-4.5 6.5-7.5 6.5-11a6.5 6.5 0 0 0-13 0c0 3.5 2.5 6.5 6.5 11Z"/><circle cx="12" cy="10" r="2.3"/>',
  moon: '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10Z"/>', cloud: '<path d="M7.5 18.5a4 4 0 0 1-.5-8 5.5 5.5 0 0 1 10.5 1 3.5 3.5 0 0 1 0 7Z"/>', lock: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
  help: '<circle cx="12" cy="12" r="8.5"/><path d="M9.8 9.7a2.3 2.3 0 1 1 3.3 2.1c-.8.4-1.1.9-1.1 1.7M12 16.5h.01"/>', card: '<rect x="3.5" y="6" width="17" height="12.5" rx="3"/><path d="M3.5 10.5h17"/>', mail: '<rect x="3.5" y="6" width="17" height="12.5" rx="3"/><path d="m4.5 8 7.5 5.5L19.5 8"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', save2: '<path d="M12 4v11M8 11.5l4 4 4-4M5 19.5h14"/>', folder: '<path d="M4 8a2 2 0 0 1 2-2h3.5l2 2H18a2 2 0 0 1 2 2v6.500a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2Z"/>',
}
export const Icon = memo(({ n, s = 24, fill, w = 1.8 }: { n: string; s?: number; fill?: boolean; w?: number }) => (
  <svg aria-hidden width={s} height={s} viewBox="0 0 24 24" fill={fill ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" style={{ flex: 'none' }} dangerouslySetInnerHTML={{ __html: I[n] }} />
))
export const cx = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(' ')

/* ── Düğmeler ── */
export const Circ = ({ n, label, onClick, big, className }: { n: string; label: string; onClick?: () => void; big?: boolean; className?: string }) => (
  <button type="button" aria-label={label} onClick={onClick} className={cx('glass pressable grid shrink-0 place-items-center rounded-full', big ? 'size-16' : 'size-11', className)}><Icon n={n} s={big ? 28 : 24} /></button>
)
export const Main = ({ children, icon, onClick, disabled, h = 64, className }: { children: ReactNode; icon?: string; onClick?: () => void; disabled?: boolean; h?: number; className?: string }) => (
  <button type="button" disabled={disabled} onClick={onClick} style={{ height: h, minHeight: h }} className={cx('pressable flex w-full min-w-0 items-center justify-center gap-2 rounded-full px-3 text-[17px] font-semibold', disabled ? 'flat !text-[#9a9ea8]' : 'bg-white !text-ink', className)}>
    {icon && <Icon n={icon} s={22} />}<span className="truncate">{children}</span>
  </button>
)
export const Ghost = ({ children, icon, onClick, disabled, h = 64, className }: { children: ReactNode; icon?: string; onClick?: () => void; disabled?: boolean; h?: number; className?: string }) => (
  <button type="button" disabled={disabled} onClick={onClick} style={{ height: h, minHeight: h }} className={cx('pressable flex items-center justify-center gap-2 rounded-full px-4 text-[16px] font-semibold whitespace-nowrap', disabled ? 'flat !text-[#9a9ea8]' : 'glass', className)}>
    {icon && <Icon n={icon} s={22} />}{children}
  </button>
)
export const Link = ({ children, onClick, className }: { children: ReactNode; onClick?: () => void; className?: string }) => (
  <button type="button" onClick={onClick} className={cx('pressable flex h-11 shrink-0 items-center justify-center px-3 text-[16px] font-semibold whitespace-nowrap', className)}>{children}</button>
)
export const Danger = ({ children, onClick }: { children: ReactNode; onClick: () => void }) => <button type="button" onClick={onClick} className="srow pressable h-14 w-full rounded-full text-center text-[17px] font-semibold !text-red">{children}</button>
export const Chip = ({ children, on, onClick, className, sheet }: { children: ReactNode; on?: boolean; onClick?: () => void; className?: string; sheet?: boolean }) => (
  <button type="button" aria-pressed={!!on} onClick={onClick} className={cx('pressable flex h-11 shrink-0 items-center gap-1 rounded-full px-4 text-[15px] font-semibold whitespace-nowrap', on ? 'blue' : sheet ? 'bg-white/10' : 'flat', className)}>{children}</button>
)
export const Chips = ({ children, className }: { children: ReactNode; className?: string }) => <div className={cx('scroll-x nosnap -mx-5 flex shrink-0 gap-2 px-5 py-[3px]', className)}>{children}</div>
export function Seg({ items, i, onChange, className }: { items: string[]; i: number; onChange: (i: number) => void; className?: string }) {
  return (
    <div className={cx('glass relative flex h-11 shrink-0 rounded-full p-[3px]', className)}>
      <span aria-hidden className="absolute inset-y-[3px] rounded-full bg-white/[.22] transition-[left] duration-300 ease-[cubic-bezier(.32,.72,0,1)]" style={{ width: `calc((100% - 6px) / ${items.length})`, left: `calc(3px + (100% - 6px) / ${items.length} * ${i})` }} />
      {items.map((x, j) => <button key={x} type="button" aria-pressed={i === j} onClick={() => onChange(j)} className="relative flex-1 rounded-full !text-center text-[15px] font-semibold">{x}</button>)}
    </div>
  )
}
export const Toggle = ({ on }: { on: boolean }) => <span aria-hidden className={cx('flex h-8 w-[52px] shrink-0 rounded-full p-[3px] transition-colors duration-200', on ? 'bg-blue' : 'bg-[#5e626b]')}><span className="size-[26px] rounded-full bg-white transition-transform duration-200" style={{ transform: on ? 'translateX(20px)' : undefined }} /></span>
export const CheckDot = ({ s = 28 }: { s?: number }) => <span className="grid shrink-0 place-items-center rounded-full bg-blue text-white" style={{ width: s, height: s }}><Icon n="check" s={s - 8} w={2.4} /></span>
export const Pill = ({ children, className }: { children: ReactNode; className?: string }) => <span className={cx('rounded-[11px] bg-ink px-[9px] py-[3px] text-[12px] leading-4 font-semibold text-white', className)}>{children}</span>

/* ── Kıyafet ── */
export const Img = memo(({ id, w, h, dim, className }: { id: string; w: number; h: number; dim?: boolean; className?: string }) => {
  const t = useT()
  const [a, b] = DIM[id]
  const s = Math.min(w / a, h / b)
  return <img src={src(id)} alt={t(G[id].name)} draggable={false} className={className} style={{ width: Math.round(a * s), height: Math.round(b * s), filter: 'drop-shadow(0 6px 8px rgba(15,20,50,.24))', opacity: dim ? 0.45 : 1 }} />
})
export const Collage = memo(({ ids, className, shadow = true }: { ids: string[]; className?: string; shadow?: boolean }) => (
  <div className={cx('coll-wrap', className)}>
    <div className="coll">
      {layout(ids).map((p) => <img key={p.id} src={src(p.id)} alt="" draggable={false} className="absolute max-w-none" style={{ left: `${(p.x / 342) * 100}%`, top: `${(p.y / 358) * 100}%`, width: `${(p.w / 342) * 100}%`, zIndex: p.z, filter: shadow ? 'drop-shadow(0 8px 13px rgba(15,20,50,.28))' : undefined }} />)}
    </div>
  </div>
))
export function Tile({ id, dirty, sel, onClick, onHold, w = 110, h = 132 }: { id: string; dirty?: boolean; sel?: boolean; onClick?: () => void; onHold?: () => void; w?: number | string; h?: number }) {
  const t = useT()
  const hold = useRef<ReturnType<typeof setTimeout>>(undefined)
  const held = useRef(false)
  const start = useRef([0, 0])
  const stop = () => clearTimeout(hold.current)
  return (
    <button type="button" aria-label={t(G[id].name) + (dirty ? `, ${t('Kirlide')}` : '')} aria-pressed={sel} data-tile={id}
      onPointerDown={(e) => { held.current = false; start.current = [e.clientX, e.clientY]; if (onHold) hold.current = setTimeout(() => { held.current = true; onHold() }, 450) }}
      onPointerMove={(e) => Math.hypot(e.clientX - start.current[0], e.clientY - start.current[1]) > 8 && stop()}
      onPointerUp={stop} onPointerCancel={stop} onPointerLeave={stop} onContextMenu={(e) => e.preventDefault()}
      onClick={() => !held.current && onClick?.()}
      className="silver pressable relative grid shrink-0 place-items-center rounded-[22px]" style={{ width: w, height: h, boxShadow: sel ? '0 0 0 3px #1E62EB' : undefined }}>
      <Img id={id} w={90} h={h - 24} dim={dirty} />
      {dirty && <Pill className="absolute bottom-2 left-2">{t('Kirlide')}</Pill>}
      {sel !== undefined && <span className={cx('absolute top-2 right-2 grid size-6 place-items-center rounded-full text-white', sel ? 'bg-blue' : 'border-[1.5px] border-[#5e626b] bg-white/90')}>{sel && <Icon n="check" s={18} w={2.4} />}</span>}
    </button>
  )
}
export const Grid = ({ children }: { children: ReactNode }) => <div className="grid shrink-0 grid-cols-3 gap-[10px]">{children}</div>
export const SaveBtn = ({ on, onClick }: { on: boolean; onClick: () => void }) => {
  const t = useT()
  return <button type="button" aria-label={t('Kombini kaydet')} aria-pressed={on} onClick={(e) => { e.stopPropagation(); onClick() }} className="pressable absolute top-[14px] right-[14px] z-[9] grid size-11 place-items-center rounded-full bg-white/[.35]" style={{ color: on ? '#1E62EB' : '#17171A', boxShadow: 'inset 1px 1.5px .5px -.5px #fff, inset -1px -1.5px .5px -.5px #fff, 0 4px 12px rgba(20,30,50,.16)' }}><Icon n="save" fill={on} /></button>
}
/** Kombinin geçtiği her yerde aynı parça şeridi */
export function Strip({ ids, out = [], cur, onPick, onAdd, adding }: { ids: string[]; out?: string[]; cur?: string; onPick: (id: string) => void; onAdd: () => void; adding?: boolean }) {
  const t = useT()
  return (
    <div className="scroll-x nosnap -mx-5 flex shrink-0 gap-[10px] px-5 py-[5px]">
      {ids.map((id) => (
        <div key={id} className="shrink-0">
          <button type="button" aria-label={t(G[id].name) + ', ' + t('Değiştir')} onClick={() => onPick(id)} className={cx('silver pressable grid size-[62px] place-items-center rounded-[14px]', cur === id && 'ring3')}><Img id={id} w={48} h={50} /></button>
          {out.includes(id) && <p className="-mx-2 mt-[6px] text-center text-[12px] leading-4 font-semibold">{t('Dolapta yok')}</p>}
        </div>
      ))}
      <button type="button" aria-label={t('Parça ekle')} onClick={onAdd} className={cx('flat pressable grid size-[62px] shrink-0 place-items-center rounded-[14px]', adding && 'ring3')}><Icon n="plus" /></button>
    </div>
  )
}

/* ── Sayfa iskeleti ── */
export function Page({ head, children, foot, className, scroll = true }: { head?: ReactNode; children?: ReactNode; foot?: ReactNode; className?: string; scroll?: boolean }) {
  return (
    <div className="absolute inset-0 flex flex-col">
      {head}
      <div className={cx('min-h-0 flex-1 px-5', scroll ? 'scroll-y' : 'overflow-hidden', 'flex flex-col', className)}>{children}</div>
      {foot && <div className="relative z-10 shrink-0 px-5 pt-3" style={{ paddingBottom: 'var(--foot)' }}>{foot}</div>}
    </div>
  )
}
/** Geri düğmeli detay başlığı */
export function Bar({ title, right, onBack, x }: { title?: string; right?: ReactNode; onBack?: () => void; x?: boolean }) {
  const nav = useNav()
  const t = useT()
  return (
    <header className="z-20 flex shrink-0 items-center gap-3 px-5 pb-3" style={{ paddingTop: 'calc(var(--top) + 6px)' }}>
      <Circ n={x ? 'x' : 'back'} label={t(x ? 'Kapat' : 'Geri')} onClick={onBack ?? nav.pop} />
      <h1 className="min-w-0 flex-1 truncate text-[17px] leading-[22px] font-semibold">{title}</h1>
      <div className="flex shrink-0 gap-2">{right}</div>
    </header>
  )
}
/** Ana sekme başlığı: başlık, alt satır, profil ve logo */
export function Head({ title, sub, left }: { title: string; sub: ReactNode; left?: ReactNode }) {
  const nav = useNav()
  const t = useT()
  return (
    <header className="z-20 flex shrink-0 items-start px-5" style={{ paddingTop: 'var(--top)' }}>
      <div className="min-w-0 flex-1">
        <h1 className="t-title truncate" style={title.length > 13 ? { fontSize: 30 } : undefined}>{title}</h1>
        <div className="text-[15px] leading-5 text-soft">{sub}</div>
      </div>
      <div className="mt-[10px] flex shrink-0 items-center gap-2">{left}<Circ n="user" label={t('Profil')} onClick={() => nav.push('profile')} /><img src={mark} alt="Outfox Closet AI" className="ml-1 size-6" /></div>
    </header>
  )
}
export const Brand = () => <div className="flex h-6 shrink-0 items-center justify-center gap-2"><img src={mark} alt="" className="size-6" /><span className="text-[16px] font-semibold tracking-[-0.2px]">Outfox Closet AI</span></div>
export const Cap = ({ children }: { children: ReactNode }) => <p className="mt-2 text-center text-[14px] leading-5 font-medium text-soft">{children}</p>
export const H = ({ children, className }: { children: ReactNode; className?: string }) => <h2 className={cx('mt-6 mb-2 shrink-0 text-[15px] leading-5 font-semibold text-soft', className)}>{children}</h2>
export const P = ({ children, className }: { children: ReactNode; className?: string }) => <p className={cx('text-[15px] leading-5 text-soft', className)}>{children}</p>

/* ── Listeler ── */
export type RowT = { icon?: string; label: string; value?: string; on?: boolean; onClick?: () => void }
export const List = ({ rows }: { rows: RowT[] }) => (
  <div className="flat flex shrink-0 flex-col rounded-[28px] py-1">
    {rows.map((r) => (
      <button key={r.label} type="button" onClick={r.onClick} {...(r.on !== undefined ? { role: 'switch', 'aria-checked': r.on } : {})} className="pressable flex min-h-[52px] items-center gap-[14px] px-4 py-1 text-[16px] font-semibold">
        {r.icon && <Icon n={r.icon} />}<span className="flex-1">{r.label}</span>
        {r.value && <span className="max-w-[45%] truncate text-[15px] font-normal text-soft">{r.value}</span>}
        {r.on !== undefined ? <Toggle on={r.on} /> : <Icon n="right" s={20} />}
      </button>
    ))}
  </div>
)
export const Switch2 = ({ icon, a, b, on, onClick }: { icon: string; a: string; b: string; on?: boolean; onClick: () => void }) => (
  <button type="button" onClick={onClick} {...(on !== undefined ? { role: 'switch', 'aria-checked': on } : {})} className="pressable flex min-h-[58px] w-full items-center gap-[14px] px-4 py-2">
    <Icon n={icon} /><span className="flex flex-1 flex-col"><span className="text-[16px] leading-5 font-semibold">{a}</span><span className="text-[14px] leading-[18px] text-soft">{b}</span></span>{on !== undefined ? <Toggle on={on} /> : <Icon n="right" s={20} />}
  </button>
)
/* ── Panel içi ── */
export const SheetHead = ({ title, sub, right }: { title: string; sub?: ReactNode; right?: ReactNode }) => (
  <div className="mb-4 flex items-start justify-between gap-2"><div><h2 className="t-h2">{title}</h2>{sub && <p className="mt-1 text-[14px] leading-5 font-medium text-sheet">{sub}</p>}</div>{right && <div className="-mt-2 -mr-2">{right}</div>}</div>
)
export const SRow = ({ icon, a, b, onClick }: { icon: string; a: string; b?: string; onClick: () => void }) => (
  <button type="button" onClick={onClick} className="srow pressable flex min-h-[72px] w-full items-center gap-[14px] rounded-[24px] px-4 py-2"><Icon n={icon} /><span className="flex flex-1 flex-col gap-[2px]"><span className="text-[16px] leading-5 font-semibold">{a}</span>{b && <span className="text-[14px] leading-[18px] text-sheet">{b}</span>}</span><Icon n="right" s={20} /></button>
)
export const Radio = ({ icon, a, on, onClick }: { icon: string; a: string; on: boolean; onClick: () => void }) => (
  <button type="button" aria-pressed={on} onClick={onClick} className="srow pressable flex h-[60px] w-full items-center gap-[14px] rounded-[24px] px-4 text-[16px] font-semibold"><Icon n={icon} /><span className="flex-1">{a}</span>{on && <CheckDot />}</button>
)
export const Col = ({ children, className }: { children: ReactNode; className?: string }) => <div className={cx('flex flex-col gap-2', className)}>{children}</div>
export const Foot = ({ children }: { children: ReactNode }) => <p className="mt-4 text-[14px] leading-5 font-medium text-sheet">{children}</p>

/** Kart arkasındaki iki dönük kart */
export const Ghosts = ({ a = -5, b = 7 }: { a?: number; b?: number }) => (<>{[a, b].map((r) => <div key={r} aria-hidden className="silver absolute inset-0 rounded-[40px] opacity-40" style={{ transform: `rotate(${r}deg) scale(.96)` }} />)}</>)
export const Appear = ({ children, className, style }: { children: ReactNode; className?: string; style?: CSSProperties }) => <motion.div className={className} style={style} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: [0.32, 0.72, 0, 1] }}>{children}</motion.div>

/** Küçük açılır menü (gün tipi, parça ve kombin menüleri) */
export type MenuItem = { label: string; icon?: string; danger?: boolean; on?: boolean; onClick: () => void }
export function Pop({ open, onClose, items, right }: { open: boolean; onClose: () => void; items: MenuItem[]; right?: boolean }) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <div className="absolute -inset-[1200px] z-40" onClick={onClose} />
          <motion.div role="menu" className={cx('sheet absolute top-[52px] z-50 w-[222px] rounded-[26px] py-1', right ? 'right-0 origin-top-right' : 'left-0 origin-top-left')} initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.18 }}>
            {items.map((i) => (
              <button key={i.label} type="button" role="menuitem" onClick={() => { onClose(); i.onClick() }} className={cx('pressable flex min-h-[50px] w-full items-center gap-3 px-[18px] text-[16px] font-semibold', i.danger && 'border-t border-white/10 !text-red')}>
                <span className="flex-1">{i.label}</span>{i.on ? <CheckDot s={24} /> : i.icon && <Icon n={i.icon} s={22} />}
              </button>
            ))}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  )
}
export const Field = (p: InputHTMLAttributes<HTMLInputElement>) => <input {...p} className="srow h-14 w-full rounded-[24px] px-5 text-[17px] font-semibold text-white outline-none" />
