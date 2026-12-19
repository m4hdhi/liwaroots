import { useState } from 'react'
import { farmData } from '../../data/farm'
import { splitHarvest, weight } from '../../data/harvest'
import type { Demo } from '../../data/useDemo'
import { Stats } from '../../layouts/Portal'
import { Dialog, EmptyArt } from '../UI'

export function Donations({ demo, farm }: { demo: Demo; farm: string }) {
  const { donations, donationGrams } = farmData(demo, farm)
  const [editing, setEditing] = useState<string>()
  const [sale, setSale] = useState(0)
  const entry = donations.find(item => item.batch.id === editing && item.donation.status === 'Allocated')
  const split = entry ? splitHarvest(entry.batch.allocation.givingGrams, sale) : undefined


  return <><h2>Donation coordination</h2>
    <Stats values={[[weight(donationGrams('Allocated')), 'Allocated · awaiting processing'],
      [weight(donationGrams('Processing')), 'Processing'], [weight(donationGrams('Completed')), 'Distributed']]} />
    <p className="farmer-giving-note">The farm coordinates direct food support through authorised organisations or proposed marketplace sales for farm sustainability and authorised charitable programmes. Members receive no financial returns.</p>
    {!donations.length && <EmptyArt name="gift" title="No donated batches yet"><p>Member harvest allocations appear here.</p></EmptyArt>}
    <div className="card-grid">{donations.map(({ batch, donation, project }) => <article className="tile" key={batch.id}>
      <p className="eyebrow accent">{batch.id} · {donation.status}</p>
      <h2><bdi>{project.name}</bdi></h2><p>{weight(batch.allocation.givingGrams)} donated</p>
      <div className="donation-bar" aria-hidden="true"><span style={{ width: `${donation.supportGrams / batch.allocation.givingGrams * 100}%` }} /></div>
      <p>{weight(donation.supportGrams)} direct food support</p><p>{weight(donation.saleGrams)} proposed marketplace sales</p>
      <div className="actions">
        {donation.status === 'Allocated' && <>
          <button className="button small secondary" onClick={() => { setEditing(batch.id); setSale(Math.round(100 * donation.saleGrams / batch.allocation.givingGrams)) }}>Plan distribution</button>
          <button className="button small" onClick={() => void demo.act.advanceDonation(batch.id, 'Allocated')}>Start distribution</button>
        </>}
        {donation.status === 'Processing' && <button className="button small" onClick={() => void demo.act.advanceDonation(batch.id, 'Processing')}>{demo.isDemo ? 'Confirm simulated distribution' : 'Confirm distribution'}</button>}
      </div>
    </article>)}</div>
    {entry && split && <Dialog title={`Plan distribution · ${entry.batch.id}`} close={() => setEditing(undefined)}>
      <form className="form-stack" onSubmit={async event => {
        event.preventDefault()
        if (await demo.act.planDonation(entry.batch.id, sale)) setEditing(undefined)
      }}>
        <p>{weight(split.familyGrams)} direct food support · {weight(split.givingGrams)} proposed marketplace sales</p>
        <label className="field">Marketplace share · {sale}%<input type="range" min="0" max="100" value={sale} onChange={event => setSale(Number(event.target.value))} /></label>
        <button className="button">Save distribution plan</button>
      </form>
    </Dialog>}
  </>
}
