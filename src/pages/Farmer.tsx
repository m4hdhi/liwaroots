import { useState } from 'react'
import { Dialog, Select } from '../components/UI'
import { Experiences } from '../components/Experiences'
import { FarmHarvest } from '../components/FarmHarvest'
import { Donations } from '../components/farmer/Donations'
import { FarmerMap, FarmProjects } from '../components/farmer/Projects'
import { FarmOrders, FarmProducts } from '../components/farmer/Commerce'
import { FarmAnalytics, FarmOverview, FarmSettings } from '../components/farmer/Overview'
import { farms } from '../data/demo'
import { farmData } from '../data/farm'
import type { Demo } from '../data/useDemo'
import { PageHeading, Tile } from '../layouts/Portal'
import '../styles/farmer.css'

function FarmUpdates({ demo, farm }: { demo: Demo; farm: string }) {
  const [open, setOpen] = useState(false)
  return <><PageHeading title="Farm updates" description={`Share fictional growing notes from ${farm}.`} action={<button className="button" onClick={() => setOpen(true)}>Write demo update</button>} />
    <div className="card-grid">{demo.updates.filter(item => item.farm === farm).map((item, index) => <Tile key={index} title={item.title} detail={item.message} icon="leaf" />)}</div>
    {open && <Dialog title="Write a demo farm update" close={() => setOpen(false)}><form className="form-stack" onSubmit={event => {
      event.preventDefault()
      const values = new FormData(event.currentTarget)
      const title = String(values.get('title')).trim()
      const message = String(values.get('message')).trim()
      if (!title || !message) return
      demo.setUpdates(previous => [{ farm, title, message }, ...previous])
      demo.setNotice('Demo farm update published.'); setOpen(false)
    }}>
      <label className="field">Title<input name="title" maxLength={70} required /></label>
      <label className="field">Growing note<textarea name="message" maxLength={260} rows={4} required /></label>
      <button className="button">Publish demo update</button>
    </form></Dialog>}
  </>
}

function FarmMembers({ demo, farm, education }: { demo: Demo; farm: string; education: boolean }) {
  const data = farmData(demo, farm)
  const members = education ? data.education : data.family
  return <><PageHeading title={education ? 'Education Groups' : 'Family Members'} description={education ?
    'Education memberships are for guided visits and agricultural learning.' : 'Family memberships are linked to projects and simulated harvest participation.'} />
    {!members.length && <p className="tile">No {education ? 'education groups' : 'family memberships'} enrolled at this demo farm yet.</p>}
    <div className="card-grid">{members.map(item => <Tile key={item.id} title={item.name} icon={education ? 'building' : 'group'}
      meta={education ? 'Education Membership' : `Family Membership · ${item.cycle}`}>
      {education ? <a className="text-link" href="#/farmer/experiences">Review scheduled visits →</a> :
        <p>{data.projects.filter(project => item.plants.includes(project.id)).map(project => item.projectNames?.[project.id] ?? project.name).join(' · ') ||
          (item.planting ? `${item.planting.crop} · Planting planned` : 'Family access included')}</p>}
    </Tile>)}</div>
  </>
}

export function Farmer({ page, demo }: { page: string; demo: Demo }) {
  const [farm, setFarm] = useState(farms[0])
  let content
  switch (page) {
    case 'farm': content = <FarmOverview demo={demo} farm={farm} profile />; break
    case 'plants': content = <FarmProjects demo={demo} farm={farm} />; break
    case 'map': content = <FarmerMap demo={demo} farm={farm} />; break
    case 'members': case 'education': content = <FarmMembers demo={demo} farm={farm} education={page === 'education'} />; break
    case 'updates': content = <FarmUpdates demo={demo} farm={farm} />; break
    case 'harvest': content = <FarmHarvest demo={demo} farm={farm} />; break
    case 'donations': content = <Donations demo={demo} farm={farm} />; break
    case 'products': content = <FarmProducts demo={demo} farm={farm} />; break
    case 'orders': content = <FarmOrders demo={demo} farm={farm} />; break
    case 'experiences': case 'events': content = <Experiences demo={demo} role="farmer" farm={farm} view={page === 'events' ? 'events' : undefined} />; break
    case 'revenue': case 'impact': case 'reports': content = <FarmAnalytics demo={demo} farm={farm} view={page} />; break
    case 'settings': content = <FarmSettings demo={demo} farm={farm} />; break
    default: content = <FarmOverview demo={demo} farm={farm} />
  }
  return <><div className="filters farm-filter"><Select label="Demo farm" value={farm} options={farms} change={setFarm} /></div>
    <div key={`${farm}-${page}`}>{content}</div>
  </>
}
