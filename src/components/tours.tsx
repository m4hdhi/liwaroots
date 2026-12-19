import { useCallback, useEffect, useState } from 'react'
import { Icon } from './UI'
import { Tour, TourWelcome, rememberTour, tourSeen, type TourStep } from './Tour'

const homeSteps: TourStep[] = [
  { target: ['.roots-hero'], title: 'The idea', text: 'Visit a Liwa farm, follow your own palm, share the harvest and come back each season. Press a step to see it in 3D.', frame: { kind: 'sequence', arts: ['gate', 'palm', 'gift'] } },
  { target: ['#about'], title: 'Meet the growers', text: 'A short film that shows what a family visit could look like. Press Play film to watch it.', frame: { kind: 'zoom', photo: 'farm-visit.webp' } },
  { target: ['#farm-map'], title: 'Follow a palm', text: 'Tap a plant on the 3D farm to meet it and read its diary.', frame: { kind: 'float', art: 'palm' }, corner: 'left' },
  { target: ['#harvest'], title: 'Share the harvest', text: 'Keep your share, give some to the community, or both. Try the slider.', frame: { kind: 'sequence', arts: ['dates', 'gift', 'family'] } },
  { target: ['#marketplace'], title: 'Buy from the farm', text: 'Anyone can order dates, honey and fresh produce. Pay the farm at collection or delivery.', frame: { kind: 'zoom', photo: 'marketplace-products.webp' } },
  { target: ['#club'], title: 'Members and farmers', text: 'Members vote, book visits and follow projects. Farmers run their farm from one simple dashboard.', frame: { kind: 'sequence', arts: ['family', 'calendar', 'fruit'] } },
  {
    target: ['#start'], title: 'Try it yourself', text: 'Open a private demo with fictional farms. Nothing is real money and you can start again any time.', frame: { kind: 'float', art: 'gate' },
    extra: <div className="actions"><a className="button small" href="#/member">Member demo <Icon name="arrow" size={16} /></a><a className="button small secondary" href="#/farmer">Farmer demo <Icon name="arrow" size={16} /></a></div>,
  },
]

const portalSteps: Record<'member' | 'farmer', TourStep[]> = {
  member: [
    { target: ['#portal-nav a[href="#/member/overview"]'], title: 'Your overview', text: 'Everything that is growing for you, at a glance.', frame: { kind: 'float', art: 'palm' } },
    { target: ['#portal-nav a[href="#/member/projects"]'], title: 'Your palm and projects', text: 'Follow your palm, hive or orchard and open its farm passport.', frame: { kind: 'sequence', arts: ['palm', 'beehive', 'fruit'] } },
    { target: ['#portal-nav a[href="#/member/harvest"]'], title: 'Harvest and giving', text: 'When a harvest is ready, keep it, give some away, or both.', frame: { kind: 'sequence', arts: ['dates', 'gift', 'family'] } },
    { target: ['#portal-nav a[href="#/member/experiences"]'], title: 'Farm visits', text: 'Book a morning on the farm: harvest, planting or a tasting.', frame: { kind: 'float', art: 'calendar' } },
    { target: ['#portal-nav .public-market-link'], title: 'Marketplace', text: 'Order dates, honey and fresh produce from the farms.', frame: { kind: 'float', art: 'dates' } },
  ],
  farmer: [
    { target: ['.cockpit-tasks', '#portal-nav a[href="#/farmer/overview"]'], title: 'Today’s to-dos', text: 'New orders, harvest requests and visits that need you, in one place.', frame: { kind: 'sequence', arts: ['dates', 'family', 'calendar'] } },
    { target: ['#portal-nav a[href="#/farmer/members"]'], title: 'Members', text: 'See the families and schools that follow your farm.', frame: { kind: 'float', art: 'family' } },
    { target: ['#portal-nav a[href="#/farmer/harvest"]'], title: 'Harvest & Giving', text: 'Fulfil family shares and coordinate donated produce.', frame: { kind: 'float', art: 'gift' } },
    { target: ['#portal-nav a[href="#/farmer/experiences"]'], title: 'Farm visits', text: 'Confirm booking requests and plan the next visit.', frame: { kind: 'float', art: 'calendar' } },
    { target: ['#portal-nav a[href="#/farmer/orders"]'], title: 'Orders', text: 'Marketplace orders for your farm. The buyer pays you at collection or delivery.', frame: { kind: 'float', art: 'dates' } },
  ],
}

const pendingKey = 'liwaroots.tour.pending'
const startEvent = 'liwaroots:tour'

