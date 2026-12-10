import { farmData, farmProfiles } from '../../data/farm'
import { money } from '../../data/demo'
import { weight } from '../../data/harvest'
import type { Demo } from '../../data/useDemo'
import { PageHeading, Stats } from '../../layouts/Portal'
import { Icon } from '../UI'
import { StoryImage } from '../story/StoryImage'

export function FarmOverview({ demo, farm, profile = false }: { demo: Demo; farm: string; profile?: boolean }) {
  const data = farmData(demo, farm)
  const { photo, alt, description } = farmProfiles[farm]
  const latest = demo.updates.filter(item => item.farm === farm).slice(0, 3)
  const delivery = data.pending.filter(batch => batch.allocation.fulfilment === 'Home delivery').length
  const collection = data.pending.filter(batch => batch.allocation.fulfilment === 'Farm collection').length
  const awaiting = data.donationGrams('Allocated') + data.donationGrams('Processing')
  return <>
    <header className="member-hero">
      <StoryImage file={photo} alt={alt} className="member-hero-photo" />
      <div className="member-hero-copy"><p className="eyebrow">{profile ? 'MY FARM · FICTIONAL FARM PROFILE' : 'FARM OPERATIONS · LIWA OASIS'}</p>
        <h1>{profile ? 'My Farm' : farm}</h1>
        {profile && <p><strong>{farm}</strong></p>}
        <p>{demo.farmSettings[farm]?.description || description}</p>
        <a className="button light small" href={profile ? '#/farmer/settings' : '#/farmer/harvest'}>{profile ? 'Edit demo farm profile' : 'Manage harvest'} <Icon name="arrow" size={16} /></a>
      </div>
    </header>
    {profile ? <section className="member-section">
      <h2>Production areas</h2>
      <ul className="member-timeline">{[...new Set(data.projects.map(project => project.location))].map(location =>
        <li key={location}><b>{location}</b><p>{data.projects.filter(project => project.location === location).map(project => project.name).join(', ')}</p></li>)}</ul>
      {demo.farmSettings[farm]?.contact && <p>{demo.farmSettings[farm].contact}</p>}
      <a className="text-link" href="#/farmer/map">Open farm map →</a>
    </section> : <>
      <div className="member-quick farmer-metrics">
        <a href="#/farmer/members"><Icon name="group" /><strong>{data.family.length + data.education.length}</strong><span>Active demo memberships</span></a>
        <a href="#/farmer/plants"><Icon name="leaf" /><strong>{data.projects.length}</strong><span>Farm projects</span></a>
        <a href="#/farmer/harvest"><Icon name="basket" /><strong>{data.available}</strong><span>Available harvest</span></a>
        <a href="#/farmer/harvest"><Icon name="grid" /><strong>{collection} / {delivery}</strong><span>Pending collection / delivery</span></a>
        <a href="#/farmer/donations"><Icon name="heart" /><strong>{weight(awaiting)}</strong><span>Donated produce awaiting distribution</span></a>
        <a href="#/farmer/experiences"><Icon name="calendar" /><strong>{data.upcoming.length}</strong><span>Upcoming booked visits</span></a>
        <a href="#/farmer/revenue"><Icon name="sun" /><strong>{money(data.revenue.memberships + data.revenue.sales + data.revenue.experiences)}</strong><span>Illustrative revenue</span></a>
      </div>
      <div className="member-columns member-section">
        <section><h2>Recent activity</h2>
          <ul className="member-timeline">{latest.map((item, index) => <li key={index}><b>{item.title}</b><p>{item.message}</p></li>)}
            {data.batches.filter(batch => batch.allocation).slice(-2).map(batch => <li key={batch.id}><b>{batch.id}</b><p>Harvest request · {batch.status}</p></li>)}</ul>
          {!latest.length && <a className="text-link" href="#/farmer/updates">Write a farm update →</a>}
        </section>
        <section className="member-agenda"><h2>Needs attention</h2>
          <ul className="member-timeline">
            <li><a className="text-link" href="#/farmer/harvest">{data.pending.length} harvest requests →</a></li>
            <li><a className="text-link" href="#/farmer/donations">{data.donations.filter(item => item.donation.status !== 'Completed').length} donation batches →</a></li>
            <li><a className="text-link" href="#/farmer/orders">{data.orders.filter(order => order.status !== 'Completed').length} marketplace orders →</a></li>
          </ul>
          <h3>Upcoming farm visits</h3>
          {data.upcoming.length ? <ul className="member-timeline">{data.upcoming.map(visit => <li key={visit.id}>
            <b>{visit.name}</b><p>{visit.date} · {demo.bookings[visit.id]} guests · {demo.visitStatuses[visit.id] ?? 'Requested'}</p>
          </li>)}</ul> : <p>No upcoming demo bookings for this farm.</p>}
          <a className="text-link" href="#/farmer/experiences">Manage farm visits →</a>
        </section>
      </div>
    </>}
  </>
}

