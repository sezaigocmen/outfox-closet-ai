/** Masaüstünde çerçevenin yanındaki tanıtım paneli: kısa bilgi, karekod, dil, demo durumları. */
import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import icon from '../assets/brand/icon.png'
import { SCENES } from '../app/Profile'
import { useT } from '../app/i18n'
import { resetDemo, scenario, useApp } from '../app/store'
import { Icon } from '../app/ui'

export const PAGE_BG = 'radial-gradient(900px 620px at 12% 8%, #D3DEEE 0%, transparent 62%), radial-gradient(760px 520px at 92% 96%, #CBD6E6 0%, transparent 60%), #EEF0F4'

/** Karekodun açacağı adres: geliştirmede bilgisayarın yerel ağ adresi, yayında sitenin kendi adresi. */
function shareUrl() {
  const { hostname, pathname } = window.location
  const isLocal = hostname === 'localhost' || hostname === '127.0.0.1'
  if (isLocal && __LAN_URL__) return __LAN_URL__ + pathname
  return window.location.origin + pathname
}

export function InfoPanel() {
  const t = useT()
  const lang = useApp((s) => s.lang)
  const [qr, setQr] = useState('')
  const url = shareUrl()
  useEffect(() => { QRCode.toString(url, { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#17171A', light: '#0000' } }).then(setQr) }, [url])
  return (
    <aside className="hidden w-[332px] shrink-0 flex-col gap-[clamp(14px,2.6vh,26px)] text-ink min-[860px]:flex">
      <div className="flex items-center gap-3"><img src={icon} alt="" className="size-14" /><h1 className="text-[30px] leading-[34px] font-bold tracking-[-0.7px]">Outfox Closet AI</h1></div>
      <div className="flex flex-col gap-2"><p className="text-[18px] leading-6 font-semibold">{t('Dolabından kombin yap, üstünde gör')}</p><p className="text-[15px] leading-[22px] text-[#4a4e58]">{t('Dolabını tanıyan bir stil uygulaması. Havaya ve güne göre kombin önerir, giymeden önce üstünde gösterir ve haftanı planlar.')}</p></div>
      <div className="flex items-center gap-4 rounded-[24px] bg-white/80 p-4 shadow-[0_8px_30px_-12px_rgb(0_0_0/0.25)]"><div className="h-[104px] w-[104px] shrink-0" role="img" aria-label="QR" dangerouslySetInnerHTML={{ __html: qr }} /><div className="flex flex-col gap-1"><span className="text-[16px] leading-5 font-semibold">{t('Telefonunda aç')}</span><span className="text-[13px] leading-[18px] text-[#4a4e58]">{t('Karekodu okut. Tam ekran için Paylaş’a dokun, Ana Ekrana Ekle’yi seç.')}</span></div></div>
      <div>
        <p className="mb-2 text-[14px] font-semibold">{t('Bir durumu dene')}</p>
        <div className="flex flex-wrap gap-2">{SCENES.map(([k, ic, l]) => <button key={k} type="button" onClick={() => scenario(k)} className="flex h-9 cursor-pointer items-center gap-[6px] rounded-full bg-white/75 pr-3 pl-[10px] text-[13px] font-semibold transition-colors hover:bg-white focus-visible:outline-2 focus-visible:outline-blue"><Icon n={ic} s={17} />{t(l)}</button>)}</div>
      </div>
      <div className="flex items-center gap-4 text-[14px] font-semibold">
        <a href="https://www.sezaigocmen.com/projects/outfox-closet-ai" target="_blank" rel="noreferrer" className="text-blue underline-offset-4 hover:underline">{t('Vaka çalışması')}</a>
        <button type="button" onClick={resetDemo} className="cursor-pointer text-[#4a4e58] underline-offset-4 hover:underline">{t('Baştan başlat')}</button>
        <div className="ml-auto flex rounded-full bg-white/75 p-[3px]" role="group" aria-label={t('Dil')}>{(['tr', 'en'] as const).map((l) => <button key={l} type="button" aria-pressed={lang === l} onClick={() => useApp.setState({ lang: l })} className={`h-8 cursor-pointer rounded-full px-3 text-[13px] ${lang === l ? 'bg-ink text-white' : ''}`}>{l.toUpperCase()}</button>)}</div>
      </div>
      <p className="text-[13px] leading-[18px] text-[#5e626b]">{t('Tasarım: Sezai Göçmen. Örnek veridir, ödeme ve hesap yoktur.')}</p>
    </aside>
  )
}
