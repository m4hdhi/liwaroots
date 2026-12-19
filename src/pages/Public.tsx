import { useState } from 'react'
import { AccountPanel } from '../components/Account'
import { Brand, Icon } from '../components/UI'
import { Marketplace } from '../components/Marketplace'
import type { OrderFulfilment } from '../data/demo'
import type { Demo } from '../data/useDemo'

/** Public header. With a portal link (someone is signed in) it offers the way back instead of "Open demo". */
export function Header({ showDemoLink = true, portal }: { showDemoLink?: boolean; portal?: string }) {
  return <header className="public-header"><div className="public-nav">
    <Brand />
    <nav aria-label="Main navigation"><a href="#/explore">Explore</a><a href="#/about">Our mission</a><a href="#/marketplace">Marketplace</a></nav>
    {portal ? <a className="button small" href={portal}>Back to my portal <Icon name="arrow" size={16} /></a>
      : showDemoLink && <a className="button small" href="#/login">Open demo <Icon name="arrow" size={16} /></a>}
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
              <li><Icon name="building" size={18} /> Collect at the farm or get it delivered</li>
              <li><Icon name="receipt" size={18} /> Pay the farm at collection or delivery</li>
            </ul>
            <div className="actions">{cart}</div>
          </div>
          <figure className="market-hero-photo">
            <img src={`${import.meta.env.BASE_URL}images/marketplace-products.webp`} alt="Illustration of dates, figs, honey and a box of orchard fruit" width="1200" height="800" decoding="async" />
            <figcaption>Illustration</figcaption>
          </figure>
        </header>
        <p className="market-honesty">Farms marked as illustrative in this pilot are fictional. Product photos are AI-generated illustrations.</p>
        {placed && <div className="market-placed" role="status">
          <span className="feature-icon"><Icon name="receipt" size={21} /></span>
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
      <p>The marketplace concept includes seasonal farm boxes, gift collections and institutional orders for schools and local businesses. In a future service, farms could offer home delivery or collection at the farm.</p>
      <div className="actions"><a className="button secondary" href="#/story/marketplace">Back to the marketplace story</a><a className="text-link" href="#/member/orders">Review my orders →</a></div>
    </section>
  </main><PublicFooter /></>
}

export function PublicFooter() {
  return <footer className="public-footer wrap"><Brand /><span>Tatweer Hackathon · Community Track</span></footer>
}
