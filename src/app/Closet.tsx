/** Dolap: parçalar, kombinler, arama, çoklu seçim, parça detayı, giyilmeyenler, tarama ve kontrol */
import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { useBack, useNav } from '../shell/navigation'
import { toast } from '../shell/toast'
import { CATS, COLORS, complete, G, SAMPLE, SEASONS, src } from './data'
import { longDate, TODAY, tr, useT } from './i18n'
import { Ask, Confirm, Dot, openAdd, openShare, Photos, scanSet, startScan, Tags } from './sheets'
import { addItems, get, loadSample, patchItem, pool, removeItems, setDirty, useApp } from './store'
import { Bar, Chip, Chips, Circ, Collage, cx, Foot, Ghost, Grid, Head, Icon, Img, Link, Main, P, Page, Pill, Pop, Seg, SheetHead, Switch2, Tile } from './ui'

const unworn = () => get().closet.filter((i) => get().items[i].ago > 30).sort((a, b) => get().items[b].ago - get().items[a].ago)

export function Closet() {
  const t = useT()
  const nav = useNav()
  const s = useApp()
  const [seg, setSeg] = useState(0)
  const [cat, setCat] = useState<string | null>(null)
  const [folder, setFolder] = useState<string | null>(null)
  const [sel, setSel] = useState<string[] | null>(null)
  const [search, setSearch] = useState(false)
  const select = (v: string[] | null) => { setSel(v); s.set({ selecting: !!v }) }
  useEffect(() => () => get().set({ selecting: false }), [])
  // Seçimdeyken sekme değişir ya da parça silinirse seçim kapanır
  useEffect(() => { if (!s.selecting) setSel(null) }, [s.selecting])
  useBack(!!sel, () => select(null))
  if (search) return <Search onClose={() => setSearch(false)} />
  const pad = { paddingBottom: 'calc(var(--tab-h) + 20px)' }

  if (!s.closet.length) return (
    <div className="absolute inset-0 flex flex-col">
      <Head title={t('Dolap')} sub={t('Henüz parça yok')} />
      <div className="scroll-y flex min-h-0 flex-1 flex-col items-center justify-center px-5 text-center" style={pad}>
        <div className="relative my-6 h-[196px] w-[160px] shrink-0">{[-9, 9].map((r) => <div key={r} className="silver absolute inset-0 rounded-[32px] opacity-40" style={{ transform: `translateX(${r * 3}px) rotate(${r}deg)` }} />)}<div className="silver lift absolute inset-0 grid place-items-center rounded-[32px] text-ink"><Icon n="hang" s={64} w={1.4} /></div></div>
        <h2 className="t-big mt-4">{t('5 parçayla başla')}</h2>
        <P className="mt-2 max-w-[300px] !text-[16px] !leading-[22px]">{t('Bir üst, bir alt ve bir ayakkabı olunca ilk kombinin hazır.')}</P>
        <Main icon="plus" className="mt-7 !w-[250px] shrink-0" onClick={() => openAdd(nav)}>{t('Parça ekle')}</Main>
        <Link className="mt-3" onClick={() => { loadSample({ gift: true }); toast(t('Örnek dolap yüklendi: 25 parça')) }}>{t('Örnek dolapla dene')}</Link>
      </div>
    </div>
  )

  const list = s.closet.filter((i) => !cat || s.items[i].cat === cat)
  const old = unworn()
  const chips = <Chips>{[null, ...['Üst', 'Alt', 'Dış giyim', 'Ayakkabı']].map((c) => <Chip key={c ?? 'all'} on={cat === c} onClick={() => setCat(c)}>{t(c ?? 'Hepsi')}</Chip>)}</Chips>
  const outfits = s.outfits.filter((o) => !folder || o.folder === folder)
  return (
    <div className="absolute inset-0 flex flex-col">
      {sel ? (
        <header className="flex shrink-0 items-start px-5" style={{ paddingTop: 'var(--top)' }}><div className="flex-1"><h1 className="t-title">{t('{n} seçildi', { n: sel.length })}</h1><P>{t('{n} parça içinden', { n: s.closet.length })}</P></div><Ghost h={44} className="mt-[10px]" onClick={() => select(null)}>{t('Vazgeç')}</Ghost></header>
      ) : (
        <Head title={t('Dolap')} sub={seg ? t('{n} kombin', { n: s.outfits.length }) : t('{n} parça', { n: s.closet.length })} left={!seg && <Circ n="plus" label={t('Parça ekle')} onClick={() => openAdd(nav)} />} />
      )}
      {!sel && <div className="mt-[14px] flex shrink-0 gap-2 px-5"><Seg className="flex-1" items={[t('Parçalar'), t('Kombinler')]} i={seg} onChange={setSeg} /><Circ n="search" label={t('Dolapta ara')} onClick={() => setSearch(true)} /></div>}
      <div className="shrink-0 overflow-hidden px-5 pt-[9px] pb-2">
        {seg === 0 ? chips : <Chips><Chip on={!folder} onClick={() => setFolder(null)}>{t('Hepsi')}</Chip>{s.folders.map((f) => <Chip key={f} on={folder === f} onClick={() => setFolder(f)}>{t(f)}</Chip>)}<Chip onClick={() => nav.openSheet(<Ask title={t('Yeni klasör')} placeholder={t('Klasör adı')} onSave={(v) => { if (!s.folders.includes(v)) s.set({ folders: [...s.folders, v] }); setFolder(v) }} />)}><Icon n="plus" s={18} />{t('Klasör')}</Chip></Chips>}
      </div>
      <div key={seg} className="scroll-y min-h-0 flex-1 px-5 pt-1" style={pad}>
        {seg === 0 ? (
          <>
            {!sel && <div className="mb-1 flex items-center justify-between">{old.length && !cat ? <button type="button" onClick={() => nav.push('unworn')} className="pressable flex h-11 flex-1 items-center gap-2 text-[15px] font-medium"><span className="text-warn"><Icon n="warn" s={20} /></span><span className="flex-1">{t('{n} parçayı 30 gündür giymedin', { n: old.length })}</span></button> : <span className="flex-1 text-[15px] text-soft">{t('{n} parça', { n: list.length })}</span>}<Link className="-mr-3" onClick={() => select([])}>{t('Seç')}</Link></div>}
            <Grid>{list.map((id) => <Tile key={id} id={id} w="100%" dirty={s.items[id].dirty} sel={sel ? sel.includes(id) : undefined} onHold={() => !sel && select([id])} onClick={() => (sel ? select(sel.includes(id) ? sel.filter((x) => x !== id) : [...sel, id]) : nav.push('item', { id }))} />)}</Grid>
          </>
        ) : (
          <>
            <Main icon="plus" h={56} onClick={() => nav.push('builder', { folder })}>{t('Kombin yap')}</Main>
            {outfits.length ? <div className="mt-4 grid grid-cols-2 gap-x-3 gap-y-4">{outfits.map((o) => <button key={o.id} type="button" onClick={() => nav.push('outfit', { id: o.id })} className="pressable"><div className="silver h-[183px] rounded-[28px] p-1"><Collage ids={o.ids} className="h-full" /></div><p className="mt-2 truncate text-[15px] leading-5 font-semibold">{t(o.name)}</p></button>)}</div> : <P className="mt-8 text-center">{t(folder ? 'Bu klasörde kombin yok.' : 'Henüz kayıtlı kombin yok.')}</P>}
          </>
        )}
      </div>
      {sel && <><div className="fade-b pointer-events-none absolute inset-x-0 bottom-0 h-[190px]" /><SelBar sel={sel} done={() => select(null)} /></>}
    </div>
  )
}
function SelBar({ sel, done }: { sel: string[]; done: () => void }) {
  const t = useT()
  const nav = useNav()
  const s = useApp()
  const all = sel.length > 0 && sel.every((i) => s.items[i]?.dirty)
  const b = (n: string, l: string, on: () => void) => <button key={l} type="button" disabled={!sel.length} onClick={on} className="pressable flex flex-1 flex-col items-center justify-center gap-[3px] text-[11px] font-semibold disabled:opacity-40"><Icon n={n} />{t(l)}</button>
  return (
    <div role="toolbar" aria-label={t('Seçilenlere uygula')} className="glass absolute inset-x-5 z-30 flex h-[62px] rounded-[31px]" style={{ bottom: 'var(--tab-bottom)' }}>
      {b('wash', all ? 'Temizlendi' : 'Kirliye at', () => { setDirty(sel, !all); toast(t(all ? '{n} parça temiz' : '{n} parça kirlide', { n: sel.length })); done() })}
      {b('tag', 'Etiketle', () => nav.openSheet(<Tags ids={sel} />))}
      {b('trash', 'Sil', () => nav.openSheet(<Confirm title={t('{n} parça silinsin mi?', { n: sel.length })} text={t('Bu parçalar dolabından ve içinde geçtikleri kombinlerden çıkar. Geri alınamaz.')} yes={t('{n} parçayı sil', { n: sel.length })} onYes={() => { removeItems(sel); done(); toast(t('{n} parça silindi', { n: sel.length })) }} />))}
    </div>
  )
}

