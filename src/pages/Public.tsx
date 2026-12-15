import { AccountPanel } from '../components/Account'
import { Brand, Icon } from '../components/UI'
import { Marketplace } from '../components/Marketplace'
import type { Demo } from '../data/useDemo'

export function Header({ showDemoLink = true }: { showDemoLink?: boolean }) {
  return <header className="public-header"><div className="public-nav">
    <Brand />
    <nav aria-label="Main navigation"><a href="#/explore">Explore</a><a href="#/about">Our mission</a><a href="#/marketplace">Marketplace</a></nav>
    {showDemoLink && <a className="button small" href="#/login">Open demo <Icon name="arrow" size={16} /></a>}
  </div></header>
}

export function Login({ demo, destination }: { demo: Demo; destination?: string }) {
  return <><Header showDemoLink={false} /><main className="login" id="main-content">
    <div className="login-photo"><div><p className="eyebrow">LIWA OASIS</p><h2>Grow with<br />the oasis.</h2></div></div>
    <AccountPanel demo={demo} destination={destination} />
  </main></>
}

export function PublicMarketplace({ demo }: { demo: Demo }) {
  return <><Header /><main id="main-content" className="wrap section public-market">
    <Marketplace demo={demo} onOrder={() => demo.setNotice('Order sent to the farm. You pay at collection or delivery; no online payment was taken.')}
      heading={cart => <>
        <p className="eyebrow accent">{demo.session?.workspace.kind === 'demo' ? 'DEMO SANDBOX CATALOGUE' : 'LIWA FARM CATALOGUE'}</p>
        <div className="market-heading"><h1>Public marketplace</h1>{cart}</div>
        <p>Order directly from independent Liwa farms. No membership or login required. Farms marked as illustrative in this pilot are fictional.</p>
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
