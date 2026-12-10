import { useState, type ReactNode } from 'react'
import { Brand, Icon } from '../components/UI'
import type { Role } from '../data/demo'

export const navigation = {
  member: [
    ['overview', 'Overview', 'grid'], ['memberships', 'My memberships', 'palm'], ['catalog', 'Plant catalog', 'leaf'],
    ['passport', 'Plant passports', 'leaf'], ['harvest', 'My harvest', 'basket'], ['marketplace', 'Marketplace', 'basket'],
    ['orders', 'My orders', 'basket'], ['experiences', 'Farm experiences', 'calendar'], ['club', 'Community club', 'group'],
    ['impact', 'My impact', 'heart'],
  ],
  farmer: [
    ['overview', 'Overview', 'grid'], ['plants', 'Plants & palms', 'palm'], ['members', 'Members', 'group'],
    ['updates', 'Farm updates', 'leaf'], ['harvest', 'Harvest management', 'basket'], ['products', 'Products', 'basket'],
    ['orders', 'Orders', 'basket'], ['experiences', 'Experiences', 'calendar'], ['revenue', 'Revenue', 'sun'],
  ],
}

export function Portal({ role, page, notice, children }: { role: Role; page: string; notice: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return <div className="portal">
    <aside className="sidebar">
      <div className="sidebar-brand"><Brand /><button type="button" className="icon-button mobile-menu" aria-label="Toggle portal navigation" aria-expanded={open} aria-controls="portal-nav" onClick={() => setOpen(!open)}><Icon name="menu" /></button></div>
      <nav className={open ? 'side-nav expanded' : 'side-nav'} id="portal-nav" aria-label={`${role} navigation`}>
        <p className="eyebrow">{role} portal</p>
        {navigation[role].map(([id, label, icon]) => <a key={id} href={`#/${role}/${id}`} aria-current={id === page ? 'page' : undefined} onClick={() => setOpen(false)}><Icon name={icon} size={18} /> {label}</a>)}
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