type F = { cat: string[]; color: string[]; season: string[] }
function Search({ onClose }: { onClose: () => void }) {
  const t = useT()
  const nav = useNav()
  const s = useApp()
  useBack(true, onClose)
  const [q, setQ] = useState('')
  const [f, setF] = useState<F>({ cat: [], color: [], season: [] })
  const [dirty, setD] = useState(false)
  const ref = useRef<HTMLInputElement>(null)
  useEffect(() => ref.current?.focus({ preventScroll: true }), [])
  const run = (ff: F) => s.closet.filter((id) => {
    const it = s.items[id]
    const hay = [G[id].name, it.color, it.cat, it.season].flatMap((x) => [x, tr('en', x)]).join(' ').toLocaleLowerCase('tr')
    return (!q.trim() || q.trim().toLocaleLowerCase('tr').split(/\s+/).every((w) => hay.includes(w))) && (['cat', 'color', 'season'] as const).every((k) => !ff[k].length || ff[k].includes(it[k])) && (!dirty || it.dirty)
  })
  const list = run(f)
  const names = { cat: 'Tür', color: 'Renk', season: 'Mevsim' } as const
  const open = (k: keyof F) => nav.openSheet(<Filter title={names[k]} opts={k === 'cat' ? CATS.map((c) => [c]) : k === 'color' ? COLORS : SEASONS.map((c) => [c])} value={f[k]} count={(v) => run({ ...f, [k]: v }).length} onChange={(v) => setF((x) => ({ ...x, [k]: v }))} />)
  return (
    <div className="absolute inset-0 flex flex-col">
      <header className="flex shrink-0 items-center gap-1 px-5" style={{ paddingTop: 'calc(var(--top) + 6px)' }}><label className="glass flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full px-3"><Icon n="search" s={22} /><input ref={ref} value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('Dolapta ara')} aria-label={t('Dolapta ara')} className="min-w-0 flex-1 bg-transparent text-[16px] font-medium outline-none" /></label><Link className="-mr-3" onClick={onClose}>{t('Vazgeç')}</Link></header>
      <div className="shrink-0 overflow-hidden px-5 pt-[13px]"><Chips>{(['cat', 'color', 'season'] as const).map((k) => <Chip key={k} on={!!f[k].length} onClick={() => open(k)}>{f[k].length ? f[k].map((x) => t(x)).join(', ') : t(names[k])}<Icon n="down" s={18} /></Chip>)}<Chip on={dirty} onClick={() => setD(!dirty)}>{t('Kirlide')}</Chip></Chips></div>
      <div className="scroll-y min-h-0 flex-1 px-5 pt-3" style={{ paddingBottom: 'calc(var(--tab-h) + 20px)' }}>
        <P className="mb-2">{t(list.length ? '{n} parça bulundu' : 'Bu aramaya uyan parça yok', { n: list.length })}</P>
        <Grid>{list.map((id) => <Tile key={id} id={id} w="100%" dirty={s.items[id].dirty} onClick={() => nav.push('item', { id })} />)}</Grid>
      </div>
    </div>
  )
}
function Filter({ title, opts, value, count, onChange }: { title: string; opts: string[][]; value: string[]; count: (v: string[]) => number; onChange: (v: string[]) => void }) {
  const t = useT()
  const nav = useNav()
  const [v, setV] = useState(value)
  const set = (x: string[]) => { setV(x); onChange(x) }
  return (
    <>
      <SheetHead title={t(title)} right={<Link onClick={() => set([])}>{t('Temizle')}</Link>} />
      <div className="flex flex-wrap gap-2">{opts.map(([c, h]) => <Chip sheet key={c} on={v.includes(c)} onClick={() => set(v.includes(c) ? v.filter((x) => x !== c) : [...v, c])}>{h && <Dot c={h} />}{t(c)}</Chip>)}</div>
      <Foot>{t('Birden fazla seçebilirsin.')}</Foot>
      <Main className="mt-4" onClick={nav.closeSheet}>{t('{n} parçayı göster', { n: count(v) })}</Main>
    </>
  )
}

