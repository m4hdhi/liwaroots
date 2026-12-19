import { useState } from 'react'
import { harvestStages, isAllocated, weight, type HarvestStage, type PlannedHarvest } from '../data/harvest'
import type { Demo } from '../data/useDemo'
import { Tile } from '../layouts/Portal'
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

  async function saveBatch(batch: PlannedHarvest) {
    const ok = await demo.act.saveBatch({ id: editing ? batch.id : undefined, projectId: batch.projectId, grams: batch.grams, status: batch.status })
    if (ok) setDraft(undefined)
  }

  return <><h2>Farm batches</h2><p>Prepare available harvest before members allocate it.</p>
    <div className="card-grid">{demo.catalogue.filter(project => project.farm === farm).map(project =>
      <Tile title={project.name} key={project.id} meta={`${project.variety} · ${project.id}`} icon="basket">
        {demo.harvests.filter(batch => batch.projectId === project.id).map(batch =>
          <div className="farm-harvest-batch" key={batch.id}>
            <p><strong>{batch.id}</strong> · {batch.status} · {weight(batch.grams)}</p>
            {!isAllocated(batch) && <button className="button secondary small" onClick={() => { setEditing(true); setDraft(batch) }}
              aria-label={`Edit ${project.name} harvest, batch ${batch.id}`}>Edit batch</button>}
          </div>
        )}
        {project.id.startsWith('NP-')
          ? <p className="hint">Batches start once this new planting is established.</p>
          : <button className="button small secondary" aria-label={`Add batch for ${project.name}`} onClick={() => newBatch(project.id)}>Add batch</button>}
      </Tile>
    )}</div>
    {draft && <Dialog title={editing ? 'Edit harvest batch' : 'Add harvest batch'} close={() => setDraft(undefined)}>
      <form className="form-stack" onSubmit={event => {
        event.preventDefault()
        const form = new FormData(event.currentTarget)
        void saveBatch({ ...draft, grams: Math.round(Number(form.get('weight')) * 1000) })
      }}>
        <p>{draft.id}</p>
        <label className="field">Harvest weight (kg)<input type="number" name="weight" min={draft.status === 'Ready to collect' ? '0.001' : '0'} max="500"
          step="0.001" required defaultValue={draft.grams / 1000} /></label>
        <Select label="Status" options={harvestStages} value={draft.status} change={status => setDraft({ ...draft, status: status as HarvestStage })} />
        <button className="button">Save batch</button>
      </form>
    </Dialog>}
  </>
}
