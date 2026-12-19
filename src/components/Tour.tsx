import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { toneOf, type ArtName } from './UI'
import '../styles/tour.css'

/** A small moving picture on a step card: one floating 3D prop, a slow photo zoom, or props appearing one by one. */
export type TourFrame = { kind: 'float'; art: ArtName } | { kind: 'zoom'; photo: string } | { kind: 'sequence'; arts: ArtName[] }

export type TourStep = {
  /** CSS selectors; the first visible match is highlighted. A step without a visible target is skipped. */
  target: string[]
  title: string
  text: string
  frame: TourFrame
  extra?: ReactNode
  /** Desktop corner for the card when the target fills the screen; default right. */
  corner?: 'left' | 'right'
}

const base = import.meta.env.BASE_URL
const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const phone = () => window.innerWidth < 720
const focusable = 'a[href], button:not(:disabled), [tabindex]:not([tabindex="-1"])'

/** Tour choices are remembered per browser. Storage can be blocked; then the tour simply offers itself again. */
export const tourKey = (name: string) => `liwaroots.tour.${name}`
export const tourSeen = (name: string) => { try { return Boolean(localStorage.getItem(tourKey(name))) } catch { return false } }
export const rememberTour = (name: string, value: 'done' | 'skipped') => { try { localStorage.setItem(tourKey(name), value) } catch { /* ignore */ } }

function visibleTarget(selectors: string[]) {
  for (const selector of selectors) {
    for (const element of document.querySelectorAll<HTMLElement>(selector)) {
      const box = element.getBoundingClientRect()
      if (box.width > 0 && box.height > 0 && getComputedStyle(element).visibility !== 'hidden') return element
    }
  }
  return undefined
}

export function Frame({ frame }: { frame: TourFrame }) {
  if (frame.kind === 'zoom') return <div className="tour-frame photo" aria-hidden="true">
    <img className="tour-zoom" src={`${base}images/${frame.photo}`} alt="" width="1200" height="800" />
  </div>
  if (frame.kind === 'float') return <div className={`tour-frame tone-${toneOf(frame.art)}`} aria-hidden="true">
    <i className="tour-glow" /><img className="tour-float" src={`${base}images/3d/${frame.art}.webp`} alt="" width="640" height="640" />
  </div>
  return <div className={`tour-frame sequence tone-${toneOf(frame.arts[0])}`} aria-hidden="true">
    {frame.arts.map((art, index) => <img key={art} style={{ ['--i' as string]: index }} src={`${base}images/3d/${art}-sm.webp`} alt="" width="192" height="192" />)}
  </div>
}

/** The first-visit offer: a small card, a bottom sheet on phones. */
export function TourWelcome({ title, text, start, skip, startLabel, skipLabel = 'Skip tour', frame }: { title: string; text: string; start: () => void; skip: () => void; startLabel: string; skipLabel?: string; frame: TourFrame }) {
  const titleId = useId()
  const primary = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    primary.current?.focus({ preventScroll: true })
    const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') skip() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [skip])
  return createPortal(<div className="tour-welcome" role="dialog" aria-modal="false" aria-labelledby={titleId}>
    <Frame frame={frame} />
    <div className="tour-welcome-copy">
      <h2 id={titleId}>{title}</h2>
      <p>{text}</p>
      <div className="actions"><button ref={primary} type="button" className="button small" onClick={start}>{startLabel}</button>
        <button type="button" className="button small secondary" onClick={skip}>{skipLabel}</button></div>
    </div>
  </div>, document.body)
}

/**
 * A guided tour: scrolls to each step, dims the page around it and explains it in a card.
 * Esc skips, arrow keys move, focus stays inside the card, and it closes when the route changes.
 */