export function ItemScreen({ params: { id } }: { params: { id: string } }) {
  const t = useT()
  const nav = useNav()
  const s = useApp()
  const [menu, setMenu] = useState(false)
  const it = s.items[id]
  if (!it || !s.closet.includes(id)) return null
  const name = t(G[id].name)
  const del = () => nav.openSheet(<Confirm title={t('{n} parça silinsin mi?', { n: 1 })} text={t('Bu parçalar dolabından ve içinde geçtikleri kombinlerden çıkar. Geri alınamaz.')} yes={t('Parçayı sil')} onYes={() => { nav.pop(); setTimeout(() => removeItems([id]), 420); toast(t('{n} parça silindi', { n: 1 })) }} />)
  return (
    <Page
      head={<Bar right={<div className="relative"><Circ n="more" label={t('Parça seçenekleri')} onClick={() => setMenu(true)} /><Pop right open={menu} onClose={() => setMenu(false)} items={[
        { label: t('Etiketi düzelt'), icon: 'tag', onClick: () => nav.openSheet(<Tags ids={[id]} />) },
        { label: t('Fotoğrafı değiştir'), icon: 'photo', onClick: () => nav.openSheet(<Photos one onDone={() => { nav.closeSheet(); toast(t('Demo: parça fotoğrafı değişmedi')) }} />) },
        { label: t('Paylaş'), icon: 'share', onClick: () => openShare(nav, { ids: [id], ratio: 'post' }) },
        { label: t('Parçayı sil'), icon: 'trash', danger: true, onClick: del },
      ]} /></div>} />}
      foot={<Main icon="plus" onClick={() => (it.dirty ? toast(t('Bu parça kirlide')) : nav.push('builder', { ids: [id] }))}>{t('Bununla kombin yap')}</Main>}
    >
      <div className="silver lift relative mx-1 grid h-[300px] shrink-0 place-items-center rounded-[40px] transition-opacity">{it.dirty && <Pill className="absolute top-[18px] left-[18px]">{t('Kirlide')}</Pill>}<Img id={id} w={300} h={236} dim={it.dirty} /></div>
      <h1 className="t-big mt-5">{name}</h1>
      <P className="mt-[2px]">{it.worn ? t('{n} kez giydin, son giyilme {d}', { n: it.worn, d: longDate(s.lang, TODAY - it.ago) }) : t('Henüz giymedin')}</P>
      <button type="button" aria-label={t('Etiketleri düzelt')} onClick={() => nav.openSheet(<Tags ids={[id]} />)} className="pressable mt-3 flex shrink-0 items-center gap-2 text-[14px] font-semibold">{[it.cat, it.color, it.season].map((x) => <span key={x} className="flat rounded-full px-[14px] py-[6px]">{t(x)}</span>)}<span className="px-2"><Icon n="edit" s={20} /></span></button>
      <div className="flat mt-4 shrink-0 rounded-[28px] py-1">
        <Switch2 icon="wash" a={t('Kirlide')} b={t(it.dirty ? 'Temizlenince kapat' : 'Açıkken önerilere girmez')} on={it.dirty} onClick={() => patchItem(id, { dirty: !it.dirty })} />
        <Switch2 icon="spark" a={t('Fotoğrafı iyileştir')} b={t(it.clean ? 'İyileştirildi, orijinal saklanıyor' : 'Işık, kırışıklık ve arka plan')} onClick={() => nav.push('enhance', { id })} />
      </div>
    </Page>
  )
}

