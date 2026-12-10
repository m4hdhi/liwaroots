import { useState } from 'react'
import { farmData } from '../../data/farm'
import { splitHarvest, weight, type Donation } from '../../data/harvest'
import type { Demo } from '../../data/useDemo'
import { PageHeading, Stats } from '../../layouts/Portal'
import { Dialog } from '../UI'

export function Donations({ demo, farm }: { demo: Demo; farm: string }) {
  const { donations, donationGrams } = farmData(demo, farm)
  const [editing, setEditing] = useState<string>()
  const [sale, setSale] = useState(0)
  const entry = donations.find(item => item.batch.id === editing && item.donation.status === 'Allocated')
  const split = entry ? splitHarvest(entry.batch.allocation.givingGrams, sale) : undefined

  function update(id: string, status: Donation['status'], change: (donation: Donation) => Donation) {
    demo.setHarvests(previous => previous.map(batch => {
      if (batch.id !== id || !batch.allocation?.donation || batch.allocation.donation.status !== status) return batch
      return { ...batch, allocation: { ...batch.allocation, donation: change(batch.allocation.donation) } }
    }))
  }

  return <><PageHeading title="Donations" description="Plan and track donated produce in the proposed distribution model." />
    <Stats values={[[weight(donationGrams('Allocated')), 'Allocated · awaiting processing'],
      [weight(donationGrams('Processing')), 'Processing'], [weight(donationGrams('Completed')), 'Distributed in demo']]} />
    <p className="tile">Direct food support would go through authorised organisations. Marketplace sales could support farm sustainability and authorised charitable programmes. Any allocation of net proceeds would depend on approved operational agreements. Members receive no financial returns.</p>
    {!donations.length && <p className="farmer-empty">No donated batches for this farm yet. Member harvest allocations appear here.</p>}
    <div className="card-grid">{donations.map(({ batch, donation, project }) => <article className="tile" key={batch.id}>
      <p className="eyebrow accent">{batch.id} · {donation.status}</p>
      <h2>{project.name}</h2><p>{weight(batch.allocation.givingGrams)} donated</p>
      <div className="donation-bar" aria-hidden="true"><span style={{ width: `${donation.supportGrams / batch.allocation.givingGrams * 100}%` }} /></div>
      <p>{weight(donation.supportGrams)} direct food support</p><p>{weight(donation.saleGrams)} proposed marketplace sales</p>
      <div className="actions">
        {donation.status === 'Allocated' && <>
          <button className="button small secondary" onClick={() => { setEditing(batch.id); setSale(Math.round(100 * donation.saleGrams / batch.allocation.givingGrams)) }}>Plan distribution</button>
          <button className="button small" onClick={() => update(batch.id, 'Allocated', previous => ({ ...previous, status: 'Processing' }))}>Start distribution</button>
        </>}
        {donation.status === 'Processing' && <button className="button small" onClick={() => update(batch.id, 'Processing', previous => ({ ...previous, status: 'Completed' }))}>Confirm simulated distribution</button>}
      </div>
    </article>)}</div>
    {entry && split && <Dialog title={`Plan distribution · ${entry.batch.id}`} close={() => setEditing(undefined)}>
      <form className="form-stack" onSubmit={event => {
        event.preventDefault()
        update(entry.batch.id, 'Allocated', previous => ({ ...previous, supportGrams: split.familyGrams, saleGrams: split.givingGrams }))
        setEditing(undefined)
      }}>
        <p>{weight(split.familyGrams)} direct food support · {weight(split.givingGrams)} proposed marketplace sales</p>
        <label className="field">Marketplace share · {sale}%<input type="range" min="0" max="100" value={sale} onChange={event => setSale(Number(event.target.value))} /></label>
        <button className="button">Save distribution plan</button>
      </form>
    </Dialog>}
  </>
}
