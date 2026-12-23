/** Kombin detayı (parça değiştir, ekle, çıkar) ve elle kombin yapma */
import { useState } from 'react'
import { useNav, type NavApi } from '../shell/navigation'
import { toast } from '../shell/toast'
import { catOf, complete, CURATED, fit, G, keyOf, nameFor, order, pick, ready, type Cat } from './data'
import { useT } from './i18n'
import { Ask, Confirm, openShare, Photos, Picker, put, startTry } from './sheets'
import { addItems, ban, get, pool, saveOutfit, savedOf, setPlan, toggleSaved, useApp, useWhy, wear } from './store'
import { Bar, Circ, Col, Collage, Foot, Ghost, Icon, Img, Link, Main, P, Page, Pill, Pop, Radio, SaveBtn, SheetHead, SRow, Strip, Tile } from './ui'

/** Parça şeridinin panelleri: kombin detayı ve Üstümde gör ortak kullanır */
export function editPiece(nav: NavApi, id: string, ids: string[], set: (ids: string[]) => void, onClose?: () => void) {
  if (!get().closet.includes(id)) return nav.openSheet(<Outside id={id} ids={ids} set={set} />, { onClose })
  let ok = false
  nav.openSheet(<Replace id={id} ids={ids} set={set} confirm={() => { ok = true; nav.closeSheet() }} />, { scrim: 0, onClose: () => { if (!ok) set(ids); onClose?.() } })
}
export const addPiece = (nav: NavApi, ids: string[], set: (ids: string[]) => void, onClose?: () => void) => nav.openSheet(<AddTo ids={ids} set={set} />, { scrim: 0, onClose })

function Replace({ id, ids, set, confirm }: { id: string; ids: string[]; set: (ids: string[]) => void; confirm: () => void }) {
  const t = useT()
  const s = useApp()
  const cat = catOf(id)
  const rest = ids.filter((i) => i !== id)
  const [cur, setCur] = useState(id)
  const [list] = useState(() => [id, ...s.closet.filter((i) => catOf(i) === cat && i !== id && !s.items[i].dirty).sort((a, b) => fit(b, rest) - fit(a, rest))])
  return (
    <>
      <SheetHead title={t({ 'Üst': 'Üstü değiştir', 'Alt': 'Altı değiştir', 'Dış giyim': 'Dış giyimi değiştir', 'Ayakkabı': 'Ayakkabıyı değiştir' }[cat])} sub={t('En uyanlar başta')} right={ids.length > 1 && <Link onClick={() => { set(rest); confirm() }}>{t('Çıkar')}</Link>} />
      <div className="scroll-x nosnap -mx-3 flex gap-[10px] px-3 py-1">{list.map((x) => <Tile key={x} id={x} sel={x === cur} onClick={() => { setCur(x); set(put(rest, x)) }} />)}</div>
      <Main className="mt-5" onClick={confirm}>{t('Bunu seç')}</Main>
    </>
  )
}
function AddTo({ ids, set }: { ids: string[]; set: (ids: string[]) => void }) {
  const t = useT()
  const nav = useNav()
  const n = useApp((s) => s.closet.length)
  const add = (id: string) => { set(put(ids, id)); nav.closeSheet() }
  const photos = () => nav.openSheet(<Photos one onDone={([x]) => add(x)} />)
  return (
    <>
      <SheetHead title={t('Kombine ekle')} />
      <Col>
        <SRow icon="hang" a={t('Dolabımdan seç')} b={t('{n} parça', { n })} onClick={() => nav.openSheet(<Picker ids={ids} title={t('Dolabımdan seç')} onPick={add} />)} />
        <SRow icon="photo" a={t('Galeriden seç')} b={t('Fotoğraf ya da ekran görüntüsü')} onClick={photos} />
        <SRow icon="paste" a={t('Görseli yapıştır')} b={t('Kopyaladığın kıyafet görseli')} onClick={photos} />
      </Col>
      <Foot>{t('AI kıyafeti görselden kendisi ayırır.')}</Foot>
    </>
  )
}
function Outside({ id, ids, set }: { id: string; ids: string[]; set: (ids: string[]) => void }) {
  const t = useT()
  const nav = useNav()
  return (
    <>
      <SheetHead title={t(G[id].name)} right={<Pill className="mt-3 mr-3 inline-block">{t('Dolapta yok')}</Pill>} />
      <Col>
        <SRow icon="hang" a={t('Dolabıma ekle')} b={t('Aldıysan dolabında dursun')} onClick={() => { addItems([id]); nav.closeSheet(); toast(t('{n} parça dolabına eklendi', { n: 1 })) }} />
        <SRow icon="edit" a={t('Başka parça seç')} b={t('Dolabından ya da yeni görsel')} onClick={() => nav.openSheet(<Picker cat={catOf(id)} ids={ids.filter((i) => i !== id)} onPick={(x) => { set(put(ids, x)); nav.closeSheet() }} />)} />
        <SRow icon="x" a={t('Kombinden çıkar')} b={t('Görsel de silinir')} onClick={() => { if (ids.length > 1) set(ids.filter((i) => i !== id)); nav.closeSheet() }} />
      </Col>
      <Foot>{t('Dolap sayına ve önerilerine karışmaz.')}</Foot>
    </>
  )
}

