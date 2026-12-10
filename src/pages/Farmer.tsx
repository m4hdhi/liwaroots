import { useState } from 'react'
import { Dialog, Select } from '../components/UI'
import { Experiences } from '../components/Experiences'
import { farms, plants, products, money } from '../data/demo'
import type { Demo } from '../data/useDemo'
import { PageHeading, Stats, Tile } from '../layouts/Portal'
import { Orders } from './Member'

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

function FarmHarvest({ demo, farm }: { demo: Demo; farm: string }) {
  const rows = plants.filter(plant => plant.farm === farm)
  const [id, setId] = useState<string>()
  const [weight, setWeight] = useState('')
  const [status, setStatus] = useState('Growing')
  return <><PageHeading title="Harvest management" description="Track simulated harvest weight, readiness and community allocation." />
    <div className="card-grid">{rows.map(plant => {
      const harvest = demo.harvests.find(item => item.plant === plant.id)
      const allocation = demo.allocations[plant.id]
      return <Tile title={plant.name} key={plant.id} icon={plant.icon} meta={plant.id}>
        <p>{harvest ? `${harvest.status} · ${harvest.kilos} kg` : 'Growing · No weight recorded'}</p>
        {allocation !== undefined && <p>{allocation}% allocated to community giving</p>}
        <button className="button secondary small" onClick={() => { setId(plant.id); setWeight(String(harvest?.kilos ?? 0)); setStatus(harvest?.status ?? 'Growing') }}>Edit {plant.name} harvest</button>
      </Tile>
    })}</div>
    {id && <Dialog title="Update simulated harvest" close={() => setId(undefined)}><form className="form-stack" onSubmit={event => {
      event.preventDefault()
      demo.setHarvests(previous => [...previous.filter(item => item.plant !== id), { plant: id, kilos: Number(weight), status }])
      demo.setNotice('Demo harvest updated.'); setId(undefined)
    }}>
      <label className="field">Harvest weight (kg)<input type="number" min="0" max="500" step="0.1" required value={weight} onChange={event => setWeight(event.target.value)} /></label>
      <Select label="Status" options={['Growing', 'Harvesting', 'Ready']} value={status} change={setStatus} />
      <button className="button">Save demo harvest</button>
    </form></Dialog>}
  </>
}

export function Farmer({ page, demo }: { page: string; demo: Demo }) {
  const [farm, setFarm] = useState(farms[0])
  const farmPlants = plants.filter(plant => plant.farm === farm)
  const members = demo.memberships.filter(item => !item.gift &&
    (item.planting?.farm === farm || item.plants.some(id => farmPlants.some(plant => plant.id === id))))
  const orders = demo.orders.filter(item => item.farm === farm)
  const revenue = orders.reduce((sum, order) => sum + order.total, 0)
  const ready = demo.harvests.filter(item => item.status === 'Ready' && farmPlants.some(plant => plant.id === item.plant))
  let content

  switch (page) {
    case 'plants':
      content = <><PageHeading title="Plants & palms" description="Browse crop records for the selected demo farm." />
        <div className="card-grid">{farmPlants.map(item => <Tile key={item.id} title={item.name} meta={`${item.id} · Planted ${item.year}`} detail={item.detail} icon={item.icon}><p>{members.filter(member => member.plants.includes(item.id)).length} demo memberships</p></Tile>)}</div></>
      break
    case 'members':
      content = <><PageHeading title="Members" description="Demo memberships connected to plants at this farm." />
        <div className="card-grid">{members.map(item => <Tile key={item.id} title={item.name} meta={`${item.plan} · ${item.cycle}`} detail={item.planting ? `${item.planting.crop} · Planting planned` : 'Demo household · Family access included'} icon="group" />)}</div>
        {!members.length && <p className="tile">No simulated plant memberships for this farm yet.</p>}</>
      break
    case 'updates': content = <FarmUpdates demo={demo} farm={farm} />; break
    case 'harvest': content = <FarmHarvest demo={demo} farm={farm} />; break
    case 'products':
      content = <><PageHeading title="Products" description="Demo marketplace listings for this farm." /><div className="card-grid">
        {products.filter(item => item.farm === farm).map(item => <Tile key={item.id} title={item.name} meta={item.category} detail={item.detail} icon={item.icon}><strong>{money(item.price)}</strong></Tile>)}
      </div></>
      break
    case 'orders': content = <Orders demo={demo} farm={farm} />; break
    case 'experiences': return <Experiences demo={demo} role="farmer" />
    case 'revenue':
      content = <><PageHeading title="Revenue" description="Illustrative marketplace totals from simulated orders at this farm." />
        <Stats values={[[money(revenue), 'Simulated order total'], [orders.length, 'Demo orders'], [members.length, 'Demo plant memberships']]} /></>
      break
    default:
      content = <><PageHeading title={farm} description="Review your crops, people and seasonal activity." />
        <div className="portal-banner"><p className="eyebrow">FARM OPERATIONS</p><h2>See what’s ready to share.</h2><p>Update harvest weights and review demo giving allocations.</p><a className="button light small" href="#/farmer/harvest">Manage harvest →</a></div>
        <Stats values={[[farmPlants.length, 'Plants tracked'], [members.length, 'Demo plant memberships'], [`${ready.reduce((sum, item) => sum + item.kilos, 0)} kg`, 'Ready harvest']]} />
        <div className="card-grid"><Tile title="Keep members in the loop" icon="leaf" detail="Share a growing note or a harvest update."><a className="text-link" href="#/farmer/updates">Open farm updates →</a></Tile><Tile title="Review marketplace orders" icon="basket" detail={`${orders.length} demo orders from the marketplace.`}><a className="text-link" href="#/farmer/orders">Open orders →</a></Tile></div></>
  }

  return <><div className="filters farm-filter"><Select label="Demo farm" value={farm} options={farms} change={setFarm} /></div>{content}</>
}
