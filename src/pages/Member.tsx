import { useState } from 'react'
import { Select } from '../components/UI'
import { Experiences } from '../components/Experiences'
import { Marketplace } from '../components/Marketplace'
import { Memberships } from '../components/member/Membership'
import { ExploreFarms, FarmPassport, MyProjects, ProjectCatalog } from '../components/member/Projects'
import { Overview, Settings } from '../components/member/Overview'
import { money } from '../data/demo'
import { memberProjects } from '../data/projects'
import type { Demo } from '../data/useDemo'
import { PageHeading, Stats, Tile } from '../layouts/Portal'
import '../styles/member.css'

const link = (page: string) => `#/member/${page}`
const kilos = (weight: number) => Number(weight.toFixed(2))

function HarvestAllocation({ demo, projectId }: { demo: Demo; projectId?: string }) {
  const owned = memberProjects(demo.memberships)
  const ready = demo.harvests.filter(item => item.status === 'Ready' && item.kilos > 0 && owned.some(({ project }) => project.id === item.plant))
  const [id, setId] = useState(projectId ?? ready[0]?.plant ?? '')
  const [deliveryChoice, setDeliveryChoice] = useState<Demo['fulfilment'][string]>()
  const harvest = ready.find(item => item.plant === id) ?? ready[0]
  const [split, setSplit] = useState<number>()
  const percent = split ?? (harvest ? demo.allocations[harvest.plant] : undefined) ?? 25
  const giving = harvest ? kilos(harvest.kilos * percent / 100) : 0
  const fulfilment = deliveryChoice ?? (harvest ? demo.fulfilment[harvest.plant] : undefined) ?? 'Farm collection'
  return <><PageHeading title="My Harvest" description="Choose how to share available produce from your Family projects."  />
    {harvest ? <div className="tile allocation">
      <label className="field">Available harvest<select value={harvest.plant} onChange={event => { setId(event.target.value); setSplit(undefined); setDeliveryChoice(undefined) }}>{ready.map(item => <option key={item.plant} value={item.plant}>{owned.find(({ project }) => project.id === item.plant)?.project.name} · {item.kilos} kg</option>)}</select></label>
      <Stats values={[[`${kilos(harvest.kilos - giving)} kg`, 'For your family'], [`${giving} kg`, 'For the community']]} />
      <label className="field">Community giving · {percent}%<input type="range" min="0" max="100" step="1" value={percent} onChange={event => setSplit(Number(event.target.value))} /></label>
      {percent < 100 && <Select label="Simulated fulfilment" value={fulfilment} options={['Home delivery', 'Farm collection']}
        change={value => setDeliveryChoice(value as Demo['fulfilment'][string])} />}
      <p className="hint giving-note">The farm coordinates direct food support or potential marketplace sales for farm sustainability and authorised charitable programmes. Members receive no financial returns.</p>
      <p className="hint">{demo.allocations[harvest.plant] !== undefined ? `Saved demo allocation · ${demo.allocations[harvest.plant]}% for community giving.` : 'Allocations are simulated and depend on available harvest.'}</p>
      <button className="button" onClick={() => { demo.setAllocations(previous => ({ ...previous, [harvest.plant]: percent }))
        demo.setFulfilment(previous => ({ ...previous, [harvest.plant]: fulfilment }))
        demo.setNotice(percent < 100 ? `Demo harvest allocation confirmed. ${fulfilment} selected.` : 'Demo harvest allocation confirmed.') }}>Confirm demo allocation</button>
    </div> : <p className="tile">There is no demo harvest ready for allocation yet.</p>}
  </>
}

export function Orders({ demo, farm }: { demo: Demo; farm?: string }) {
  const orders = demo.orders.filter(order => !farm || order.farm === farm)
  return <><PageHeading title={farm ? 'Orders' : 'My orders'} description={farm ? `Simulated marketplace orders for ${farm}.` : 'Review your simulated marketplace orders.'} />
    <div className="card-grid">{orders.map(order => <Tile key={order.id} title={order.farm} meta="Simulated order" icon="basket">
      {order.items.map(item => <p key={item.name}>{item.quantity} × {item.name}</p>)}<strong>{money(order.total)}</strong>
    </Tile>)}</div>{!orders.length && <p className="tile">No simulated orders for this farm yet.</p>}
  </>
}

function Club({ demo }: { demo: Demo }) {
  const ballots = [
    { title: 'What should we grow next?', options: ['Desert fig', 'Sweet lime', 'Pomegranate'], key: 'crop' },
    { title: 'What should we make next?', options: ['Date and honey gift box', 'Seasonal herb bundle', 'Orchard preserve'], key: 'product' },
  ] as const
  return <><PageHeading title="Community Voting" description="Events, tastings and voting are included with Family Membership." /><div className="card-grid">
    {ballots.map(ballot => <Tile key={ballot.key} title={ballot.title} icon={ballot.key === 'crop' ? 'leaf' : 'basket'}>
      <div className="actions">{ballot.options.map(item => <button key={item} className={`button small ${demo.votes[ballot.key] === item ? '' : 'secondary'}`}
        aria-pressed={demo.votes[ballot.key] === item} onClick={() => {
          demo.setVotes(previous => ({ ...previous, [ballot.key]: item }))
          demo.setNotice(`Demo vote saved for ${item}.`)
        }}>{item}</button>)}</div>
    </Tile>)}
    <Tile title="Meet at the orchard" detail="Browse the next tasting and community events." icon="calendar"><a className="text-link" href="#/member/events">View events and tastings →</a></Tile>
  </div></>
}

function Impact({ demo }: { demo: Demo }) {
  const giving = demo.harvests.reduce((sum, item) => sum + item.kilos * (demo.allocations[item.plant] ?? 0) / 100, 0)
  return <><PageHeading title="My Impact" description="A snapshot of your activity within the simulation." /><Stats values={[[`${kilos(giving)} kg`, 'Allocated to demo giving'], [demo.memberships.length, 'Demo memberships'], [Object.values(demo.bookings).filter(Boolean).length, 'Demo visits booked']]} />
    <a className="button secondary" href={link('harvest')}>Review harvest allocation</a></>
}

export function Member({ page, id, demo }: { page: string; id?: string; demo: Demo }) {
  switch (page) {
    case 'memberships': return <Memberships demo={demo} />
    case 'projects': return <MyProjects demo={demo} />
    case 'farms': return <ExploreFarms />
    case 'catalog': return <ProjectCatalog key={id} demo={demo} farmIndex={id} />
    case 'passport': return id ? <FarmPassport demo={demo} id={id} /> : <MyProjects demo={demo} />
    case 'harvest': return <HarvestAllocation key={id} demo={demo} projectId={id} />
    case 'marketplace': return <Marketplace demo={demo} onOrder={() => { window.location.hash = link('orders') }}
      heading={cart => <PageHeading title="Marketplace" description="Explore locally grown produce and pantry goods in AED demo prices." action={cart} />} />
    case 'orders': return <Orders demo={demo} />
    case 'experiences': return <Experiences demo={demo} role="member" view={id === 'education' ? 'education' : undefined} />
    case 'events': return <Experiences demo={demo} role="member" view="events" />
    case 'club': return <Club demo={demo} />
    case 'impact': return <Impact demo={demo} />
    case 'settings': return <Settings demo={demo} />
    default: return <Overview demo={demo} />
  }
}
