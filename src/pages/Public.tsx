import { useState } from 'react'
import { Brand, Icon } from '../components/UI'
import type { Role } from '../data/demo'

const offerings = [
  { icon: 'palm', title: 'Farm Memberships', text: 'Follow a palm, share in a seasonal crop or support a new planting. Make it a family tradition.', to: 'catalog' },
  { icon: 'basket', title: 'Local Marketplace', text: 'Discover dates, orchard fruit and small-batch goods from independent growers.', to: 'marketplace' },
  { icon: 'sun', title: 'Agrotourism', text: 'Walk the groves, meet the growers and learn what thrives in the desert.', to: 'experiences' },
  { icon: 'heart', title: 'Community Giving', text: 'Choose how much of your available harvest to set aside for community giving.', to: 'harvest' },
  { icon: 'group', title: 'Community Club', text: 'Join tastings, meet other members and vote on what you’d like farms to grow next.', to: 'club' },
  { icon: 'building', title: 'Corporate Partnerships', text: 'Explore gift memberships and opportunities for teams to support future plantings.', to: 'memberships' },
]

function Header() {
  return <header className="public-header"><div className="public-nav">
    <Brand />
    <nav aria-label="Main navigation"><a href="#/explore">Explore</a><a href="#/about">Our approach</a></nav>
    <a className="button small" href="#/login">Open demo <Icon name="arrow" size={16} /></a>
  </div></header>
}

export function Landing() {
  return <><Header /><main id="main-content">
    <section className="hero"><div className="hero-content">
      <p className="eyebrow"><span /> LIWA OASIS, ABU DHABI</p>
      <h1>Good things<br /> <em>grow together.</em></h1>
      <p>Get to know the farms of Liwa. Follow a plant from season to season, share in the harvest and meet the people who grow it.</p>
      <div className="actions"><a className="button light" href="#/login">Explore the demo <Icon name="arrow" size={18} /></a><a className="button glass" href="#/explore">Discover Liwa Roots</a></div>
    </div></section>
    <section className="section wrap" id="explore">
      <p className="eyebrow accent">FROM FARM TO COMMUNITY</p>
      <h2>Find your place in the oasis</h2>
      <div className="public-grid">{offerings.map(item => <a className="offer" href={`#/login/${item.to}`} key={item.to}>
        <span className="feature-icon"><Icon name={item.icon} /></span>
        <h3>{item.title}</h3><p>{item.text}</p><span className="offer-arrow"><Icon name="arrow" size={19} /></span>
      </a>)}</div>
    </section>
    <section className="approach" id="about"><div className="wrap"><p className="eyebrow">TATWEER HACKATHON · TRACK 2</p><h2>Closer to the people who grow our food</h2><p>Liwa Roots is an interactive concept for farm participation. The demo uses fictional farms and accounts. Harvest in a future program would depend on actual production.</p><a className="button light" href="#/login">Choose a demo role <Icon name="arrow" size={18} /></a></div></section>
  </main><footer className="public-footer wrap"><Brand /><span>Tatweer Hackathon · Community Track</span></footer></>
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
