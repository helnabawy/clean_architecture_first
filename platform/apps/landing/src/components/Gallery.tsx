'use client'

import Image from 'next/image'
import { useCallback, useEffect, useRef, useState, type PointerEvent, type WheelEvent } from 'react'

import { Chevron } from './Slideshow'
import { CloseIcon } from './icons'
import type { Picture } from './view'

type Labels = { close: string; open: string; prev: string; next: string; zoomIn: string; zoomOut: string; reset: string }
type View = { scale: number; x: number; y: number }
type Point = { x: number; y: number }

const MAX = 6
const STEP = 1.5
const FIT: View = { scale: 1, x: 0, y: 0 }

/**
 * The photo grid of a listing or project. Choosing a photograph opens it in a
 * modal viewer at the uploaded file's full resolution, where it zooms (wheel,
 * pinch, double-click or the buttons) and pans by dragging.
 */
export function Gallery({ images, labels, sizes }: { images: Picture[]; labels: Labels; sizes: string }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [at, setAt] = useState<number | null>(null)

  const open = (i: number) => {
    setAt(i)
    dialog.current?.showModal()
  }

  return (
    <>
      <div className="gallery">
        {images.map((g, i) => (
          <figure key={g.src}>
            <button type="button" className="gallery__open" onClick={() => open(i)} aria-label={`${labels.open}: ${g.alt}`} aria-haspopup="dialog">
              <Image src={g.src} width={g.width} height={g.height} alt={g.alt} sizes={sizes} />
            </button>
          </figure>
        ))}
      </div>
      <dialog ref={dialog} className="lightbox" aria-label={labels.open} onClose={() => setAt(null)}>
        {at !== null && <Viewer images={images} at={at} setAt={setAt} labels={labels} onClose={() => dialog.current?.close()} />}
      </dialog>
    </>
  )
}

