/** Plan: hafta, ay, güne kombin ekleme, haftamı hazırla */
import { useEffect, useState } from 'react'
import { useNav } from '../shell/navigation'
import { toast } from '../shell/toast'
import { weather } from './data'
import { longDate, SHORT, shortDay, TODAY, useT } from './i18n'
import { Ask, Outfits, Weather } from './sheets'
import { clearPlan, get, isBlocked, planIdea, planWeek, setPlan, swapDirty, useApp } from './store'
import { Appear, Circ, Col, Collage, cx, Head, Icon, Link, Main, P, Seg, SheetHead, SRow } from './ui'

const useInfo = () => {
  const t = useT()
  const s = useApp()
  return (d: number) => {
    const w = s.city && d >= TODAY ? weather(d, s.city) : null
    const p = s.plan[d]
    return [w && `${w[0]}°, ${t(w[1])}`, p && (p.note || t(p.type)), p?.worn && t('giyildi')].filter(Boolean).join(', ') || t('Boş gün')
  }
}
export function Plan() {
  const t = useT()
  const nav = useNav()
  const s = useApp()
  const [seg, setSeg] = useState(0)
  const [day, setDay] = useState(4)
  const [done, setDone] = useState<{ filled: number; swapped: number } | null>(null)
  const open = (d: number) => {
    const p = s.plan[d]
    if (d < TODAY) return p ? nav.push('outfit', { ids: p.ids, name: p.name }) : toast(t('Geçmiş güne kombin eklenmez'))
    nav.openSheet(<Day d={d} />)
  }
  useEffect(() => { if (s.planDay && nav.tab === 'plan') { const d = s.planDay; s.set({ planDay: null }); setSeg(0); nav.openSheet(<Day d={d} />) } }, [s.planDay, nav.tab]) // eslint-disable-line
  const prep = () => {
    const r = planWeek()
    if (!r.filled && !r.swapped) return toast(t(s.closet.length ? 'Haftan zaten hazır' : 'Önce dolabına birkaç parça ekle'))
    setDone(r)
  }
  const show = done && s.planUndo
  return (
    <div className="absolute inset-0 flex flex-col">
      <Head title={t('Plan')} sub={t(seg ? 'Aralık 2026' : '7 ile 13 Aralık arası')} />
      <div className="mt-[14px] shrink-0 px-5"><Seg items={[t('Hafta'), t('Ay')]} i={seg} onChange={setSeg} /></div>
      <div key={seg} className="scroll-y min-h-0 flex-1 px-5 pt-3" style={{ paddingBottom: 'calc(var(--tab-h) + 24px)' }}>
        {seg === 0 ? (
          <>
            {show ? <div className="mb-3 flex items-start justify-between"><div><h2 className="t-h2">{t('Haftan hazır')}</h2><P>{[done.filled && t('{n} boş gün doldu', { n: done.filled }), done.swapped && t('kirlideki parça değişti')].filter(Boolean).join(', ')}.</P></div><Link className="-mt-2 -mr-3" onClick={() => { s.set({ plan: s.planUndo!, planUndo: null }); setDone(null); toast(t('Geri alındı')) }}>{t('Geri al')}</Link></div> : <Main icon="spark" h={56} className="mb-3" onClick={prep}>{t('Haftamı hazırla')}</Main>}
            <div className="flex flex-col gap-[10px]">{(show ? [9, 10, 11, 12, 13] : [7, 8, 9, 10, 11, 12, 13]).map((d, i) => show ? <Appear key={'a' + d} style={{ transitionDelay: `${i * 40}ms` }}><Row d={d} onClick={() => open(d)} /></Appear> : <Row key={d} d={d} onClick={() => open(d)} />)}</div>
          </>
        ) : (
          <>
            <div className="grid grid-cols-7 gap-x-1 text-center">
              {SHORT[s.lang].map((x) => <span key={x} className="pb-2 text-[13px] font-medium text-soft">{x}</span>)}
              <span />
              {Array.from({ length: 31 }, (_, i) => i + 1).map((d) => { const p = s.plan[d]; return (
                <button key={d} type="button" aria-label={longDate(s.lang, d)} aria-pressed={day === d} onClick={() => setDay(d)} className="pressable flex flex-col items-center gap-1 pb-2">
                  <span className={cx('grid h-6 min-w-6 place-items-center rounded-full text-[14px] font-semibold', d === TODAY && 'bg-blue')}>{d}</span>
                  <span className={cx('block aspect-square w-full max-w-[44px] rounded-[13px]', p ? 'silver' : 'flat', day === d && 'ring3')}>{p && <Collage ids={p.ids} className="h-full" shadow={false} />}</span>
                </button>
              ) })}
            </div>
            <h2 className="mt-2 mb-2 text-[17px] font-semibold">{longDate(s.lang, day)}</h2>
            <Row d={day} onClick={() => open(day)} />
          </>
        )}
      </div>
    </div>
  )
}
function Row({ d, onClick }: { d: number; onClick: () => void }) {
  const t = useT()
  const s = useApp()
  const info = useInfo()
  const p = s.plan[d]
  const bad = p && !p.worn && isBlocked(p.ids, s)
  return (
    <div className="flat relative flex h-[84px] items-center rounded-[28px]">
      <button type="button" onClick={onClick} className="pressable flex h-full min-w-0 flex-1 items-center gap-3 pr-3 pl-3">
        <span className="flex w-[38px] shrink-0 flex-col items-center gap-1"><span className="text-[14px] leading-4 font-medium">{shortDay(s.lang, d)}</span><span className={cx('grid size-9 place-items-center rounded-full text-[18px] font-semibold', d === TODAY && 'blue')}>{d}</span></span>
        {p ? <span className="silver block h-[70px] w-[70px] shrink-0 rounded-[18px]"><Collage ids={p.ids} className="h-full" shadow={false} /></span> : <span className="grid h-[70px] w-[70px] shrink-0 place-items-center rounded-[18px]" style={{ border: '1.5px dashed rgba(255,255,255,.4)' }}><Icon n="plus" /></span>}
        <span className="min-w-0 flex-1"><span className="block truncate text-[17px] leading-[22px] font-semibold">{t(p ? p.name : d < TODAY ? 'Kayıt yok' : 'Kombin seç')}</span>{bad ? <span className="flex items-center gap-1 text-[14px] font-medium"><span className="text-warn"><Icon n="warn" s={18} /></span>{t('Parça kirlide')}</span> : <span className="block truncate text-[14px] leading-5 text-soft">{info(d)}</span>}</span>
        {!bad && <Icon n="right" s={20} />}
      </button>
      {bad && <button type="button" onClick={() => { swapDirty(d); toast(t('Kirlideki parça değişti')) }} className="pressable mr-3 h-9 rounded-full bg-white/[.16] px-3 text-[14px] font-semibold">{t('Değiştir')}</button>}
    </div>
  )
}
function Day({ d }: { d: number }) {
  const t = useT()
  const nav = useNav()
  const s = useApp()
  const p = s.plan[d]
  const w = s.city ? weather(d, s.city) : null
  const [n, setN] = useState(0)
  const put = (l: { ids: string[]; name: string }) => { setPlan(d, l); nav.closeSheet(); toast(t('Plana eklendi')) }
  const idea = () => {
    const l = planIdea(d)
    if (!l) return toast(t('Önce dolabına birkaç parça ekle'))
    // Yeniden istenirse sıradakini göster
    setPlan(d, l)
    setN(n + 1)
  }
  return (
    <>
      <SheetHead title={longDate(s.lang, d)} sub={w ? `${w[0]}°, ${t(w[1])}` : d > 13 ? t('Hava tahmini gün yaklaşınca gelir') : <button type="button" className="underline" onClick={() => nav.openSheet(<Weather />)}>{t('Hava ekle')}</button>} right={p && <Circ n="trash" label={t('Günü boşalt')} onClick={() => { clearPlan(d); nav.closeSheet(); toast(t('Gün boşaltıldı')) }} />} />
      {p && <button type="button" onClick={() => { nav.closeSheet(); nav.push('outfit', { ids: p.ids, name: p.name, day: p.worn ? undefined : d }) }} className="srow pressable mb-2 flex w-full items-center gap-4 rounded-[24px] p-2 pr-4"><span className="silver block size-[92px] shrink-0 rounded-[18px]"><Collage ids={p.ids} className="h-full" shadow={false} /></span><span className="min-w-0 flex-1"><span className="block truncate text-[17px] font-semibold">{t(p.name)}</span><span className="block truncate text-[14px] text-sheet">{p.note || t(p.type)}</span></span><Icon n="right" s={20} /></button>}
      <Col>
        <SRow icon="save" a={t('Kayıtlılardan seç')} b={t('{n} kombin', { n: s.outfits.length })} onClick={() => nav.openSheet(<Outfits title={t('Kayıtlılardan seç')} onPick={put} />)} />
        <SRow icon="spark" a={t(p ? 'Başka öner' : 'Bana öner')} b={t('Havaya göre, hak harcamaz')} onClick={idea} />
        <SRow icon="plus" a={t('Elle yap')} b={t('Parçaları kendin seç')} onClick={() => { nav.closeSheet(); nav.push('builder', { day: d }) }} />
      </Col>
      {p && <Link className="mt-2 gap-2" onClick={() => nav.openSheet(<Ask title={t('Not')} value={p.note} placeholder={t('Örnek: doğum günü')} onSave={(v) => { const c = get().plan[d]; if (c) s.set({ plan: { ...get().plan, [d]: { ...c, note: v } } }) }} />)}><Icon n="edit" s={20} />{t(p.note ? 'Notu düzenle' : 'Not ekle')}</Link>}
      {p && !p.worn && n > 0 && <Main className="mt-1" onClick={() => (nav.closeSheet(), toast(t('Plana eklendi')))}>{t('Tamam')}</Main>}
    </>
  )
}