export function Tour({ steps, label, close, onStep }: { steps: TourStep[]; label: string; close: (finished: boolean) => void; onStep?: (index: number) => void }) {
  const [index, setIndex] = useState(() => steps.findIndex(step => visibleTarget(step.target)))
  const [ready, setReady] = useState(false)
  const direction = useRef(1)
  const card = useRef<HTMLDivElement>(null)
  const spot = useRef<HTMLDivElement>(null)
  const next = useRef<HTMLButtonElement>(null)
  const titleId = useId()
  const textId = useId()
  const labelId = useId()
  const step = steps[index]
  const last = index === steps.length - 1 || steps.slice(index + 1).every(item => !visibleTarget(item.target))

  const go = useCallback((by: number) => {
    direction.current = by
    let wanted = index + by
    while (wanted >= 0 && wanted < steps.length && !visibleTarget(steps[wanted].target)) wanted += by
    if (wanted >= steps.length) { close(true); return }
    if (wanted < 0) return
    setIndex(wanted)
  }, [index, steps, close])

  const goRef = useRef(go)
  goRef.current = go
  useEffect(() => { if (index < 0) close(true) }, [index, close])
  // Keep focus in the card when Back becomes disabled on the first step.
  useEffect(() => {
    const active = document.activeElement as HTMLButtonElement | null
    if (!card.current?.contains(active) || active?.disabled) next.current?.focus({ preventScroll: true })
  }, [index])
  useEffect(() => { if (index >= 0) onStep?.(index) }, [index, onStep])

  // Leave the tour when the page changes, for example after "Member demo".
  useEffect(() => {
    const leave = () => close(false)
    window.addEventListener('hashchange', leave)
    return () => window.removeEventListener('hashchange', leave)
  }, [close])

  // Keyboard: Esc skips, arrows move, Tab stays in the card.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') { event.preventDefault(); close(false) }
      else if (event.key === 'ArrowRight') { event.preventDefault(); go(1) }
      else if (event.key === 'ArrowLeft') { event.preventDefault(); go(-1) }
      else if (event.key === 'Tab' && card.current) {
        const items = [...card.current.querySelectorAll<HTMLElement>(focusable)]
        if (!items.length) return
        const first = items[0], end = items[items.length - 1]
        if (!card.current.contains(document.activeElement)) { event.preventDefault(); first.focus() }
        else if (event.shiftKey && document.activeElement === first) { event.preventDefault(); end.focus() }
        else if (!event.shiftKey && document.activeElement === end) { event.preventDefault(); first.focus() }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [go, close])

  useEffect(() => { next.current?.focus({ preventScroll: true }) }, [])

  // Each step: hide the card, scroll the target into view, then follow it every frame until the tour ends.
  useLayoutEffect(() => {
    if (!step) return
    const target = visibleTarget(step.target)
    if (!target) { goRef.current(direction.current); return }
    setReady(false)
    const still = reducedMotion()
    const small = phone()
    const offset = document.querySelector('.public-header:has(+ .story)') ? (small ? 74 : 92) : 16
    const box = target.getBoundingClientRect()
    const sheet = small ? (card.current?.offsetHeight ?? 280) + 24 : 0
    const room = window.innerHeight - offset - sheet
    const inView = box.top >= offset && box.bottom <= offset + room
    if (!inView) {
      const top = box.height < room ? box.top + window.scrollY - offset - Math.min(40, (room - box.height) / 2) : box.top + window.scrollY - offset
      window.scrollTo({ top: Math.max(0, top), behavior: still ? 'instant' : 'smooth' })
    }
    spot.current?.classList.toggle('glide', !still)
    const unglide = setTimeout(() => spot.current?.classList.remove('glide'), 420)
    let frame = 0
    let lastY = -1
    let calm = 0
    let started = performance.now()
    let shown = false
    const place = () => {
      frame = requestAnimationFrame(place)
      const rect = target.getBoundingClientRect()
      const width = window.innerWidth
      const height = window.innerHeight
      const bottomLimit = height - 8 - (phone() ? (card.current?.offsetHeight ?? 0) + 20 : 0)
      const x1 = Math.max(6, rect.left - 8), x2 = Math.min(width - 6, rect.right + 8)
      const y1 = Math.max(6, rect.top - 8), y2 = Math.max(y1 + 24, Math.min(bottomLimit, rect.bottom + 8))
      if (spot.current) {
        spot.current.style.transform = `translate(${x1}px, ${y1}px)`
        spot.current.style.width = `${x2 - x1}px`
        spot.current.style.height = `${y2 - y1}px`
      }
      if (card.current && !phone()) {
        const cw = card.current.offsetWidth, ch = card.current.offsetHeight
        let left: number, top: number
        if (x2 - x1 < width * 0.45 && x2 + 20 + cw <= width - 16) { left = x2 + 20; top = Math.min(Math.max(y1, 16), height - ch - 16) }
        else if (height - y2 >= ch + 28) { top = y2 + 14; left = Math.min(Math.max(x1, 16), width - cw - 16) }
        else if (y1 - offset >= ch + 28) { top = y1 - ch - 14; left = Math.min(Math.max(x1, 16), width - cw - 16) }
        else { left = step.corner === 'left' ? 24 : width - cw - 24; top = height - ch - 24 }
        card.current.style.translate = `${Math.round(left)}px ${Math.round(top)}px`
      } else if (card.current) card.current.style.translate = ''
      // The card appears once the page has stopped scrolling.
      if (!shown) {
        calm = Math.abs(window.scrollY - lastY) < 1 ? calm + 1 : 0
        lastY = window.scrollY
        if (calm > 4 || performance.now() - started > 1100) { shown = true; setReady(true) }
      }
    }
    started = performance.now()
    place()
    return () => { cancelAnimationFrame(frame); clearTimeout(unglide) }
  }, [step])

  if (!step) return null
  const visible = steps.map((item, number) => ({ item, number })).filter(({ item, number }) => number === index || visibleTarget(item.target))
  const position = visible.findIndex(({ number }) => number === index)
  return createPortal(<div className="tour-layer">
    <div className="tour-spot" ref={spot} aria-hidden="true" />
    <div className={`tour-card${ready ? ' ready' : ''}`} ref={card} role="dialog" aria-modal="true" aria-labelledby={`${labelId} ${titleId}`} aria-describedby={textId}>
      <span id={labelId} className="sr-only">{label}:</span>
      <Frame key={index} frame={step.frame} />
      <div className="tour-progress"><span>{position + 1} of {visible.length}</span>
        <ol aria-hidden="true">{visible.map(({ number }) => <li key={number} className={number === index ? 'current' : number < index ? 'past' : ''} />)}</ol></div>
      <h2 id={titleId}>{step.title}</h2>
      <p id={textId}>{step.text}</p>
      {step.extra}
      <div className="tour-actions">
        <button type="button" className="text-button" onClick={() => close(false)}>Skip</button>
        <span>
          <button type="button" className="button small secondary" onClick={() => go(-1)} disabled={position <= 0}>Back</button>
          <button type="button" ref={next} className="button small" onClick={() => last ? close(true) : go(1)}>{last ? 'Finish' : 'Next'}</button>
        </span>
      </div>
    </div>
  </div>, document.body)
}