function Viewer({ images, at, setAt, labels, onClose }: { images: Picture[]; at: number; setAt: (i: number) => void; labels: Labels; onClose: () => void }) {
  const stage = useRef<HTMLDivElement>(null)
  const pointers = useRef(new Map<number, Point>())
  const pinch = useRef<{ dist: number; view: View } | null>(null)
  const [view, setView] = useState<View>(FIT)
  const [loaded, setLoaded] = useState(false)
  const img = images[at]!
  const n = images.length

  const go = useCallback((i: number) => setAt(((i % n) + n) % n), [n, setAt])

  useEffect(() => {
    setView(FIT)
    setLoaded(false)
  }, [at])

  /** Keeps the photograph covering the stage: no panning past its edges. */
  const clamp = useCallback(
    (v: View): View => {
      const box = stage.current?.getBoundingClientRect()
      if (!box) return v
      const scale = Math.min(MAX, Math.max(1, v.scale))
      const fit = Math.min(box.width / img.width, box.height / img.height)
      const mx = Math.max(0, (img.width * fit * scale - box.width) / 2)
      const my = Math.max(0, (img.height * fit * scale - box.height) / 2)
      return { scale, x: Math.min(mx, Math.max(-mx, v.x)), y: Math.min(my, Math.max(-my, v.y)) }
    },
    [img],
  )

  /** Zooms by `factor`, holding the point under (cx, cy) still; the stage centre when omitted. */
  const zoom = useCallback(
    (factor: number, cx?: number, cy?: number) =>
      setView((v) => {
        const box = stage.current?.getBoundingClientRect()
        const scale = Math.min(MAX, Math.max(1, v.scale * factor))
        const px = box && cx !== undefined ? cx - box.left - box.width / 2 : 0
        const py = box && cy !== undefined ? cy - box.top - box.height / 2 : 0
        const k = scale / v.scale
        return clamp({ scale, x: px - (px - v.x) * k, y: py - (py - v.y) * k })
      }),
    [clamp],
  )

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const rtl = document.dir === 'rtl'
      if (e.key === 'ArrowRight') go(at + (rtl ? -1 : 1))
      else if (e.key === 'ArrowLeft') go(at + (rtl ? 1 : -1))
      else if (e.key === '+' || e.key === '=') zoom(STEP)
      else if (e.key === '-') zoom(1 / STEP)
      else if (e.key === '0') setView(FIT)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [at, go, zoom])

  const onWheel = (e: WheelEvent) => zoom(Math.exp(-e.deltaY * 0.002), e.clientX, e.clientY)

  const onPointerDown = (e: PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()] as [Point, Point]
      pinch.current = { dist: Math.hypot(a.x - b.x, a.y - b.y), view }
    }
  }

  const onPointerMove = (e: PointerEvent) => {
    const last = pointers.current.get(e.pointerId)
    if (!last) return
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pointers.current.size === 2 && pinch.current) {
      const [a, b] = [...pointers.current.values()] as [Point, Point]
      const { dist, view: from } = pinch.current
      const box = stage.current!.getBoundingClientRect()
      const px = (a.x + b.x) / 2 - box.left - box.width / 2
      const py = (a.y + b.y) / 2 - box.top - box.height / 2
      const scale = Math.min(MAX, Math.max(1, from.scale * (Math.hypot(a.x - b.x, a.y - b.y) / dist)))
      const k = scale / from.scale
      setView(clamp({ scale, x: px - (px - from.x) * k, y: py - (py - from.y) * k }))
    } else if (pointers.current.size === 1) {
      setView((v) => clamp({ ...v, x: v.x + e.clientX - last.x, y: v.y + e.clientY - last.y }))
    }
  }

  const onPointerUp = (e: PointerEvent) => {
    pointers.current.delete(e.pointerId)
    if (pointers.current.size < 2) pinch.current = null
  }

  const full = img.full ?? img
  const zoomed = view.scale > 1

  return (
    <div className="lightbox__frame">
      <div
        ref={stage}
        className={`lightbox__stage${zoomed ? ' is-zoomed' : ''}`}
        onWheel={onWheel}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onDoubleClick={(e) => (zoomed ? setView(FIT) : zoom(2.5, e.clientX, e.clientY))}
      >
        <div className="lightbox__photo" style={{ transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})` }}>
          {/* The grid's resized copy shows at once; the original replaces it when it arrives. */}
          {!loaded && <img src={img.src} alt="" width={img.width} height={img.height} draggable={false} />}
          <img
            key={full.src}
            src={full.src}
            alt={img.alt}
            width={full.width}
            height={full.height}
            draggable={false}
            decoding="async"
            onLoad={() => setLoaded(true)}
            hidden={!loaded}
          />
        </div>
      </div>

      <div className="lightbox__bar">
        <span className="lightbox__count" aria-live="polite">
          {at + 1} / {n}
        </span>
        <div className="lightbox__tools">
          <button type="button" onClick={() => zoom(1 / STEP)} disabled={!zoomed} aria-label={labels.zoomOut}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden>
              <path d="M5 12h14" />
            </svg>
          </button>
          <button type="button" className="lightbox__level" onClick={() => setView(FIT)} disabled={!zoomed} aria-label={labels.reset}>
            {Math.round(view.scale * 100)}%
          </button>
          <button type="button" onClick={() => zoom(STEP)} disabled={view.scale >= MAX} aria-label={labels.zoomIn}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden>
              <path d="M12 5v14M5 12h14" />
            </svg>
          </button>
        </div>
        <button type="button" className="lightbox__close" onClick={onClose} aria-label={labels.close}>
          <CloseIcon />
        </button>
      </div>

      {n > 1 && (
        <>
          <button type="button" className="slideshow__arrow slideshow__arrow--prev lightbox__arrow" onClick={() => go(at - 1)} aria-label={labels.prev}>
            <Chevron />
          </button>
          <button type="button" className="slideshow__arrow slideshow__arrow--next lightbox__arrow" onClick={() => go(at + 1)} aria-label={labels.next}>
            <Chevron />
          </button>
        </>
      )}
    </div>
  )
}
