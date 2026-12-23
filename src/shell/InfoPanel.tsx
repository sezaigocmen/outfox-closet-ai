/** Masaüstünde çerçevenin yanındaki tanıtım paneli: kısa bilgi, karekod, vaka çalışması bağlantısı. Her zaman İngilizce. */
import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import icon from '../assets/brand/icon.png'

export const PAGE_BG = 'radial-gradient(900px 620px at 12% 8%, #D3DEEE 0%, transparent 62%), radial-gradient(760px 520px at 92% 96%, #CBD6E6 0%, transparent 60%), #EEF0F4'

/** Karekodun açacağı adres: geliştirmede bilgisayarın yerel ağ adresi, yayında sitenin kendi adresi. */
function shareUrl() {
  const { hostname, pathname } = window.location
  const isLocal = hostname === 'localhost' || hostname === '127.0.0.1'
  if (isLocal && __LAN_URL__) return __LAN_URL__ + pathname
  return window.location.origin + pathname
}

export function InfoPanel() {
  const [qr, setQr] = useState('')
  const url = shareUrl()
  useEffect(() => { QRCode.toString(url, { type: 'svg', margin: 0, errorCorrectionLevel: 'M', color: { dark: '#17171A', light: '#0000' } }).then(setQr) }, [url])
  return (
    <aside className="hidden w-[300px] shrink-0 flex-col gap-7 text-[#111] min-[860px]:flex" lang="en">
      <div className="flex items-center gap-3">
        <img src={icon} alt="" className="size-12" />
        <h1 className="text-[28px] leading-none font-semibold tracking-[-0.5px] whitespace-nowrap">Outfox Closet AI</h1>
      </div>
      <div className="flex flex-col gap-2">
        <p className="text-[17px] leading-snug font-medium">Outfits from your own closet, seen on you</p>
        <p className="text-[14px] leading-relaxed text-black/60">A style app that knows your closet. It suggests outfits for the weather and your day, shows them on you before you get dressed, and plans your week.</p>
      </div>
      <div className="flex items-center gap-4 rounded-[24px] bg-white/80 p-4 shadow-[0_8px_30px_-12px_rgb(0_0_0/0.25)]">
        <div className="h-[104px] w-[104px] shrink-0 rounded-xl bg-white p-2" role="img" aria-label="QR code" dangerouslySetInnerHTML={{ __html: qr }} />
        <div className="flex flex-col gap-1">
          <span className="text-[15px] font-semibold">Scan to open on your phone</span>
          <span className="text-[12px] leading-snug text-black/60">Best on iPhone. Tap <b>Share → Add to Home Screen</b> for the full-screen app experience.</span>
        </div>
      </div>
      <a href="https://www.sezaigocmen.com/projects/outfox-closet-ai" target="_blank" rel="noreferrer" className="self-start text-[13px] font-medium text-blue underline-offset-4 hover:underline">Full case study ↗</a>
      <p className="text-[12px] text-black/55">Designed by Sezai Göçmen</p>
    </aside>
  )
}
