import { useState } from 'react'
import { harvestStages, isAllocated, weight, type HarvestStage, type PlannedHarvest } from '../data/harvest'
import type { Demo } from '../data/useDemo'
import { PageHeading, Tile } from '../layouts/Portal'
import { Dialog, Select } from './UI'

export function FarmHarvest({ demo, farm }: { demo: Demo; farm: string }) {
  const [draft, setDraft] = useState<PlannedHarvest>()
  const [editing, setEditing] = useState(false)

  function newBatch(projectId: string) {
    const occupied = new Set(demo.harvests.map(batch => batch.id))
    let sequence = 1
    while (occupied.has(`${projectId}-${String(sequence).padStart(2, '0')}`)) sequence++
    setEditing(false)
    setDraft({ id: `${projectId}-${String(sequence).padStart(2, '0')}`, projectId, grams: 0, status: 'Growing' })
  }

  function saveBatch(batch: PlannedHarvest) {
    demo.setHarvests(previous => {
      const existing = previous.find(item => item.id === batch.id)
      if (!existing) return editing ? previous : [...previous, batch]
      if (!editing || isAllocated(existing)) return previous
      return previous.map(item => item.id === batch.id ? batch : item)
    })
    demo.setNotice('Demo harvest batch saved.')
    setDraft(undefined)
  }

  function advance(id: string, from: 'Allocated' | 'Processing') {
    demo.setHarvests(previous => previous.map(batch => batch.id === id && batch.status === from
      ? { ...batch, status: from === 'Allocated' ? 'Processing' : 'Completed' } : batch))
  }

  return <><PageHeading title="Harvest management" description="Prepare batches for collection and process confirmed allocations in the simulation." />
    <div className="card-grid">{demo.catalogue.filter(project => project.farm === farm).map(project =>
      <Tile title={project.name} key={project.id} meta={`${project.variety} · ${project.id}`} icon="basket">
        {demo.harvests.filter(batch => batch.projectId === project.id).map(batch =>
          <div className="farm-harvest-batch" key={batch.id}>
            <p><strong>{batch.id}</strong> · {batch.status} · {weight(batch.grams)}</p>
            {isAllocated(batch) ? <>
              <p>{weight(batch.allocation.familyGrams)} for the family · {weight(batch.allocation.givingGrams)} for giving</p>
              {batch.allocation.fulfilment && <p>{batch.allocation.fulfilment}</p>}
              {batch.allocation.donation && <p>Donation · {batch.allocation.donation.status} <a className="text-link" href="#/farmer/donations">Manage donation →</a></p>}
              {batch.status === 'Allocated' && <button className="button small secondary" onClick={() => advance(batch.id, 'Allocated')}>Start processing</button>}
              {batch.status === 'Processing' && <button className="button small" onClick={() => advance(batch.id, 'Processing')}>Mark completed</button>}
            </> : <button className="button small secondary" onClick={() => { setEditing(true); setDraft(batch) }}
              aria-label={`Edit ${project.name} harvest, batch ${batch.id}`}>Edit batch</button>}
          </div>
        )}
        <button className="button small secondary" aria-label={`Add batch for ${project.name}`} onClick={() => newBatch(project.id)}>Add batch</button>
      </Tile>
    )}</div>
    {draft && <Dialog title={editing ? 'Edit simulated harvest batch' : 'Add simulated harvest batch'} close={() => setDraft(undefined)}>
      <form className="form-stack" onSubmit={event => {
        event.preventDefault()
        const form = new FormData(event.currentTarget)
        saveBatch({ ...draft, grams: Math.round(Number(form.get('weight')) * 1000) })
      }}>
        <p>{draft.id}</p>
        <label className="field">Harvest weight (kg)<input type="number" name="weight" min={draft.status === 'Ready to collect' ? '0.001' : '0'} max="500"
          step="0.001" required defaultValue={draft.grams / 1000} /></label>
        <Select label="Status" options={harvestStages} value={draft.status} change={status => setDraft({ ...draft, status: status as HarvestStage })} />
        <button className="button">Save demo batch</button>
      </form>
    </Dialog>}
  </>
}
