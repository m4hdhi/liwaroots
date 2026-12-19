import { useEffect, useRef, useState } from 'react'
import { Icon } from '../UI'
import type { Stage } from '../../three/farm-kit'

const steps = [
  { title: 'Visit', text: 'Spend a first morning with a grower.' },
  { title: 'Follow', text: 'Watch your palm change each season.' },
  { title: 'Share', text: 'Keep each harvest or give some away.' },
  { title: 'Return', text: 'Book your next visit: harvest, planting or a tasting.' },
]
const stepTime = 7000
const base = import.meta.env.BASE_URL

/** First screen: the whole idea as a short 3D story. Falls back to the oasis picture without WebGL. */
export function RootsStory() {
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [drawn, setDrawn] = useState(false)
  const canvas = useRef<HTMLCanvasElement>(null)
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
      if (stage.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPlaying(true)
    })()
    return () => { closed = true; stage.current?.dispose(); stage.current = undefined }
  }, [])

  useEffect(() => {
    current.current = step
    stage.current?.refresh()
    if (!playing) return
    const timer = setTimeout(() => setStep((step + 1) % steps.length), stepTime)
    return () => clearTimeout(timer)
  }, [step, playing])

  const toggle = () => { stage.current?.pause(playing); setPlaying(!playing) }
  const choose = (index: number) => { stage.current?.pause(false); setPlaying(false); setStep(index) }

  return <section className="roots-hero" aria-label="Introduction">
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
    <div className="roots-steps wrap">
      <button type="button" className="roots-play" onClick={toggle} aria-label={playing ? 'Pause the animation' : 'Play the animation'}>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d={playing ? 'M3 2h3.5v12H3zM9.5 2H13v12H9.5z' : 'M4 2l10 6-10 6z'} /></svg>
      </button>
      <ol>{steps.map(({ title, text }, index) => <li key={title}>
        <button type="button" aria-pressed={step === index} onClick={() => choose(index)}>
          <i aria-hidden="true"><em data-running={playing && step === index} style={{ animationDuration: `${stepTime}ms` }} /></i>
          <strong>{index + 1}. {title}</strong><span>{text}</span>
        </button>
      </li>)}</ol>
      <p className="roots-note">3D model of a fictional farm.</p>
    </div>
  </section>
}
