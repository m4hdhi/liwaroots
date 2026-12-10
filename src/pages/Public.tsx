import { useState } from 'react'
import { Brand, Icon } from '../components/UI'
import type { Role } from '../data/demo'
import { ProductCatalog } from '../components/ProductCatalog'

export function Header() {
  return <header className="public-header"><div className="public-nav">
    <Brand />
    <nav aria-label="Main navigation"><a href="#/explore">Explore</a><a href="#/about">Our mission</a><a href="#/marketplace">Marketplace</a></nav>
    <a className="button small" href="#/login">Open demo <Icon name="arrow" size={16} /></a>
  </div></header>
}

export function Login({ destination }: { destination?: string }) {
  const [role, setRole] = useState<Role>('member')
  return <><Header /><main className="login" id="main-content">
    <div className="login-photo"><div><p className="eyebrow">LIWA OASIS</p><h2>Grow with<br />the oasis.</h2></div></div>
    <section className="login-panel"><p className="eyebrow accent">INTERACTIVE PROTOTYPE</p><h1>Choose a demo role</h1><p>Explore a fictional account. No credentials are needed.</p>
      <fieldset className="role-options"><legend className="sr-only">Demo role</legend>
        <label><input type="radio" name="role" checked={role === 'member'} onChange={() => setRole('member')} /><Icon name="palm" /><span><strong>Member</strong><small>Explore farms and manage a harvest.</small></span></label>
        <label><input type="radio" name="role" checked={role === 'farmer'} onChange={() => setRole('farmer')} /><Icon name="leaf" /><span><strong>Farmer</strong><small>Manage plants, updates and harvests.</small></span></label>
      </fieldset>
      <a className="button" href={role === 'member' && destination ? `#/member/${destination}` : `#/${role}`}>Login as {role} <Icon name="arrow" size={18} /></a>
    </section>
  </main></>
}

export function PublicMarketplace() {
  return <><Header /><main id="main-content" className="wrap section public-market">
    <p className="eyebrow accent">FICTIONAL FARM CATALOGUE</p>
    <h1>Public marketplace</h1>
    <p>Browse sample products from independent demo farms. Prices and availability are illustrative.</p>
    <ProductCatalog />
    <section className="market-details">
      <h2>From the farm to your table</h2>
      <p>The marketplace concept includes seasonal farm boxes, gift collections and institutional orders for schools and local businesses. In a future service, farms could offer home delivery or collection at the farm.</p>
      <div className="actions"><a className="button secondary" href="#/story/marketplace">Back to the marketplace story</a><a className="button" href="#/member/marketplace">Try the simulated member cart</a></div>
    </section>
  </main><PublicFooter /></>
}

export function PublicFooter() {
  return <footer className="public-footer wrap"><Brand /><span>Tatweer Hackathon · Community Track</span></footer>
}