export function OutfitScreen({ params }: { params: { id?: string; ids?: string[]; name?: string; why?: string; day?: number } }) {
  const t = useT()
  const nav = useNav()
  const s = useApp()
  const o = params.id ? s.outfits.find((x) => x.id === params.id) : undefined
  const [local, setLocal] = useState(params.ids ?? o?.ids ?? [])
  const [edit, setEdit] = useState<string | null>(null)
  const [menu, setMenu] = useState(false)
  const ids = o?.ids ?? local
  const orig = params.ids && keyOf(params.ids) === keyOf(ids)
  const saved = savedOf(ids, s)
  const name = o?.name ?? saved?.name ?? (orig || params.day ? params.name : undefined) ?? nameFor(ids)
  const say = useWhy()
  const why = (orig && params.why) || CURATED.find((x) => keyOf(x.ids) === keyOf(ids))?.why || (pick(ids, 'Dış giyim') ? 'Yağmur için dış giyim eklendi, renkler birbirini dengeler.' : 'Renkler birbirini dengeler, 11° için yeterince sıcak.')
  const set = (x: string[]) => {
    if (o) get().set({ outfits: get().outfits.map((y) => (y.id === o.id ? { ...y, ids: x } : y)) })
    else setLocal(x)
    if (params.day) setPlan(params.day, { ids: x, name: nameFor(x) })
  }
  const out = ids.filter((i) => !s.closet.includes(i))
  const dirty = ids.some((i) => s.items[i]?.dirty)
  const stop = () => setEdit(null)
  const sv = saved ?? o
  const update = (p: object) => sv && s.set({ outfits: s.outfits.map((x) => (x.id === sv.id ? { ...x, ...p } : x)) })
  return (
    <Page
      head={<Bar title={t(name)} right={<><Circ n="share" label={t('Paylaş')} onClick={() => openShare(nav, { ids })} /><div className="relative"><Circ n="more" label={t('Parça seçenekleri')} onClick={() => setMenu(true)} /><Pop right open={menu} onClose={() => setMenu(false)} items={[
        ...(sv ? [
          { label: t('Adını değiştir'), icon: 'edit', onClick: () => nav.openSheet(<Ask title={t('Kombinin adı')} value={t(sv.name)} onSave={(v) => update({ name: v })} />) },
          { label: t('Klasöre taşı'), icon: 'folder', onClick: () => nav.openSheet(<><SheetHead title={t('Klasöre taşı')} /><Col>{[undefined, ...s.folders].map((f) => <Radio key={f ?? '-'} icon="folder" a={t(f ?? 'Klasörsüz')} on={sv.folder === f} onClick={() => { update({ folder: f }); nav.closeSheet() }} />)}</Col></>) },
        ] : []),
        { label: t('Plana ekle'), icon: 'plan', onClick: () => nav.openSheet(<ToPlan ids={ids} name={name} />) },
        { label: t('Bir daha önerme'), icon: 'x', danger: true, onClick: () => nav.openSheet(<Confirm title={t('Bu kombin bir daha önerilmesin mi?')} text={t('Bu parçaları bir daha birlikte önermeyiz. Profil, Stilim’den geri alırsın.')} yes={t('Bir daha önerme')} onYes={() => { nav.pop(); setTimeout(() => ban(ids), 420); toast(t('Bir daha önerilmeyecek')) }} />) },
      ]} /></div></>} />}
      foot={<div className="flex gap-[10px]"><Ghost className="w-[130px] shrink-0" onClick={() => { if (dirty) return toast(t('Önce kirlideki parçayı değiştir')); wear({ ids, name, why }); toast(t('Bugün giydin olarak işaretlendi')); nav.home('today') }}>{t('Bunu giy')}</Ghost><Main icon="spark" onClick={() => startTry(nav, ids)}>{t('Üstümde gör')}</Main></div>}
    >
      <div className="silver lift relative mx-1 flex shrink-0 flex-col rounded-[40px] text-ink transition-[height] duration-300" style={{ height: edit ? 262 : 'min(424px, calc(100% - 122px))', minHeight: 262 }}>
        {!edit && <SaveBtn on={!!saved} onClick={() => { toggleSaved(ids, name); toast(t(saved ? 'Kayıtlardan çıkarıldı' : 'Kombinlerine kaydedildi')); if (o) setLocal(ids) }} />}
        <Collage ids={ids} className="mt-2 min-h-0 flex-1" />
        {!edit && <p className="px-5 pb-5 text-[15px] leading-5 font-medium">{t(say(why))}</p>}
        {edit && <div className="h-2" />}
      </div>
      <div className="mt-4"><Strip ids={ids} out={out} cur={edit ?? undefined} adding={edit === '+'} onPick={(id) => { setEdit(id); editPiece(nav, id, ids, set, stop) }} onAdd={() => { setEdit('+'); addPiece(nav, ids, set, stop) }} /></div>
      <P className="mt-2 shrink-0">{dirty ? <span className="flex items-center gap-2 text-warn"><Icon n="warn" s={18} />{t('Parça kirlide')}</span> : t('Değiştirmek için parçaya dokun')}</P>
    </Page>
  )
}
function ToPlan({ ids, name }: { ids: string[]; name: string }) {
  const t = useT()
  const nav = useNav()
  const s = useApp()
  return <><SheetHead title={t('Plana ekle')} /><Col>{[9, 10, 11, 12, 13].map((d) => <SRow key={d} icon="plan" a={new Date(2026, 11, d).toLocaleDateString(s.lang === 'tr' ? 'tr-TR' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long' })} b={s.plan[d] ? t(s.plan[d].name) : t('Boş')} onClick={() => { setPlan(d, { ids, name }); nav.closeSheet(); toast(t('Plana eklendi')) }} />)}</Col></>
}

export function Builder({ params }: { params: { ids?: string[]; day?: number; folder?: string | null } }) {
  const t = useT()
  const nav = useNav()
  const s = useApp()
  const [ids, set] = useState<string[]>(params.ids ?? [])
  const slot = (cat: Cat, cls: string) => {
    const id = pick(ids, cat)
    const open = () => nav.openSheet(<><Picker cat={cat} ids={ids.filter((i) => i !== id)} onPick={(x) => { set((v) => put(v, x)); nav.closeSheet() }} />{id && <Link className="mx-auto mt-3" onClick={() => { set((v) => v.filter((i) => i !== id)); nav.closeSheet() }}>{t('Çıkar')}</Link>}</>)
    return <button key={cat} type="button" aria-label={t(cat)} onClick={open} className={`pressable grid place-items-center rounded-[24px] ${cls}`} style={{ border: id ? undefined : '1.5px dashed #5e626b' }}>{id ? <Img id={id} w={cat === 'Üst' || cat === 'Ayakkabı' ? 168 : 104} h={cat === 'Alt' ? 196 : 146} /> : <span className="flex flex-col items-center gap-1 text-[15px] font-semibold text-ink"><Icon n="plus" />{t(cat)}</span>}</button>
  }
  const save = () => {
    const name = nameFor(ids)
    if (params.day) { setPlan(params.day, { ids, name }); toast(t('Plana eklendi')); return nav.home('plan') }
    const o = saveOutfit(ids, name, params.folder ?? undefined)
    toast(t('Kombinlerine kaydedildi'))
    nav.replace('outfit', { id: o.id })
  }
  const full = complete({ ...pool(s) }, ids)
  return (
    <Page head={<Bar title={t('Kombin yap')} />} foot={<div className="flex gap-[10px]"><Ghost className="w-[130px] shrink-0" disabled={!ready(ids)} onClick={save}>{t('Kaydet')}</Ghost><Main icon="spark" onClick={() => (keyOf(full) === keyOf(ids) ? toast(t(ids.length > 3 ? 'Kombin zaten tamam' : 'Dolabında eklenecek uygun parça yok')) : set(order(full)))}>{t('Tamamla')}</Main></div>}>
      <div className="silver lift mx-1 flex h-[424px] shrink-0 gap-3 rounded-[40px] p-5">
        <div className="flex min-w-0 flex-[1.6] flex-col gap-3">{slot('Üst', 'flex-1')}{slot('Ayakkabı', 'flex-1')}</div>
        <div className="flex min-w-0 flex-1 flex-col gap-3">{slot('Dış giyim', 'flex-[.72]')}{slot('Alt', 'flex-1')}</div>
      </div>
      <P className="mt-5 shrink-0">{t('Parçaları kendin seç ya da kalanını AI dolabından tamamlasın. Hak harcamaz.')}</P>
    </Page>
  )
}
