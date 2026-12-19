import { useState } from 'react'
import { Experiences } from '../components/Experiences'
import { HarvestHistory, Impact, MemberHarvestPage } from '../components/member/Harvest'
import { Memberships } from '../components/member/Membership'
import { ExploreFarms, FarmPassport, MyProjects, ProjectCatalog } from '../components/member/Projects'
import { Overview, Settings } from '../components/member/Overview'
import { money } from '../data/demo'
import type { Demo } from '../data/useDemo'
import { PageHeading, Tile } from '../layouts/Portal'
import { EmptyArt } from '../components/UI'
import '../styles/member.css'

export function Orders({ demo, farm }: { demo: Demo; farm?: string }) {
  const orders = demo.orders.filter(order => !farm || order.farm === farm)
  return <><PageHeading title={farm ? 'Orders' : 'My orders'} description={farm ? `Marketplace orders for ${farm}.` : 'Review your marketplace orders and track harvest fulfilment. Payment is arranged with the farm at collection or delivery.'} />
    <div className="card-grid">{orders.map(order => <Tile key={order.id} title={order.farm} meta={`Order ${order.id} · ${order.status ?? 'Pending'}${order.fulfilment ? ` · ${order.fulfilment}` : ''}`} icon="basket">
      {order.items.map(item => <p key={item.name}>{item.quantity} × {item.name}</p>)}<strong>{money(order.total)}</strong>
      {order.address && <p className="hint">Deliver to · <bdi>{order.address}</bdi></p>}
    </Tile>)}</div>{!orders.length && <EmptyArt name="dates" title="No orders yet"><a className="text-link" href="#/marketplace">Browse the marketplace →</a></EmptyArt>}
    {!farm && <HarvestHistory demo={demo} />}
  </>
}

function Club({ demo }: { demo: Demo }) {
  const ballots = [
    { title: 'What should we grow next?', options: ['Desert fig', 'Sweet lime', 'Pomegranate'], key: 'crop' },
    { title: 'What should we make next?', options: ['Date and honey gift box', 'Seasonal herb bundle', 'Orchard preserve'], key: 'product' },
  ] as const
  return <><PageHeading title="Community Voting" description="Events, tastings and voting are included with Family Membership." /><div className="card-grid">
    {ballots.map(ballot => <Tile key={ballot.key} title={ballot.title} art={ballot.key === 'crop' ? 'seedling' : 'honey'}>
      <div className="actions">{ballot.options.map(item => <button key={item} className={`button small ${demo.votes[ballot.key] === item ? '' : 'secondary'}`}
        aria-pressed={demo.votes[ballot.key] === item} onClick={() => void demo.act.vote(ballot.key, item)}>
        {item} · {demo.tallies[ballot.key]?.[item] ?? 0}</button>)}</div>
      <p className="hint">Vote counts from members of this {demo.isDemo ? 'demo sandbox' : 'network'}.</p>
    </Tile>)}
    <Tile title="Meet at the orchard" detail="Browse the next tasting and community events." icon="calendar"><a className="text-link" href="#/member/events">View events and tastings →</a></Tile>
  </div></>
}

export function Member({ page, id, demo }: { page: string; id?: string; demo: Demo }) {
  switch (page) {
    case 'memberships': return <Memberships demo={demo} />
    case 'projects': return <MyProjects demo={demo} />
    case 'farms': return <ExploreFarms demo={demo} />
    case 'catalog': return <ProjectCatalog key={id} demo={demo} farmIndex={id} />
    case 'passport': return id ? <FarmPassport demo={demo} id={id} /> : <MyProjects demo={demo} />
    case 'harvest': return <MemberHarvestPage key={id} demo={demo} selection={id} />
    case 'orders': return <Orders demo={demo} />
    case 'experiences': return <Experiences demo={demo} role="member" view={id === 'education' ? 'education' : undefined} />
    case 'events': return <Experiences demo={demo} role="member" view="events" />
    case 'club': return <Club demo={demo} />
    case 'impact': return <Impact demo={demo} />
    case 'settings': return <Settings demo={demo} />
    default: return <Overview demo={demo} />
  }
}
