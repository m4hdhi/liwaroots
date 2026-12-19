import { useState } from 'react'
import { PageHeading, Stats } from '../../layouts/Portal'
import {
  canAllocate, fulfilments, harvestForMember, harvestTotals, isAllocated, isUpcoming, splitHarvest, weight,
  type AllocatedHarvest, type Fulfilment, type MemberHarvest,
} from '../../data/harvest'
import { memberProjects, projectName } from '../../data/projects'
import type { Demo } from '../../data/useDemo'
import { AddressField, ContactField, demoDeliveryHint } from '../DeliveryFields'
import { StoryImage } from '../story/StoryImage'
import { Dialog, EmptyArt, Select } from '../UI'

const filters = ['All batches', 'Available', 'Growing', 'Allocated'] as const
type Filter = typeof filters[number]

function harvestProduct(project: MemberHarvest['project']) {
  return project.category === 'Date palm' ? `${project.variety} dates` : project.variety
}

function Allocation({ entry, close, demo }: { entry: MemberHarvest; close: () => void; demo: Demo }) {
  const { batch, project, membership } = entry
  const [percent, setPercent] = useState(0)
  const [fulfilment, setFulfilment] = useState<Fulfilment>('Farm collection')
  const [address, setAddress] = useState('')
  const [contact, setContact] = useState('')
  const [saving, setSaving] = useState(false)
  const [failed, setFailed] = useState(false)
  const { familyGrams, givingGrams } = splitHarvest(batch.grams, percent)
  const delivery = familyGrams > 0 && fulfilment === 'Home delivery'
  return <Dialog title={<>Collect harvest · <bdi>{projectName(project, membership)}</bdi></>} close={close}>
    <form className="form-stack" onSubmit={async event => {
      event.preventDefault()
      if (saving) return
      setSaving(true)
      const saved = await demo.act.allocate(batch.id, percent, { fulfilment, ...(delivery ? { address: address.trim(), contact: contact.trim() } : {}) })
      setSaving(false)
      if (saved) close()
      else setFailed(true)
    }}>
      <p>{harvestProduct(project)} · Batch {batch.id} · {weight(batch.grams)} available</p>
      <div className="harvest-split-summary" aria-live="polite">
        <div><span>For your family</span><strong>{weight(familyGrams)}</strong></div>
        <div><span>For the community</span><strong>{weight(givingGrams)}</strong></div>
      </div>
      <label className="field">Community giving · {percent}%
        <input type="range" min="0" max="100" step="1" value={percent} aria-valuetext={`${percent}% for the community`}
          onChange={event => setPercent(Number(event.target.value))} />
      </label>
      <div className="actions">
        {([['Keep all', 0], ['50/50', 50], ['Donate all', 100]] as const).map(([label, value]) =>
          <button key={value} type="button" className={`button small ${percent === value ? '' : 'secondary'}`}
            aria-pressed={percent === value} onClick={() => setPercent(value)}>{label}</button>)}
      </div>
      {!!familyGrams && <Select label="Fulfilment" value={fulfilment} options={fulfilments} change={value => setFulfilment(value as Fulfilment)} />}
      {delivery && <>
        <AddressField value={address} change={setAddress} />
        <ContactField value={contact} change={setContact} required />
        {demo.session?.workspace.kind === 'demo' && <p className="hint">{demoDeliveryHint}</p>}
      </>}
      <p className="hint">Your choice is saved for this batch and sent to the farm, which manages any donated share.{delivery && ' The farm sees your name, address and contact.'}</p>
      {failed && demo.notice && <p className="notice" role="alert">{demo.notice}</p>}
      <button className="button" disabled={saving}>{saving ? 'Saving…' : 'Confirm harvest allocation'}</button>
    </form>
  </Dialog>
}

function HarvestCard({ entry, open }: { entry: MemberHarvest; open: () => void }) {
  const { batch, project, membership } = entry
  const name = projectName(project, membership)
  return <article className="project-card harvest-card">
    <StoryImage file={project.category === 'Beehive' ? 'honey.webp' : project.photo}
      alt={project.category === 'Beehive' ? 'A jar of honey and honeycomb in a farm apiary' : project.alt} className="project-photo" />
    <div className="project-card-copy">
      <span className="badge">{batch.status}</span>
      <h2><bdi>{name}</bdi></h2>
      <p>{harvestProduct(project)} · {project.farm}</p>
      <p className="harvest-weight">{weight(batch.grams)} <span>{isUpcoming(batch) ? 'estimated' : isAllocated(batch) ? 'in batch' : 'available'}</span></p>
      <p className="hint">Batch {batch.id}</p>
      {isAllocated(batch) && <p>{weight(batch.allocation.familyGrams)} for your family · {weight(batch.allocation.givingGrams)} for the community</p>}
      <div className="actions">
        {canAllocate(batch) && <button className="button small" onClick={open} aria-label={`Collect harvest for ${name}, batch ${batch.id}`}>Collect harvest</button>}
        {isAllocated(batch) && <a className="text-link" href="#/member/orders">View fulfilment history →</a>}
        {!isAllocated(batch) && <a className="text-link" href={`#/member/passport/${batch.projectId}`}>Farm passport →</a>}
      </div>
    </div>
  </article>
}