export function Unworn() {
  const t = useT()
  const nav = useNav()
  const s = useApp()
  const list = unworn()
  const [add] = useState(() => !get().closet.includes('tisort_beyaz'))
  const make = () => {
    const base = CATS.map((c) => list.find((i) => G[i].cat === c && !s.items[i].dirty)).filter(Boolean) as string[]
    nav.push('outfit', { ids: complete({ ...pool(s), avoid: [] }, base), name: 'Yeni kombin', why: 'Uzun süredir giymediğin parçalardan.' })
  }
  return (
    <Page head={<Bar />} foot={!!list.length && <Main icon="spark" onClick={make}>{t('Bunlarla kombin yap')}</Main>}>
      <h1 className="t-big">{t('Giyilmeyenler')}</h1>
      <P className="mt-1 mb-4">{t(list.length ? '30 günden uzun süredir giymediğin {n} parça' : 'Bütün parçalarını son 30 günde giydin.', { n: list.length })}</P>
      <div className="grid shrink-0 grid-cols-3 gap-x-[10px] gap-y-3">{list.map((id) => <div key={id}><Tile id={id} w="100%" onClick={() => nav.push('item', { id })} /><p className="mt-[6px] text-center text-[14px] leading-5 font-medium">{t('{n} gün önce', { n: s.items[id].ago })}</p></div>)}</div>
      {add && list.includes('deri_ceket_kirmizi') && <section className="flat mt-5 shrink-0 rounded-[28px] px-5 py-4"><p className="text-[14px] font-medium text-soft">{t('Dolabında eksik olabilir')}</p><p className="mt-1 text-[18px] font-semibold">{t('Düz beyaz tişört')}</p><P className="mt-1">{t('Deri ceket ve kargo pantolonla yeni kombinler açar.')}</P></section>}
    </Page>
  )
}