/** Starts the home tour: right away on the home page, otherwise after going there. */
export function startHomeTour() {
  const route = window.location.hash.replace(/^#\/?/, '').split('/')[0]
  if (['', 'story', 'explore', 'about'].includes(route)) { window.dispatchEvent(new Event(startEvent)); return }
  try { sessionStorage.setItem(pendingKey, 'home') } catch { /* ignore */ }
  window.location.hash = '#/'
}

export function TourButton({ onClick, text = 'Take a tour', label = text }: { onClick: () => void; text?: string; label?: string }) {
  return <button type="button" className="tour-button" onClick={onClick} aria-label={label}>
    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2 5-5 2 2-5z" /></svg>
    <span>{text}</span>
  </button>
}

/** Home: a welcome offer on the first visit, shortly after the 3D farm appears, and the seven-step tour. */
export function HomeTour() {
  const [mode, setMode] = useState<'idle' | 'welcome' | 'tour'>('idle')
  useEffect(() => {
    let pending = false
    try { pending = sessionStorage.getItem(pendingKey) === 'home'; sessionStorage.removeItem(pendingKey) } catch { /* ignore */ }
    if (pending) { setMode('tour'); return }
    if (tourSeen('home')) return
    let timer = 0
    const stage = document.querySelector('.roots-stage')
    const offer = () => { clearTimeout(timer); timer = window.setTimeout(() => setMode(current => current === 'idle' ? 'welcome' : current), 1000) }
    const fallback = window.setTimeout(offer, 3500)
    const watch = new MutationObserver(() => { if (stage?.getAttribute('data-drawn') === 'true') { watch.disconnect(); clearTimeout(fallback); offer() } })
    if (stage?.getAttribute('data-drawn') === 'true') offer()
    else if (stage) watch.observe(stage, { attributes: true, attributeFilter: ['data-drawn'] })
    return () => { watch.disconnect(); clearTimeout(timer); clearTimeout(fallback) }
  }, [])
  useEffect(() => {
    const start = () => setMode('tour')
    window.addEventListener(startEvent, start)
    return () => window.removeEventListener(startEvent, start)
  }, [])
  const close = useCallback((finished: boolean) => { rememberTour('home', finished ? 'done' : 'skipped'); setMode('idle') }, [])
  const skip = useCallback(() => { rememberTour('home', 'skipped'); setMode('idle') }, [])
  const start = useCallback(() => { rememberTour('home', 'done'); setMode('tour') }, [])
  if (mode === 'welcome') return <TourWelcome title="New to Liwa Roots?" text="A one-minute guided tour of the idea, or explore on your own."
    startLabel="Take the tour" start={start} skip={skip} frame={{ kind: 'sequence', arts: ['palm', 'gift', 'family'] }} />
  if (mode === 'tour') return <Tour steps={homeSteps} label="Liwa Roots tour" close={close} />
  return null
}

/** Portals: offered once per browser and per portal in a demo session; the header button restarts it. */
export function usePortalTour(role: 'member' | 'farmer', offer: boolean, setNavOpen: (open: boolean) => void) {
  const [mode, setMode] = useState<'idle' | 'welcome' | 'tour'>('idle')
  const name = `${role}-portal`
  useEffect(() => {
    if (!offer || tourSeen(name)) return
    const timer = setTimeout(() => setMode(current => current === 'idle' ? 'welcome' : current), 900)
    return () => clearTimeout(timer)
  }, [offer, name])
  const close = useCallback((finished: boolean) => {
    rememberTour(name, finished ? 'done' : 'skipped')
    setMode('idle')
    if (window.innerWidth <= 740) setNavOpen(false)
  }, [name, setNavOpen])
  // On phones the steps point at the phone menu, so it opens first.
  const begin = useCallback(() => {
    if (window.innerWidth <= 740) setNavOpen(true)
    requestAnimationFrame(() => setMode('tour'))
  }, [setNavOpen])
  const skip = useCallback(() => { rememberTour(name, 'skipped'); setMode('idle') }, [name])
  const start = useCallback(() => { rememberTour(name, 'done'); begin() }, [name, begin])
  const view = mode === 'welcome'
    ? <TourWelcome title={role === 'member' ? 'Your Member Portal' : 'Your Farmer Portal'} text="See the main areas in five short steps."
      startLabel="Take a quick tour" skipLabel="Skip" start={start} skip={skip} frame={{ kind: 'sequence', arts: role === 'member' ? ['palm', 'dates', 'calendar'] : ['dates', 'family', 'gift'] }} />
    : mode === 'tour' ? <Tour steps={portalSteps[role]} label={`${role === 'member' ? 'Member' : 'Farmer'} portal tour`} close={close} /> : null
  return { view, restart: begin }
}
