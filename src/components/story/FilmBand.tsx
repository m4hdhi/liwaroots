import { useEffect, useRef, useState, type ReactNode } from 'react'

const controls = {
  paused: ['M4 2l10 6-10 6z', 'Play film'],
  playing: ['M3 2h3.5v12H3zM9.5 2H13v12H9.5z', 'Pause film'],
  ended: ['M8 2.5V0L3.5 3.7 8 7.4V4.6a4 4 0 1 1-4 4H2a6 6 0 1 0 6-6.1z', 'Play again'],
} as const
const base = import.meta.env.BASE_URL

/** Full-width silent film. Plays once when it comes into view, then rests on its last frame. */
export function FilmBand({ id, titleId, film, poster, label, children }: {
  id: string; titleId: string; film: string; poster: string; label: string; children: ReactNode
}) {
  const [state, setState] = useState<keyof typeof controls>('paused')
  const video = useRef<HTMLVideoElement>(null)
  const rest = useRef(false)

  useEffect(() => {
    const element = video.current
    if (!element || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) element.pause()
      else if (!rest.current) element.play().catch(() => { /* The browser blocks autoplay: the play button stays. */ })
    }, { threshold: 0.4 })
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  const toggle = () => {
    rest.current = state === 'playing'
    if (rest.current) video.current?.pause()
    else void video.current?.play()
  }
  const [icon, text] = controls[state]

  return <section className="photo-band film-band" id={id} aria-labelledby={titleId}>
    <video ref={video} src={`${base}video/${film}`} poster={`${base}images/${poster}`} aria-label={label} muted playsInline preload="none"
      onPlay={() => setState('playing')}
      onPause={event => setState(event.currentTarget.ended ? 'ended' : 'paused')}
      onEnded={() => { rest.current = true; setState('ended') }} />
    <div className="wrap film-copy">{children}</div>
    <div className="film-tools">
      <button type="button" onClick={toggle}><svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d={icon} /></svg>{text}</button>
      <span>AI-generated film</span>
    </div>
  </section>
}