export function MemberHarvestPage({ demo, selection }: { demo: Demo; selection?: string }) {
  const entries = harvestForMember(demo.harvests, demo.memberships, demo.catalogue)
  const totals = harvestTotals(entries.map(({ batch }) => batch))
  const [filter, setFilter] = useState<Filter>('All batches')
  const [selectId, setSelectId] = useState<string | undefined>(selection)
  const selected = entries.find(({ batch }) => batch.id === selectId) ??
    entries.find(({ batch }) => batch.projectId === selectId && canAllocate(batch))
  const visible = entries.filter(({ batch }) => filter === 'All batches' || (filter === 'Available' && canAllocate(batch)) ||
    (filter === 'Growing' && isUpcoming(batch)) || (filter === 'Allocated' && isAllocated(batch)))

  return <><PageHeading title="My Harvest" description="Browse harvest batches and decide how to share produce from your Family projects." />
    <Stats values={[[weight(totals.available), 'Available harvest'], [weight(totals.upcoming), 'Upcoming estimate'],
      [weight(totals.allocated), 'Allocated harvest'], [weight(totals.giving), 'Allocated to giving']]} />
    <div className="actions harvest-filters" role="group" aria-label="Filter harvest batches">
      {filters.map(item => <button className={`button small ${filter === item ? '' : 'secondary'}`} key={item}
        aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}</button>)}
    </div>
    {visible.length === 0 && <p className="tile">No batches match this filter.</p>}
    <div className="project-grid">
      {visible.map(entry => <HarvestCard key={entry.batch.id} entry={entry} open={() => setSelectId(entry.batch.id)} />)}
    </div>
    {selected && canAllocate(selected.batch) && <Allocation key={selected.batch.id} entry={selected} close={() => setSelectId(undefined)} demo={demo} />}
  </>
}

function records(demo: Demo) {
  return harvestForMember(demo.harvests, demo.memberships, demo.catalogue).flatMap(entry =>
    isAllocated(entry.batch) ? [{ ...entry, batch: entry.batch }] : [])
}

function HistoryItem({ entry, donationOnly }: {
  entry: MemberHarvest & { batch: AllocatedHarvest }; donationOnly?: boolean
}) {
  const { batch, project, membership } = entry
  const { allocation, status } = batch
  return <li className="harvest-history-item">
    <div><strong><bdi>{projectName(project, membership)}</bdi></strong><p>{harvestProduct(project)} · {project.farm} · {batch.id}</p></div>
    {!donationOnly && <div>
      <strong>{allocation.fulfilment ?? 'Community giving only'}</strong>
      {!!allocation.familyGrams && <p>{weight(allocation.familyGrams)} for your family{status === 'Completed' ? ' · Received' : ''}</p>}
      {allocation.address && <p>Deliver to · <bdi>{allocation.address}</bdi></p>}
    </div>}
    {!!allocation.givingGrams && <div><strong>{weight(allocation.givingGrams)} for giving</strong>
      <p>{allocation.donation?.status === 'Completed' ? 'Distributed' : allocation.donation?.status === 'Processing' ? 'Distribution in progress' : 'Awaiting distribution'}</p>
    </div>}
    <span className="badge">{donationOnly ? allocation.donation?.status ?? 'Allocated' : status}</span>
  </li>
}

export function HarvestHistory({ demo }: { demo: Demo }) {
  const entries = records(demo)
  return <section className="member-section">
    <h2>Harvest fulfilment</h2>
    {entries.length ? <ul className="harvest-history">{entries.map(entry => <HistoryItem entry={entry} key={entry.batch.id} />)}</ul> :
      <EmptyArt name="dates" title="Nothing confirmed yet"><p>Confirmed harvest allocations appear here.</p></EmptyArt>}
    <a className="text-link" href="#/member/harvest">Browse my harvest →</a>
  </section>
}

export function Impact({ demo }: { demo: Demo }) {
  const entries = records(demo)
  const donations = entries.filter(({ batch }) => batch.allocation.givingGrams > 0)
  const totals = harvestTotals(entries.map(({ batch }) => batch))
  const projects = new Set(memberProjects(demo.memberships, demo.catalogue).map(({ project }) => project.id))
  return <><PageHeading title="My Impact" description="Track your participation and harvest outcomes, as confirmed by the farm." />
    <Stats values={[[weight(totals.received), 'Personal harvest received'], [weight(totals.giving), 'Allocated to giving'],
      [weight(totals.distributed), 'Distributed'], [Object.values(demo.bookings).filter(Boolean).length, 'Farm visits booked'],
      [projects.size, 'Supported projects']]} />
    <section className="member-section"><h2>Donation history</h2>
      <p>The farm or platform coordinates direct food support or potential marketplace sales for farm sustainability and authorised charitable programmes. Members receive no financial returns.</p>
      {donations.length ? <ul className="harvest-history">{donations.map(entry => <HistoryItem entry={entry} key={entry.batch.id} donationOnly />)}</ul> :
        <EmptyArt name="gift" title="No giving yet"><p>No demo produce allocated to giving yet.</p></EmptyArt>}
      <a className="text-link" href="#/member/harvest">Review my harvest →</a>
    </section>
  </>
}
