import { Fragment, useState } from 'react'
import { Dialog, Select } from '../components/UI'
import { FarmerVisits } from '../components/Experiences'
import { FarmHarvest } from '../components/FarmHarvest'
import { HarvestRequests } from '../components/farmer/HarvestRequests'
import { Donations } from '../components/farmer/Donations'
import { FarmerMap, FarmProjects } from '../components/farmer/Projects'
import { FarmOrders, FarmProducts } from '../components/farmer/Commerce'
import { FarmAnalytics, FarmOverview, FarmSettings } from '../components/farmer/Overview'
import { farmData } from '../data/farm'
import type { Demo } from '../data/useDemo'
import { PageHeading } from '../layouts/Portal'
import '../styles/farmer.css'

export const farmerRedirects = new Map([
  ['plants', '#/farmer/farm'], ['map', '#/farmer/farm/map'], ['updates', '#/farmer/farm/updates'],
  ['education', '#/farmer/members'], ['donations', '#/farmer/harvest/giving'], ['events', '#/farmer/experiences'],
])

type FarmView = { demo: Demo; farm: string }

function SectionLinks({ links }: { links: { href: string; label: string; active: boolean }[] }) {
  return <nav className="farmer-section-links" aria-label="Page sections">{links.map(link =>
    <a key={link.href} href={link.href} aria-current={link.active ? 'page' : undefined}>{link.label}</a>)}</nav>
}

function FarmUpdates({ demo, farm }: { demo: Demo; farm: string }) {
  const [open, setOpen] = useState(false)
  const updates = demo.updates.filter(item => item.farm === farm)
  return <><div className="farmer-section-heading"><h2>Care updates</h2>
      <button className="button secondary small" onClick={() => setOpen(true)}>Write update</button></div>
    {updates.length ? <ul className="farmer-list">{updates.map((item, index) => <li key={item.id ?? index}>
      <div><strong dir="auto">{item.title}</strong><p dir="auto">{item.message}</p></div>
    </li>)}</ul> : <p>No care updates for this farm yet.</p>}
    {open && <Dialog title="Write a farm update" close={() => setOpen(false)}><form className="form-stack" onSubmit={async event => {
      event.preventDefault()
      const values = new FormData(event.currentTarget)
      const title = String(values.get('title')).trim()
      const message = String(values.get('message')).trim()
      if (!title || !message) return
      if (await demo.act.publishUpdate(farm, title, message)) setOpen(false)
    }}>
      <label className="field">Title<input name="title" maxLength={70} required dir="auto" /></label>
      <label className="field">Growing note<textarea name="message" maxLength={260} rows={4} required dir="auto" /></label>
      <button className="button">Publish update</button>
    </form></Dialog>}
  </>
}

function FarmMembers({ demo, farm }: FarmView) {
  const { family, education, projects } = farmData(demo, farm)
  return <><PageHeading title="Members" description="Two ways to take part in the life of the farm." />
    <div className="member-columns">
      <section className="farmer-programme"><h2>Family Membership</h2><p>Households taking part in farm projects and sharing their harvest.</p>
        {family.length ? <ul className="farmer-list">{family.map(item => <li key={item.id}><div><strong><bdi>{item.name}</bdi> · {item.cycle}</strong>
          <p>{item.plants.length ? projects.filter(project => item.plants.includes(project.id)).map((project, index) =>
            <Fragment key={project.id}>{index > 0 && ' · '}<bdi>{item.projectNames?.[project.id] ?? project.name}</bdi></Fragment>) :
            item.planting ? `${item.planting.crop} · Planting planned` : 'Family access included'}</p></div></li>)}</ul> :
          <p className="hint">No Family memberships for this farm yet.</p>}
      </section>
      <section className="farmer-programme"><h2>Education Membership</h2><p>Groups taking part in guided visits and agricultural learning.</p>
        {education.length ? <ul className="farmer-list">{education.map(item => <li key={item.id}><strong><bdi>{item.name}</bdi></strong></li>)}</ul> :
          <p className="hint">No Education groups enrolled at this farm yet.</p>}
        <a className="text-link" href="#/farmer/experiences">Review farm visits →</a>
      </section>
    </div>
  </>
}

function MyFarm({ demo, farm, view }: FarmView & { view?: string }) {
  const sections = [
    { href: '#/farmer/farm', label: 'Projects', active: view !== 'map' && view !== 'updates' },
    { href: '#/farmer/farm/map', label: 'Farm map', active: view === 'map' },
    { href: '#/farmer/farm/updates', label: 'Care updates', active: view === 'updates' },
  ]
  return <><PageHeading title="My Farm" description={`Projects, growing areas and care notes at ${farm}.`} />
    <SectionLinks links={sections} />
    {view === 'map' ? <FarmerMap demo={demo} farm={farm} /> : view === 'updates' ? <FarmUpdates demo={demo} farm={farm} /> :
      <FarmProjects demo={demo} farm={farm} />}
  </>
}

function HarvestAndGiving({ demo, farm, view }: FarmView & { view?: string }) {
  const sections = [
    { href: '#/farmer/harvest', label: 'Member requests', active: view !== 'giving' && view !== 'batches' },
    { href: '#/farmer/harvest/giving', label: 'Donation coordination', active: view === 'giving' },
    { href: '#/farmer/harvest/batches', label: 'Farm batches', active: view === 'batches' },
  ]
  return <><PageHeading title="Harvest & Giving" description="Fulfil family shares and coordinate donated produce independently." />
    <SectionLinks links={sections} />
    {view === 'giving' ? <Donations demo={demo} farm={farm} /> : view === 'batches' ? <FarmHarvest demo={demo} farm={farm} /> :
      <HarvestRequests demo={demo} farm={farm} />}
  </>
}

export function Farmer({ page, view, demo }: { page: string; view?: string; demo: Demo }) {
  const farms = demo.farms.filter(item => item.manageable).map(item => item.name)
  const [selected, setFarm] = useState(farms[0])
  const farm = farms.includes(selected) ? selected : farms[0]
  if (!farm) return <PageHeading title="No farm yet" description="This account is not linked to a farm. Sign up as a farmer with the invite code to add your farm." />
  let content
  switch (page) {
    case 'farm': content = <MyFarm demo={demo} farm={farm} view={view} />; break
    case 'members': content = <FarmMembers demo={demo} farm={farm} />; break
    case 'harvest': content = <HarvestAndGiving demo={demo} farm={farm} view={view} />; break
    case 'experiences': content = <FarmerVisits demo={demo} farm={farm} />; break
    case 'products': content = <FarmProducts demo={demo} farm={farm} />; break
    case 'orders': content = <FarmOrders demo={demo} farm={farm} />; break
    case 'revenue': case 'impact': case 'reports': content = <FarmAnalytics demo={demo} farm={farm} view={page} />; break
    case 'settings': content = <FarmSettings demo={demo} farm={farm} />; break
    default: content = <FarmOverview demo={demo} farm={farm} />
  }
  return <>{farms.length > 1 && <div className="filters farm-filter"><Select label="Demo farm" value={farm} options={farms} change={setFarm} /></div>}
    <div key={`${farm}-${page}-${view ?? ''}`}>{content}</div>
  </>
}
