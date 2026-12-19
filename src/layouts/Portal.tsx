import { useState, type ReactNode } from 'react'
import { Feedback, ShareDevice } from '../components/Account'
import { ArtBadge, Brand, Icon, type ArtName } from '../components/UI'
import { TourButton, usePortalTour } from '../components/tours'
import type { Role } from '../data/demo'
import type { Demo } from '../data/useDemo'

const memberGroups = [
  { title: 'My Oasis', links: [['overview', 'Overview', 'grid'], ['memberships', 'My Membership', 'palm'], ['projects', 'My Farm Projects', 'leaf']] },
  { title: 'My Harvest', links: [['harvest', 'My Harvest', 'basket'], ['impact', 'My Impact', 'heart']] },
  { title: 'Explore', links: [['farms', 'Explore Farms', 'sun'], ['catalog', 'Project Catalog', 'leaf']] },
  { title: 'Community', links: [['experiences', 'Farm Visits', 'calendar'], ['events', 'Events and Tastings', 'sun'], ['club', 'Community Voting', 'group']] },
  { title: 'Account', links: [['orders', 'My Orders', 'basket'], ['settings', 'Settings', 'grid']] },
]

const farmerLinks = [
  ['overview', 'Overview', 'grid'], ['farm', 'My Farm', 'building'], ['members', 'Members', 'group'],
  ['harvest', 'Harvest & Giving', 'basket'], ['experiences', 'Farm Visits', 'calendar'],
  ['products', 'Products', 'fruit'], ['orders', 'Orders', 'receipt'],
]

export const navigation = {
  member: [...memberGroups.flatMap(group => group.links), ['passport', 'Farm Passport', 'leaf']],
  farmer: farmerLinks,
}

export function Portal({ role, page, demo, children }: { role: Role; page: string; demo: Demo; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const { notice, session } = demo
  const sandbox = session?.workspace.kind === 'demo'
  const tour = usePortalTour(role, sandbox, setOpen)
  const expires = session?.workspace.expiresAt ? new Date(session.workspace.expiresAt).toLocaleDateString('en-AE', { day: 'numeric', month: 'short' }) : undefined
  function switchRole() {
    const next = demo.switchRole()
    if (next) window.location.hash = `#/${next}`
  }
  const navLink = ([id, label, icon]: string[]) => <a key={id} href={`#/${role}/${id}`}
    aria-current={id === page || role === 'member' && page === 'passport' && id === 'projects' ? 'page' : undefined} onClick={() => setOpen(false)}><Icon name={icon} size={18} /> {label}</a>
  return <div className={`portal ${role}-portal`}>
    <aside className="sidebar">
      <div className="sidebar-brand"><Brand light /><button type="button" className="icon-button mobile-menu" aria-label="Toggle portal navigation" aria-expanded={open} aria-controls="portal-nav" onClick={() => setOpen(!open)}><Icon name="menu" /></button></div>
      <nav className={open ? 'side-nav expanded' : 'side-nav'} id="portal-nav" aria-label={`${role} navigation`}>
        {role === 'farmer' ? farmerLinks.map(navLink) : memberGroups.map(group => <div className="side-group" key={group.title}>
          <p className="eyebrow">{group.title}</p>{group.links.map(navLink)}
        </div>)}
        {role === 'member' && <a className="public-market-link" href="#/marketplace">Public marketplace <Icon name="arrow" size={13} /></a>}
        {sandbox && session?.counterpart ? <button type="button" className="switch-role" onClick={switchRole}>Switch to {session.counterpart.role} <Icon name="arrow" size={16} /></button>
          : <a className="switch-role" href="#/login">Account <Icon name="arrow" size={16} /></a>}
        <button type="button" className="sign-out" onClick={() => { void demo.signOut().then(() => { window.location.hash = '#/login' }) }}>Sign out</button>
      </nav>
    </aside>
    <main className="portal-main" id="main-content">
      <div className="portal-top"><span>LIWA OASIS · <bdi>{session?.user.name}</bdi></span>
        <div className="portal-session">
          <span className={`badge ${sandbox ? '' : 'live'}`} title={sandbox ? 'A private sandbox with fictional farms. Changes are saved on the server.' : 'Real accounts on the Liwa Roots network.'}>
            {sandbox ? `Demo sandbox${expires ? ` · until ${expires}` : ''}` : 'Live network'}</span>
          <TourButton onClick={tour.restart} text="Tour" label={`Take a tour of the ${role} portal`} />
          <ShareDevice demo={demo} />
        </div>
      </div>
      {notice && <p className="notice" role="status">{notice}</p>}
      {children}
      <Feedback demo={demo} page={page} />
    </main>
    {tour.view}
  </div>
}

/** Titles can be names people wrote themselves, so they are isolated: Arabic with a Latin ID keeps its own order. */
export function PageHeading({ title, description, action }: { title: string; description: string; action?: ReactNode }) {
  return <header className="page-heading"><div><h1><bdi>{title}</bdi></h1><p>{description}</p></div>{action}</header>
}

export function Stats({ values }: { values: [string | number, string][] }) {
  return <div className="stats">{values.map(([value, label]) => <div className="stat" key={label}><strong>{value}</strong><span>{label}</span></div>)}</div>
}

export function Tile({ title, meta, detail, icon, art, children }: { title: string; meta?: string; detail?: string; icon?: string; art?: ArtName; children?: ReactNode }) {
  return <article className="tile">
    {(icon || art) && <ArtBadge icon={icon} name={art} />}
    {meta && <p className="tile-meta">{meta}</p>}
    <h2><bdi>{title}</bdi></h2>{detail && <p>{detail}</p>}{children}
  </article>
}
