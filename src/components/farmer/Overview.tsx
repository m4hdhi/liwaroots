import { farmData, farmProfile } from '../../data/farm'
import { money } from '../../data/demo'
import { weight } from '../../data/harvest'
import type { Demo } from '../../data/useDemo'
import { PageHeading, Stats } from '../../layouts/Portal'
import { Icon } from '../UI'
import { StoryImage } from '../story/StoryImage'

export function FarmOverview({ demo, farm }: { demo: Demo; farm: string }) {
  const data = farmData(demo, farm)
  const { photo, alt, description } = farmProfile(demo, farm)
  const pending = data.pending.filter(batch => batch.allocation.familyGrams > 0).length
  const donations = data.donations.filter(item => item.donation.status !== 'Completed').length
  const visits = data.upcoming.filter(visit => (demo.visitStatuses[visit.id] ?? 'Requested') === 'Requested').length
  const orders = data.orders.filter(order => (order.status ?? 'Pending') === 'Pending').length
  return <>
    <header className="farmer-intro">
      <div><p className="eyebrow accent">FARM OVERVIEW · LIWA OASIS</p><h1>{farm}</h1>
        <p>{demo.farmSettings[farm]?.description || description}</p>
        <a className="button small" href="#/farmer/harvest">Review harvest &amp; giving <Icon name="arrow" size={16} /></a>
      </div>
      <StoryImage file={photo} alt={alt} className="farmer-intro-photo" />
    </header>
    <Stats values={[[data.family.length + data.education.length, 'Active memberships'], [data.projects.length, 'Farm projects'],
      [data.available, 'Available harvest'], [weight(data.donationGrams('Allocated') + data.donationGrams('Processing')), 'Donated produce to distribute']]} />
    <section className="farmer-attention">
      <h2>Needs attention</h2>
      {pending + donations + visits + orders ? <ul className="farmer-list">
        {orders > 0 && <li><a href="#/farmer/orders">{orders} marketplace {orders === 1 ? 'order' : 'orders'} to process <Icon name="arrow" size={17} /></a></li>}
        {pending > 0 && <li><a href="#/farmer/harvest">{pending} family fulfilment {pending === 1 ? 'request' : 'requests'} <Icon name="arrow" size={17} /></a></li>}
        {donations > 0 && <li><a href="#/farmer/harvest/giving">{donations} donation {donations === 1 ? 'batch' : 'batches'} to coordinate <Icon name="arrow" size={17} /></a></li>}
        {visits > 0 && <li><a href="#/farmer/experiences">{visits} visit {visits === 1 ? 'request' : 'requests'} to confirm <Icon name="arrow" size={17} /></a></li>}
      </ul> : <p>Marketplace orders, member harvest allocations and visit requests will appear here.</p>}
    </section>
  </>
}

export function FarmSettings({ demo, farm }: { demo: Demo; farm: string }) {
  return <><PageHeading title="Settings" description={`Update the public profile for ${farm}.`} />
    <form className="tile form-stack member-settings" onSubmit={event => {
      event.preventDefault()
      const fields = new FormData(event.currentTarget)
      void demo.act.saveFarmSettings(farm, String(fields.get('description') ?? '').trim(), String(fields.get('note') ?? '').trim())
    }}>
      <label className="field">Farm description<textarea name="description" maxLength={230} rows={4}
        defaultValue={demo.farmSettings[farm]?.description ?? farmProfile(demo, farm).description} /></label>
      <label className="field">Contact or operations note<textarea name="note" maxLength={140} rows={2} defaultValue={demo.farmSettings[farm]?.contact} /></label>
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
    ['Allocated · awaiting processing', data.donationGrams('Allocated')], ['Processing', data.donationGrams('Processing')], ['Distributed', data.donationGrams('Completed')],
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
        <p>Completed donations are confirmed by the farm. In demo sandboxes they are simulated. Distribution can be planned as direct food support or potential marketplace sales, subject to approved operational agreements.</p>
      </section>}
      {view === 'revenue' && <p className="tile member-section">Donated produce is tracked separately. <a className="text-link" href="#/farmer/harvest/giving">Review giving →</a></p>}
    </div>
  </>
}