/* ── Dolabı tara ── */
export function Scan() {
  const t = useT()
  const nav = useNav()
  const [{ found }] = useState(scanSet)
  const [sec, setSec] = useState(0)
  const [n, setN] = useState(0)
  useEffect(() => {
    const a = setInterval(() => setSec((x) => x + 1), 1000)
    const b = setInterval(() => setN((x) => Math.min(found.length, x + 1)), 900)
    return () => { clearInterval(a); clearInterval(b) }
  }, [found])
  const done = n >= found.length
  const go = () => nav.replace('review', { scan: true })
  const rows = [found.filter((_, i) => i % 2 === 0), found.filter((_, i) => i % 2 === 1)]
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: 'linear-gradient(180deg,#2B2824 0%,#1A1714 70%,#121010 100%)' }}>
      {rows.map((row, r) => (
        <div key={r} className="absolute inset-x-0 h-[25%]" style={{ top: r ? '51%' : '24%' }}>
          <div className="h-[6px] rounded" style={{ background: 'linear-gradient(180deg,#9A9590,#5C5853)' }} />
          <motion.div className="flex h-full items-center gap-8 pl-8" initial={{ x: 40 }} animate={{ x: -Math.max(0, row.length * 178 - 340) }} transition={{ duration: found.length * 0.95, ease: 'linear' }}>
            {row.map((id) => {
              const on = found.indexOf(id) < n
              return <div key={id} className="relative grid size-[146px] shrink-0 place-items-center"><img src={src(id)} alt="" draggable={false} className="max-h-[124px] max-w-[130px]" style={{ filter: 'drop-shadow(0 12px 18px rgba(0,0,0,.5))' }} /><motion.div initial={false} animate={{ opacity: on ? 1 : 0, scale: on ? 1 : 1.12 }} transition={{ duration: 0.25 }}><div className="absolute inset-0 rounded-[22px] border-2 border-white/90" /><Pill className="absolute top-full left-1 mt-1 whitespace-nowrap">{t(G[id].name)}</Pill></motion.div></div>
            })}
          </motion.div>
        </div>
      ))}
      <div className="fade-b absolute inset-x-0 bottom-0 h-[31%]" />
      <div className="absolute inset-x-5 flex flex-col items-center gap-9" style={{ top: 'calc(var(--top) + 6px)' }}>
        <div className="flex w-full justify-center"><Circ n="x" label={t('Kapat')} onClick={nav.pop} className="!absolute left-0" /><div className="glass flex h-11 w-[142px] items-center justify-center gap-2 rounded-full text-[16px] font-semibold tabular-nums"><span className={cx('size-[10px] rounded-full bg-white', !done && 'dot')} />0:{String(sec % 60).padStart(2, '0')}</div></div>
        <span className="glass flex h-9 items-center rounded-full px-4 text-[15px] font-semibold">{t('{n} parça bulundu', { n })}</span>
      </div>
      <div className="absolute inset-x-5 flex flex-col items-center gap-8" style={{ bottom: 'calc(var(--foot) + 10px)' }}>
        <p className="text-center text-[16px] font-semibold">{t(done ? 'Hepsi bulundu. Bitir ve kontrol et.' : 'Telefonu yavaşça soldan sağa gezdir.')}</p>
        <div className="flex w-full items-center justify-between">
          <div className="relative w-[104px]">{n > 0 && <div className="silver grid size-[62px] place-items-center rounded-[18px]"><Img id={found[n - 1]} w={46} h={48} /><Pill className="absolute top-[40px] left-[38px]">{n}</Pill></div>}</div>
          <button type="button" aria-label={t('Çekimi bitir')} disabled={!n} onClick={go} className="pressable grid size-20 place-items-center rounded-full border-4 border-white disabled:opacity-50"><span className="size-8 rounded-[8px] bg-white" /></button>
          <Ghost h={56} className="w-[104px]" disabled={!n} onClick={go}>{t('Bitir')}</Ghost>
        </div>
      </div>
    </div>
  )
}
export function Review({ params }: { params: { scan?: boolean; ids?: string[] } }) {
  const t = useT()
  const nav = useNav()
  const [{ found, unsure }] = useState(() => (params.scan ? scanSet() : { found: params.ids ?? [], unsure: null }))
  const [sel, setSel] = useState(found)
  const [ans, setAns] = useState<string | null>(null)
  const n = sel.length + (ans ? 1 : 0)
  const add = () => {
    addItems([...sel, ...(ans && unsure ? [unsure] : [])])
    toast(t('{n} parça dolabına eklendi', { n }))
    nav.home(get().closet.length <= n ? 'today' : 'closet')
  }
  return (
    <Page head={<Bar title={t('Kontrol et')} />} foot={<Main disabled={!n} onClick={add}>{n ? t('{n} parçayı ekle', { n }) : t('Parça seç')}</Main>}>
      <P>{t('{n} parça bulduk. Eklemeden önce bir bak.', { n: found.length + (unsure ? 1 : 0) })}</P>
      {unsure && (
        <><h2 className="mt-5 mb-2 text-[15px] font-semibold text-soft">{t('Emin olamadığım 1 parça')}</h2>
          <div className="flat flex shrink-0 items-center gap-4 rounded-[28px] p-3"><div className="silver grid h-[92px] w-[92px] shrink-0 place-items-center rounded-[20px]"><Img id={unsure} w={76} h={72} /></div><div><p className="mb-3 text-[17px] font-semibold">{t('Bu ceket mi, mont mu?')}</p><div className="flex gap-2">{['Ceket', 'Mont'].map((x) => <Chip key={x} on={ans === x} onClick={() => setAns(ans === x ? null : x)}>{t(x)}</Chip>)}</div></div></div></>
      )}
      <div className="mt-4 mb-1 flex shrink-0 items-center justify-between"><h2 className="text-[15px] font-semibold text-soft">{t('Bulunanlar')}</h2><Link className="-mr-3" onClick={() => setSel(sel.length ? [] : found)}>{t(sel.length ? 'Seçimi kaldır' : 'Hepsini seç')}</Link></div>
      <Grid>{found.map((id) => <Tile key={id} id={id} w="100%" sel={sel.includes(id)} onClick={() => setSel(sel.includes(id) ? sel.filter((x) => x !== id) : [...sel, id])} />)}</Grid>
    </Page>
  )
}
export { SAMPLE, startScan }
