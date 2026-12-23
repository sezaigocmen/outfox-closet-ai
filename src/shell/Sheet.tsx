/** Alttan açılan cam panel (DESIGN.md "Cam panel"): kenarlardan 8 pt içeride, tutamaçtan aşağı çekince kapanır. */
import { motion, useDragControls } from 'motion/react'
import type { ReactNode } from 'react'

const EASE = [0.32, 0.72, 0, 1] as const

export function SheetView({ children, onClose, scrim }: { children: ReactNode; onClose: () => void; scrim: number }) {
  const controls = useDragControls()
  return (
    <div className="absolute inset-0 z-[500]">
      <motion.div className="absolute inset-0" style={{ background: `rgba(5,6,9,${scrim})` }} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} onClick={onClose} />
      <motion.section
        role="dialog"
        aria-modal="true"
        className="sheet absolute inset-x-2 bottom-2 flex max-h-[88%] flex-col overflow-hidden rounded-[40px]"
        initial={{ y: '105%' }}
        animate={{ y: 0 }}
        exit={{ y: '105%' }}
        transition={{ duration: 0.42, ease: EASE }}
        drag="y"
        dragControls={controls}
        dragListener={false}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ top: 0.03, bottom: 1 }}
        onDragEnd={(_, i) => (i.offset.y > 110 || i.velocity.y > 500) && onClose()}
      >
        <div className="flex h-[26px] shrink-0 touch-none justify-center pt-2" onPointerDown={(e) => controls.start(e)}>
          <span className="h-[5px] w-9 rounded-full bg-white/40" />
        </div>
        <div className="scroll-y min-h-0 flex-1 px-3 pb-[max(20px,calc(var(--safe-bottom)-8px))]">{children}</div>
      </motion.section>
    </div>
  )
}
