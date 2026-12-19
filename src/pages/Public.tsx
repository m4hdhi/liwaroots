import { useEffect, useRef, useState } from 'react'
import { AccountPanel } from '../components/Account'
import { Art, ArtBadge, Brand, Icon } from '../components/UI'
import { Marketplace } from '../components/Marketplace'
import { TourButton, startHomeTour } from '../components/tours'
import type { OrderFulfilment } from '../data/demo'
import type { Demo } from '../data/useDemo'

/** Public header. With a portal link (someone is signed in) it offers the way back instead of "Open demo". */
export function Header({ showDemoLink = true, portal }: { showDemoLink?: boolean; portal?: string }) {
  return <header className="public-header"><div className="public-nav">
    <Brand />
    <nav aria-label="Main navigation"><a href="#/explore">Explore</a><a href="#/about">Our mission</a><a href="#/marketplace">Marketplace</a></nav>
    <div className="header-actions"><TourButton onClick={startHomeTour} />
      {portal ? <a className="button small" href={portal}>Back to my portal <Icon name="arrow" size={16} /></a>
        : showDemoLink && <a className="button small" href="#/login">Open demo <Icon name="arrow" size={16} /></a>}</div>
  </div></header>
}

export function Login({ demo, destination }: { demo: Demo; destination?: string }) {
  return <><Header showDemoLink={false} /><main className="login" id="main-content">
    <div className="login-photo"><div><p className="eyebrow">LIWA OASIS</p><h2>Grow with<br />the oasis.</h2></div></div>
    <AccountPanel demo={demo} destination={destination} />
  </main></>
}

export function PublicMarketplace({ demo }: { demo: Demo }) {
  const role = demo.session?.user.role
  const [placed, setPlaced] = useState<{ orderIds: number[]; fulfilment: OrderFulfilment }>()
  const orderNumbers = placed?.orderIds.map(id => `#${id}`).join(', ')
  const placedNote = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!placed) return
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    placedNote.current?.scrollIntoView({ block: 'center', behavior: reducedMotion ? 'instant' : 'smooth' })
  }, [placed])
  return <><Header portal={role ? `#/${role}` : undefined} /><main id="main-content" className="wrap public-market">
    <Marketplace demo={demo} onOrder={(orderIds, fulfilment) => { demo.setNotice(''); setPlaced({ orderIds, fulfilment }) }}
      empty={<><p>Farms list their dates, honey and seasonal produce here when a harvest is ready. Check back soon, or open the demo to see a full farm shop.</p>
        <div className="actions"><a className="button" href={role ? `#/${role}` : '#/login'}>{role ? 'Back to my portal' : 'Open demo'} <Icon name="arrow" size={16} /></a></div></>}
      heading={cart => <>
        <header className="market-hero">
          <div className="market-hero-copy">
            <p className="eyebrow accent">{demo.session?.workspace.kind === 'demo' ? 'DEMO SANDBOX CATALOGUE' : 'LIWA FARM CATALOGUE'}</p>
            <h1>Public marketplace</h1>
            <p>Dates, honey and seasonal produce, straight from independent Liwa farms. No membership or login required.</p>
            <ul className="market-promises">
              <li><ArtBadge name="gate" size={44} /> Collect at the farm or get it delivered</li>
              <li><ArtBadge name="gift" size={44} /> Pay the farm at collection or delivery</li>
            </ul>
            <div className="actions">{cart}</div>
          </div>
          <figure className="market-hero-photo">
            <img src={`${import.meta.env.BASE_URL}images/marketplace-products.webp`} alt="Dates, figs, honey and a box of orchard fruit" width="1200" height="800" decoding="async" />
          </figure>
        </header>
        <p className="market-honesty">Farms marked as illustrative in this pilot are fictional.</p>
        {placed && <div className="market-placed" role="status" ref={placedNote}>
          <ArtBadge name="gift" size={64} />
          <p>
            <strong>{placed.orderIds.length === 1 ? 'Order' : 'Orders'} {orderNumbers} sent to the farm for {placed.fulfilment === 'Home delivery' ? 'home delivery' : 'collection at the farm'}.</strong>
            {' '}Keep the number for any questions. You pay at {placed.fulfilment === 'Home delivery' ? 'delivery' : 'collection'}; no online payment was taken.
            {role === 'member' && <> <a className="text-link" href="#/member/orders">See my orders →</a></>}
          </p>
        </div>}
        {demo.notice && <p className="notice" role="status">{demo.notice}</p>}
      </>} />
    <section className="market-details">
      <h2>From the farm to your table</h2>
      <ol className="market-steps">
        <li className="tone-leaf"><Art name="palm" size={150} small={false} /><strong>1. The farm lists its harvest</strong><span>Dates, honey and fresh produce.</span></li>
        <li className="tone-pom"><Art name="gift" size={150} small={false} /><strong>2. You order</strong><span>No login or membership needed.</span></li>
        <li className="tone-sky"><Art name="family" size={150} small={false} /><strong>3. Collect or get it delivered</strong><span>Pay the farm when you get it.</span></li>
      </ol>
      <p className="hint">Seasonal farm boxes, gift collections and orders for schools and businesses are ideas for a future service.</p>
      <div className="actions"><a className="button secondary" href="#/story/marketplace">Back to the marketplace story</a>{role === 'member' && <a className="text-link" href="#/member/orders">Review my orders →</a>}</div>
    </section>
  </main><PublicFooter /></>
}

export function PublicFooter() {
  return <footer className="public-footer wrap"><Brand /><span>Tatweer Hackathon · Community Track</span></footer>
}
