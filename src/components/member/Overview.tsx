import { useState } from 'react'
import { guestCount } from '../../data/demo'
import { harvestForMember, harvestTotals, weight } from '../../data/harvest'
import { memberProjects, projectName } from '../../data/projects'
import type { Demo } from '../../data/useDemo'
import { Art, ArtBadge, Icon } from '../UI'
import { StoryImage } from '../story/StoryImage'
import { PageHeading } from '../../layouts/Portal'
import { ProjectCard } from './Projects'

export function Overview({ demo }: { demo: Demo }) {
  const owned = memberProjects(demo.memberships, demo.catalogue)
  const totals = harvestTotals(harvestForMember(demo.harvests, demo.memberships, demo.catalogue).map(({ batch }) => batch))
  const bookings = demo.experiences.filter(item => demo.bookings[item.id] && demo.visitStatuses[item.id] !== 'Completed')
  const updates = demo.updates.filter(item => owned.some(({ project }) => project.farm === item.farm))
  const active = demo.memberships.filter(item => !item.gift)
  return <>
    <header className="member-hero">
      <StoryImage file="membership-family.webp" alt="A family walking through a date palm grove" className="member-hero-photo" />
      <div className="member-hero-copy"><p className="eyebrow">MY OASIS</p><h1>Welcome, {demo.displayName}.</h1>
        <p>See what is growing and what you can share from this season’s harvest.</p>
        <a className="button light small" href="#/member/projects">My Farm Projects <Icon name="arrow" size={16} /></a>
      </div>
    </header>
    <div className="member-quick">
      <a href="#/member/memberships" className="tone-leaf"><ArtBadge name="palm" size={52} /><strong>{active.length} active</strong><span>{[...new Set(active.map(item => item.programme ?? 'Family'))].join(' & ')} Membership</span></a>
      <a href="#/member/harvest" className="tone-date"><ArtBadge name="dates" size={52} /><strong>{weight(totals.available)}</strong><span>Available harvest</span></a>
      <a href="#/member/impact" className="tone-pom"><ArtBadge name="gift" size={52} /><strong>{weight(totals.giving)}</strong><span>Allocated to giving</span></a>
      <a href="#/member/experiences" className="tone-sky"><ArtBadge name="calendar" size={52} /><strong>{bookings.length}</strong><span>Upcoming bookings</span></a>
    </div>
    <section className="member-section">
      <div className="member-section-heading"><h2>My Farm Projects</h2><a className="text-link" href="#/member/projects">View all projects →</a></div>
      <div className="project-grid overview-projects">{owned.slice(0, 3).map(({ project, membership }) => <ProjectCard key={`${membership.id}-${project.id}`} project={project} name={projectName(project, membership)}>
        <div className="project-progress"><span>Seasonal progress</span><progress max={4} value={project.stage} aria-label={`Seasonal stage for ${project.name}`} /></div>
        <a className="text-link" href={`#/member/passport/${project.id}`}>Open farm passport →</a>
      </ProjectCard>)}</div>
    </section>
    <div className="member-columns member-section">
      <section><h2>Recent farm updates</h2><ul className="member-timeline">{updates.slice(0, 3).map((item, index) =>
        <li key={index}><p className="eyebrow accent">{item.farm}</p><b dir="auto">{item.title}</b><p dir="auto">{item.message}</p></li>)}</ul></section>
      <section className="member-agenda">
        <Art name="calendar" size={96} className="agenda-art" />
        <h2>Upcoming visits</h2>
        {bookings.length ? <ul className="member-timeline">{bookings.map(item => <li key={item.id}><b>{item.name}</b><p>{item.date} · {guestCount(demo.bookings[item.id])} · {demo.visitStatuses[item.id] ?? 'Requested'}</p></li>)}</ul> : <p>No bookings yet. Guided visits can be reserved in advance.</p>}
        <a className="text-link" href="#/member/experiences">Browse farm visits →</a>
        <h3>Community invitation</h3><p>Winter orchard tasting · 9 Jan 2027</p>
        <a className="text-link" href="#/member/events">Explore events and tastings →</a>
      </section>
    </div>
  </>
}

export function Settings({ demo }: { demo: Demo }) {
  const [name, setName] = useState(demo.displayName)
  return <><PageHeading title="Settings" description="Personalise the name shown on your account. Changes are saved to the server." />
    <form className="tile form-stack member-settings" onSubmit={event => {
      event.preventDefault()
      void demo.act.rename(name.trim() || demo.displayName)
    }}>
      <label className="field">Display name<input value={name} maxLength={32} onChange={event => setName(event.target.value)} /></label>
      <button className="button">Save settings</button>
    </form>
  </>
}
