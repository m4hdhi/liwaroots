import { useEffect, useRef, useState } from 'react'
import { Icon } from '../UI'
import type { Stage } from '../../three/farm-kit'

const steps = [
  { title: 'Visit', text: 'Spend a first morning with a grower.' },
  { title: 'Follow', text: 'Watch your palm change each season.' },
  { title: 'Share', text: 'Keep each harvest or give some away.' },
  { title: 'Return', text: 'Book your next visit: harvest, planting or a tasting.' },
]
const base = import.meta.env.BASE_URL

/** First screen: the whole idea as a short 3D story. Falls back to the oasis picture without WebGL. */
export function RootsStory() {
  const [step, setStep] = useState(0)
  const [drawn, setDrawn] = useState(false)
  const canvas = useRef<HTMLCanvasElement>(null)
  const track = useRef<HTMLDivElement>(null)
  const hero = useRef<HTMLElement>(null)
  const bars = useRef<HTMLDivElement>(null)
  const current = useRef(0)
  const stage = useRef<Stage | undefined>(undefined)

  useEffect(() => {
    let closed = false
    void (async () => {
      const [{ mountStage }, { createRootsFarm }] = await Promise.all([import('../../three/farm-kit'), import('../../three/roots-farm')])
      const element = canvas.current
      if (closed || !element) return
      const portrait = () => element.clientWidth < element.clientHeight
      stage.current = mountStage(element, createRootsFarm(() => current.current, portrait), {
        fov: 24, sun: [-8, 13, 9], sunColor: 0xffe2b4, skyColor: 0xfff6e4, groundColor: 0xd9b27c, shadowSize: 15,
        shift: aspect => aspect > 1 ? { x: 0, y: 0.1, zoom: Math.min(1.16, aspect / 1.5) } : { x: 0, y: 0.1, zoom: Math.min(0.95, aspect * 1.32) },
        onReady: () => setDrawn(true),
      })
    })()
    return () => { closed = true; stage.current?.dispose(); stage.current = undefined }
  }, [])

  // The hero stays pinned while the visitor scrolls through its track: each quarter of the scroll shows one step.
  const pinned = () => {
    const box = track.current, panel = hero.current
    if (!box || !panel) return null
    return { box, panel, top: parseFloat(getComputedStyle(panel).top) || 0, total: box.offsetHeight - panel.offsetHeight }
  }

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const pin = pinned()
      if (!pin) return
      const progress = pin.total > 0 ? Math.min(1, Math.max(0, (pin.top - pin.box.getBoundingClientRect().top) / pin.total)) : 0
      const raw = progress * steps.length
      const next = Math.min(steps.length - 1, Math.floor(raw))
      bars.current?.style.setProperty('--fill', String(Math.min(1, raw - next)))
      setStep(next)
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(update) }
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule) }
  }, [])

  useEffect(() => {
    current.current = step
    stage.current?.refresh()
  }, [step])

  // Scroll to a step, or past the hero after the last one.
  const goTo = (index: number) => {
    const pin = pinned()
    if (!pin) return
    const start = pin.box.getBoundingClientRect().top + window.scrollY - pin.top
    const target = index >= steps.length ? start + pin.box.offsetHeight : start + pin.total * ((index + 0.2) / steps.length)
    window.scrollTo({ top: target, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  }

  return <div className="roots-hero-track" ref={track}><section className="roots-hero" aria-label="Introduction" ref={hero}>
    <div className="roots-stage" data-step={step} data-drawn={drawn}>
      <img className="roots-poster" src={`${base}images/liwa-oasis.webp`} alt="" />
      <canvas ref={canvas} role="img" aria-label="3D model of a date farm and a family home. A family visits, follows its own palm, shares the harvest with neighbours and comes back." />
      <div className="roots-tags" aria-hidden="true">
        <span data-anchor="farm" data-show="0"><b>A Liwa farm</b></span>
        <span data-anchor="family" data-show="0"><b>Your visit</b></span>
        <span data-anchor="palm" data-show="1"><b className="warm">Your palm</b></span>
        <span data-anchor="home" data-show="2"><b>For your family</b></span>
        <span data-anchor="community" data-show="2"><b className="warm">For the community</b></span>
        <span data-anchor="shop" data-show="3"><b className="warm">Order again</b></span>
      </div>
    </div>
    <div className="roots-copy wrap">
      <h1>Good things <span className="accent">grow together.</span></h1>
      <p>A farm to come back to, every season.</p>
      <div className="actions">
        <a className="button" href="#/login">Open demo <Icon name="arrow" size={17} /></a>
        <a className="button secondary" href="#/explore">See what you can do</a>
      </div>
    </div>
    <div className="roots-steps wrap" ref={bars}>
      <button type="button" className="roots-play" onClick={() => goTo(step + 1)} aria-label={step < steps.length - 1 ? `Next step: ${steps[step + 1].title}` : 'Continue down the page'}>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M8 2.5v11M3.5 9 8 13.5 12.5 9" /></svg>
      </button>
      <ol>{steps.map(({ title, text }, index) => <li key={title}>
        <button type="button" aria-pressed={step === index} data-done={index < step} onClick={() => goTo(index)}>
          <i aria-hidden="true"><em /></i>
          <strong>{index + 1}. {title}</strong><span>{text}</span>
        </button>
      </li>)}</ol>
      <p className="roots-note">Scroll to follow the four steps. 3D model of a fictional farm.</p>
    </div>
  </section></div>
}
