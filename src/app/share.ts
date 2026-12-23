/** Paylaşım görselini telefonda gerçekten çizer (sunucu yok) ve sistemin paylaş menüsüne verir. */
import mark from '../assets/brand/mark.webp'
import { layout, src } from './data'

const load = (u: string) => new Promise<HTMLImageElement>((ok, no) => {
  const i = new Image()
  i.onload = () => ok(i)
  i.onerror = no
  i.src = u
})
export async function compose({ ids, photo, ratio = 'story' }: { ids: string[]; photo?: string; ratio?: 'story' | 'post' }): Promise<Blob> {
  const W = 1080
  const H = ratio === 'story' ? 1920 : 1350
  const c = document.createElement('canvas')
  c.width = W
  c.height = H
  const x = c.getContext('2d')!
  const bg = x.createLinearGradient(0, 0, W * 0.5, H)
  bg.addColorStop(0, '#F7F8F9')
  bg.addColorStop(0.55, '#D9DBDF')
  bg.addColorStop(1, '#B9BCC3')
  x.fillStyle = bg
  x.fillRect(0, 0, W, H)
  if (photo) {
    const im = await load(photo)
    // Yüz hep karede kalsın: üstten hizala, altı doldur
    const s = Math.max(W / im.width, H / im.height)
    x.drawImage(im, (W - im.width * s) / 2, (H - im.height * s) * 0.5, im.width * s, im.height * s)
  } else {
    const s = 960 / 342
    const oy = (H - 358 * s) / 2
    x.shadowColor = 'rgba(15,20,50,.28)'
    x.shadowBlur = 36
    x.shadowOffsetY = 22
    for (const p of [...layout(ids)].sort((a, b) => a.z - b.z)) {
      const im = await load(src(p.id))
      x.drawImage(im, 60 + p.x * s, oy + p.y * s, p.w * s, (p.w * s * im.height) / im.width)
    }
    x.shadowColor = 'transparent'
  }
  const g = x.createLinearGradient(0, H - 260, 0, H)
  g.addColorStop(0, 'rgba(10,12,17,0)')
  g.addColorStop(1, 'rgba(10,12,17,.72)')
  x.fillStyle = g
  x.fillRect(0, H - 260, W, 260)
  const m = await load(mark)
  x.drawImage(m, 60, H - 128, 68, 68)
  x.fillStyle = '#fff'
  x.font = '600 38px "Inter Variable", sans-serif'
  x.textBaseline = 'middle'
  x.fillText('Outfox Closet AI', 146, H - 93)
  return new Promise((ok) => c.toBlob((b) => ok(b!), 'image/jpeg', 0.9))
}
export const download = (b: Blob, name: string) => {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(b)
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 4000)
}
/** true: sistem menüsü açıldı */
export async function share(b: Blob, name: string) {
  const file = new File([b], name, { type: b.type })
  if (!navigator.canShare?.({ files: [file] })) return download(b, name)
  try {
    await navigator.share({ files: [file] })
  } catch {
    /* kullanıcı vazgeçti */
  }
}
