import { useState, type ReactNode } from 'react'
import { Brand, Icon } from '../components/UI'
import type { Role } from '../data/demo'

const memberGroups = [
  { title: 'My Oasis', links: [['overview', 'Overview', 'grid'], ['memberships', 'My Membership', 'palm'], ['projects', 'My Farm Projects', 'leaf']] },
  { title: 'My Harvest', links: [['harvest', 'My Harvest', 'basket'], ['impact', 'My Impact', 'heart']] },
  { title: 'Explore', links: [['farms', 'Explore Farms', 'sun'], ['catalog', 'Project Catalog', 'leaf']] },
  { title: 'Community', links: [['experiences', 'Farm Visits', 'calendar'], ['events', 'Events and Tastings', 'sun'], ['club', 'Community Voting', 'group']] },
  { title: 'Account', links: [['orders', 'My Orders', 'basket'], ['settings', 'Settings', 'grid']] },
]

const farmerGroups = [
  { title: 'Farm management', links: [['overview', 'Overview', 'grid'], ['farm', 'My Farm', 'building'], ['plants', 'Farm Projects', 'leaf'], ['map', 'Farm Map', 'sun']] },
  { title: 'Memberships', links: [['members', 'Family Members', 'group'], ['education', 'Education Groups', 'building']] },
  { title: 'Production', links: [['harvest', 'Harvest Management', 'basket'], ['updates', 'Farm Updates', 'leaf']] },
  { title: 'Commerce', links: [['products', 'Products', 'basket'], ['orders', 'Orders', 'basket'], ['revenue', 'Revenue', 'sun']] },
  { title: 'Community', links: [['donations', 'Donations', 'heart'], ['experiences', 'Farm Visits', 'calendar'], ['events', 'Events and Tastings', 'sun']] },
  { title: 'Analytics', links: [['impact', 'Community Impact', 'heart'], ['reports', 'Reports', 'grid']] },
  { title: 'Account', links: [['settings', 'Settings', 'grid']] },
]

export const navigation = {
  member: [...memberGroups.flatMap(group => group.links), ['passport', 'Farm Passport', 'leaf']],
  farmer: farmerGroups.flatMap(group => group.links),
}

export function Portal({ role, page, notice, children }: { role: Role; page: string; notice: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const navLink = ([id, label, icon]: string[]) => <a key={id} href={`#/${role}/${id}`}
    aria-current={id === page || role === 'member' && page === 'passport' && id === 'projects' ? 'page' : undefined} onClick={() => setOpen(false)}><Icon name={icon} size={18} /> {label}</a>
  return <div className={`portal ${role}-portal`}>
    <aside className="sidebar">
      <div className="sidebar-brand"><Brand /><button type="button" className="icon-button mobile-menu" aria-label="Toggle portal navigation" aria-expanded={open} aria-controls="portal-nav" onClick={() => setOpen(!open)}><Icon name="menu" /></button></div>
      <nav className={open ? 'side-nav expanded' : 'side-nav'} id="portal-nav" aria-label={`${role} navigation`}>
        {(role === 'member' ? memberGroups : farmerGroups).map(group => <div className="side-group" key={group.title}>
          <p className="eyebrow">{group.title}</p>{group.links.map(navLink)}
        </div>)}
        {role === 'member' && <a className="public-market-link" href="#/marketplace">Public marketplace <Icon name="arrow" size={13} /></a>}
        <a className="switch-role" href="#/login">Switch demo role <Icon name="arrow" size={16} /></a>
      </nav>
    </aside>
    <main className="portal-main" id="main-content">
      <div className="portal-top"><span>LIWA OASIS</span><span className="badge">Fictional demo</span></div>
      {notice && <p className="notice" role="status">{notice}</p>}
      {children}
    </main>
  </div>
}

export function PageHeading({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return <header className="page-heading"><div><h1>{title}</h1><p>{description}</p></div>{action}</header>
}

export function Stats({ values }: { values: [string | number, string][] }) {
  return <div className="stats">{values.map(([value, label]) => <div className="stat" key={label}><strong>{value}</strong><span>{label}</span></div>)}</div>
}

export function Tile({ title, meta, detail, icon, children }: { title: string; meta?: string; detail?: string; icon?: string; children?: ReactNode }) {
  return <article className="tile">
    {icon && <span className="feature-icon"><Icon name={icon} size={21} /></span>}
    {meta && <p className="tile-meta">{meta}</p>}
    <h2>{title}</h2>{detail && <p>{detail}</p>}{children}
  </article>
}
