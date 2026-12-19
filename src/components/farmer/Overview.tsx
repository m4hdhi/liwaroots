import { farmData, farmProfile } from '../../data/farm'
import { guestCount, money } from '../../data/demo'
import { weight, type Harvest } from '../../data/harvest'
import type { Demo } from '../../data/useDemo'
import { PageHeading, Stats } from '../../layouts/Portal'
import { ArtBadge, EmptyArt, Icon, type ArtName } from '../UI'
import { StoryImage } from '../story/StoryImage'

/** One distinct 3D picture per to-do, so the four cards read apart at a glance. */
const taskArt: Record<string, ArtName> = { receipt: 'dates', basket: 'family', heart: 'gift', calendar: 'calendar' }

/** A batch moves through these steps during the season; the bar shows how far it has come. */
const seasonSteps: Record<Harvest['status'], number> = { Growing: 1, Harvesting: 2, 'Ready to collect': 3, Allocated: 4, Processing: 4, Completed: 5 }
const seasonLabels = ['Growing', 'Harvesting', 'Ready', 'With members', 'Completed']
const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`

function greeting(hour: number) {
  return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
}

export function FarmOverview({ demo, farm }: { demo: Demo; farm: string }) {
  const data = farmData(demo, farm)
  const { photo, alt, description } = farmProfile(demo, farm)
  const fictional = demo.farms.find(item => item.name === farm)?.fictional ?? false
  const now = new Date()
  const name = demo.displayName || demo.session?.user.name
  const requests = data.pending.filter(batch => batch.allocation.familyGrams > 0)
  const donations = data.donations.filter(item => item.donation.status !== 'Completed')
  const visitRequests = data.upcoming.filter(visit => (demo.visitStatuses[visit.id] ?? 'Requested') === 'Requested')
  const pendingOrders = data.orders.filter(order => (order.status ?? 'Pending') === 'Pending')
  const processingOrders = data.orders.filter(order => order.status === 'Processing')
  const tasks = [
    { href: '#/farmer/orders', icon: 'receipt', count: pendingOrders.length, label: pendingOrders.length === 1 ? 'marketplace order to process' : 'marketplace orders to process',
      detail: processingOrders.length ? `${processingOrders.length} more in progress` : 'Payment at collection or delivery', cta: 'Process orders' },
    { href: '#/farmer/harvest', icon: 'basket', count: requests.length, label: requests.length === 1 ? 'family fulfilment request' : 'family fulfilment requests',
      detail: requests.length ? `${weight(requests.reduce((sum, batch) => sum + batch.allocation.familyGrams, 0))} for member families` : 'No shares waiting', cta: 'Fulfil shares' },
    { href: '#/farmer/harvest/giving', icon: 'heart', count: donations.length, label: donations.length === 1 ? 'donation batch to coordinate' : 'donation batches to coordinate',
      detail: donations.length ? `${weight(donations.reduce((sum, item) => sum + item.batch.allocation.givingGrams, 0))} of donated produce` : 'Nothing to distribute', cta: 'Coordinate giving' },
    { href: '#/farmer/experiences', icon: 'calendar', count: visitRequests.length, label: visitRequests.length === 1 ? 'visit request to confirm' : 'visit requests to confirm',
      detail: `${plural(data.upcoming.length, 'upcoming booking', 'upcoming bookings')} in total`, cta: 'Confirm visits' },
  ]
  const open = tasks.reduce((sum, task) => sum + (task.count ? 1 : 0), 0)
  const season = data.projects.map(project => {
    const batches = data.batches.filter(batch => batch.projectId === project.id)
    const current = batches.find(batch => batch.status !== 'Completed') ?? batches[batches.length - 1]
    return { project, current, step: current ? seasonSteps[current.status] : 0, grams: batches.reduce((sum, batch) => sum + batch.grams, 0) }
  }).sort((a, b) => b.step - a.step)
  const when = (date: string) => { const time = Date.parse(date); return Number.isNaN(time) ? Infinity : time }
  const visits = [...data.upcoming].sort((a, b) => when(a.date) - when(b.date)).slice(0, 4)
  const orders = [...data.orders].sort((a, b) => b.id - a.id).slice(0, 4)
  return <div className="cockpit">
    <header className="farmer-intro cockpit-intro">
      <div>
        <p className="eyebrow accent">FARM OVERVIEW · LIWA OASIS</p>
        <p className="cockpit-greeting">{greeting(now.getHours())}{name && <>, <bdi>{name}</bdi></>} · {now.toLocaleDateString('en-AE', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
        <h1><bdi>{farm}</bdi></h1>
        <p>{demo.farmSettings[farm]?.description || description}</p>
        {fictional && <p className="cockpit-label"><span className="badge">Fictional demo farm</span></p>}
        <div className="actions">
          <a className="button small" href="#/farmer/harvest">Review harvest &amp; giving <Icon name="arrow" size={16} /></a>
          <a className="button small secondary" href="#/farmer/farm/updates">Write a care update</a>
        </div>
      </div>
      <StoryImage file={photo} alt={alt} className="farmer-intro-photo" />
    </header>

    <section className="cockpit-section" aria-labelledby="cockpit-today">
      <div className="cockpit-heading"><h2 id="cockpit-today">Today’s to-dos</h2>
        <p>{open ? `${plural(open, 'area needs', 'areas need')} your attention.` : 'All caught up. New requests appear here as members act.'}</p></div>
      <ul className="cockpit-tasks">{tasks.map(task => <li key={task.href}>
        <a className={task.count ? 'cockpit-task' : 'cockpit-task clear'} href={task.href}>
          <ArtBadge name={taskArt[task.icon]} icon={task.icon} size={58} />
          <span className="cockpit-task-count"><strong>{task.count}</strong> {task.label}</span>
          <span className="cockpit-task-detail">{task.detail}</span>
          <span className="cockpit-task-cta">{task.count ? task.cta : 'Open'} <Icon name="arrow" size={16} /></span>
        </a>
      </li>)}</ul>
    </section>

    <section className="cockpit-section" aria-labelledby="cockpit-figures">
      <div className="cockpit-heading"><h2 id="cockpit-figures">Farm at a glance</h2>
        {(fictional || demo.isDemo) && <p>Fictional demo figures from this sandbox.</p>}</div>
      <Stats values={[[data.family.length + data.education.length, 'Active memberships'], [data.projects.length, 'Farm projects'],
        [data.available, 'Available harvest'], [weight(data.donationGrams('Allocated') + data.donationGrams('Processing')), 'Donated produce to distribute']]} />
    </section>

    <div className="cockpit-columns">
      <section className="tile cockpit-panel" aria-labelledby="cockpit-season">
        <div className="cockpit-panel-heading"><h2 id="cockpit-season">Harvest this season</h2><a className="text-link" href="#/farmer/harvest/batches">Farm batches →</a></div>
        <p className="hint">Each bar follows a project’s current batch: {seasonLabels.join(' → ')}.</p>
        {season.length ? <ul className="season-bars">{season.map(({ project, current, step, grams }) => <li key={project.id}>
          <div className="season-bar-label"><strong><bdi>{project.name}</bdi></strong>
            <span>{current ? `${current.status} · ${weight(grams)}` : 'No batch recorded yet'}</span></div>
          <div className="season-bar" aria-hidden="true"><span style={{ width: `${step / seasonLabels.length * 100}%` }} /></div>
        </li>)}</ul> : <p className="farmer-empty">Add a project under My Farm to follow its harvest here.</p>}
      </section>

      <div className="cockpit-stack">
        <section className="tile cockpit-panel" aria-labelledby="cockpit-visits">
          <div className="cockpit-panel-heading"><h2 id="cockpit-visits">Upcoming visits</h2><a className="text-link" href="#/farmer/experiences">All visits →</a></div>
          {visits.length ? <ul className="farmer-list">{visits.map(item => {
            const status = demo.visitStatuses[item.id] ?? 'Requested'
            return <li key={item.id}><div><p className="eyebrow accent">{item.date}</p><strong>{item.name}</strong>
              <p>{guestCount(demo.bookings[item.id])} · {status}</p></div></li>
          })}</ul> : <EmptyArt name="calendar" title="No visits booked yet"><p>Bookings from members appear here.</p></EmptyArt>}
        </section>
        <section className="tile cockpit-panel" aria-labelledby="cockpit-orders">
          <div className="cockpit-panel-heading"><h2 id="cockpit-orders">Recent orders</h2><a className="text-link" href="#/farmer/orders">All orders →</a></div>
          {orders.length ? <ul className="farmer-list">{orders.map(order => <li key={order.id}><div>
            <p className="eyebrow accent">Order {order.id} · {order.status ?? 'Pending'}</p>
            <strong>{order.items.map(item => `${item.quantity} × ${item.name}`).join(', ')}</strong>
            <p>{money(order.total)}{order.fulfilment ? ` · ${order.fulfilment}` : ''}{order.customer ? <> · <bdi>{order.customer}</bdi></> : ''}</p>
          </div></li>)}</ul> : <EmptyArt name="dates" title="No orders yet"><p>Marketplace orders appear here.</p></EmptyArt>}
        </section>
      </div>
    </div>
  </div>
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