export function FarmSettings({ demo, farm }: { demo: Demo; farm: string }) {
  return <><PageHeading title="Settings" description={`Update the fictional operating profile for ${farm}.`} />
    <form className="tile form-stack member-settings" onSubmit={event => {
      event.preventDefault()
      const fields = new FormData(event.currentTarget)
      demo.setFarmSettings(previous => ({ ...previous, [farm]: {
        description: String(fields.get('description') ?? '').trim(), contact: String(fields.get('note') ?? '').trim(),
      } }))
      demo.setNotice('Demo farm profile saved.')
    }}>
      <label className="field">Farm description<textarea name="description" maxLength={230} rows={4}
        defaultValue={demo.farmSettings[farm]?.description ?? farmProfiles[farm].description} /></label>
      <label className="field">Fictional operations note<textarea name="note" maxLength={140} rows={2} defaultValue={demo.farmSettings[farm]?.contact} /></label>
      <button className="button">Save farm profile</button>
    </form>
  </>
}

export function FarmAnalytics({ demo, farm, view }: { demo: Demo; farm: string; view: 'revenue' | 'impact' | 'reports' }) {
  const data = farmData(demo, farm)
  const financial: [string, number][] = [
    ['Membership revenue', data.revenue.memberships], ['Product sales', data.revenue.sales], ['Experience revenue', data.revenue.experiences],
  ]
  const giving: [string, number][] = [
    ['Allocated · awaiting processing', data.donationGrams('Allocated')], ['Processing', data.donationGrams('Processing')], ['Distributed in demo', data.donationGrams('Completed')],
  ]
  const completedDonations = data.donations.filter(item => item.donation.status === 'Completed')
  const title = view === 'revenue' ? 'Revenue' : view === 'impact' ? 'Community Impact' : 'Reports'
  const drawChart = (rows: [string, number][], format: (value: number) => string) => {
    const max = Math.max(1, ...rows.map(([, amount]) => amount))
    return <ul className="farm-chart">{rows.map(([label, amount]) => <li key={label}>
      <div><span>{label}</span><strong>{format(amount)}</strong></div>
      <progress max={max} value={amount} aria-label={label} aria-valuetext={format(amount)} />
    </li>)}</ul>
  }
  return <><PageHeading title={title} description={`${farm} · Fictional demo figures only.`} />
    {view === 'reports' && <Stats values={[[data.projects.length, 'Farm projects'], [data.family.length, 'Family memberships'],
      [data.education.length, 'Education groups'], [data.visits.length, 'Booked activities'], [data.available, 'Ready harvest']]} />}
    <div className={view === 'reports' ? 'member-columns' : ''}>
      {view !== 'impact' && <section className="tile"><h2>Illustrative revenue</h2>
        {drawChart(financial, money)}
        <p>Sample membership amounts are AED 60 monthly or AED 600 annually for Family and AED 350 per Education group. Product sales count completed demo orders. Paid activity examples use AED 25 per guest for completed tastings and apiary visits.</p>
      </section>}
      {view !== 'revenue' && <section className="tile"><h2>Donated produce by stage</h2>
        {drawChart(giving, weight)}
        <p><strong>{weight(completedDonations.reduce((sum, item) => sum + item.donation.supportGrams, 0))}</strong> directed to demo food support · <strong>{weight(completedDonations.reduce((sum, item) => sum + item.donation.saleGrams, 0))}</strong> routed through the demo marketplace.</p>
        <p>Completed donations are recorded only in the simulation. Distribution can be planned as direct food support or potential marketplace sales, subject to approved operational agreements.</p>
      </section>}
      {view === 'revenue' && <p className="tile member-section">Donated produce is tracked separately. <a className="text-link" href="#/farmer/impact">View community impact →</a></p>}
    </div>
  </>
}
