import { useState } from 'react'
import { Dialog, Select } from '../UI'
import { PageHeading, Tile } from '../../layouts/Portal'
import { crops, type Membership, type Plan } from '../../data/demo'
import { participationFor } from '../../data/projects'
import type { Demo } from '../../data/useDemo'

const planLabels: Record<Plan, string> = {
  'Full plant': 'Full project', 'Shared plant': 'Shared project', 'Multiple plants': 'Multiple projects', 'New planting': 'New planting',
}
const plans = Object.keys(planLabels) as Plan[]
const plantingCrops = [...crops, 'Tomatoes', 'Mint', 'Basil']

export function JoinProject({ demo, close, startPlan = 'Full plant', projectId, education = false, initialFarm }: {
  demo: Demo; close: () => void; startPlan?: Plan; projectId?: string; education?: boolean; initialFarm?: string
}) {
  const start = demo.catalogue.find(project => project.id === projectId)
  const [plan, setPlan] = useState(startPlan)
  const [cycle, setCycle] = useState<Membership['cycle']>('Monthly')
  const [ids, setIds] = useState<string[]>([start?.id ?? demo.catalogue[0].id])
  const farms = demo.farms.map(item => item.name)
  const [farm, setFarm] = useState(start?.farm ?? initialFarm ?? farms[0])
  const [saving, setSaving] = useState(false)
  const [crop, setCrop] = useState(crops[0])
  const [name, setName] = useState('')
  const [gift, setGift] = useState(false)
  const [projectNames, setProjectNames] = useState<Record<string, string>>({})
  const multiple = plan === 'Multiple plants'
  const planting = plan === 'New planting'
  const choices = demo.catalogue.filter(project => participationFor(project).includes(plan))
  const options = start ? [...participationFor(start), 'New planting' as const] : plans
  const selected = choices.filter(project => ids.includes(project.id))

  return <Dialog title={education ? 'Set up Education Membership' : 'Set up Family Membership'} close={close}>
    <form className="form-stack" onSubmit={async event => {
      event.preventDefault()
      setSaving(true)
      const ok = await demo.act.createMembership({
        programme: education ? 'Education' : 'Family', name: name.trim() || undefined,
        ...(education ? { educationFarm: farm } : {
          plan, cycle, gift,
          projectIds: planting ? [] : selected.map(project => project.id),
          ...(multiple ? { projectNames: Object.fromEntries(selected.flatMap(project => {
            const customName = projectNames[project.id]?.trim()
            return customName ? [[project.id, customName]] : []
          })) } : {}),
          ...(planting ? { planting: { farm, crop } } : {}),
        }),
      }, education ? 'Education Membership created. Group visits can be booked under Farm Visits.' :
        gift ? 'Gift membership created.' : 'Family Membership created.')
      setSaving(false)
      if (ok) close()
    }}>
      {education ? <><p>For students and education groups. Includes practical learning, seasonal activities and group excursions by advance booking.</p><Select label="Education farm" value={farm} options={farms} change={setFarm} /></> : <>
        <Select label="Project participation" value={planLabels[plan]} options={options.map(option => planLabels[option])} change={label => {
          const next = plans.find(option => planLabels[option] === label) ?? 'Full plant'
          setPlan(next)
          if (next !== 'Multiple plants') {
            const first = demo.catalogue.find(project => ids.includes(project.id) && participationFor(project).includes(next))
            const fallback = demo.catalogue.find(project => participationFor(project).includes(next))
            setIds(first ? [first.id] : fallback ? [fallback.id] : [])
          }
        }} />
        <Select label="Subscription term" value={cycle} options={['Monthly', 'Annual']} change={value => setCycle(value as Membership['cycle'])} />
        {planting ? <>
          <Select label="Farm" value={farm} options={farms} change={setFarm} />
          <Select label="Crop" value={crop} options={plantingCrops} change={setCrop} />
        </> : multiple ? <fieldset className="plant-options"><legend>Choose at least two projects</legend>
          {choices.map(project => <label key={project.id}><input type="checkbox" checked={ids.includes(project.id)} onChange={event => {
            const checked = event.target.checked
            setIds(previous => checked ? [...previous, project.id] : previous.filter(id => id !== project.id))
          }} /> {project.name} · {project.farm}</label>)}
        </fieldset> : <Select label="Project" value={selected[0]?.name ?? ''} options={choices.map(project => project.name)}
          change={value => setIds(choices.filter(project => project.name === value).map(project => project.id))} />}
      </>}
      {!education && multiple && selected.map(project => <label className="field" key={project.id}>Personal name for {project.name}
        <input value={projectNames[project.id] ?? ''} maxLength={45} dir="auto" onChange={event => {
          const value = event.target.value
          setProjectNames(previous => ({ ...previous, [project.id]: value }))
        }} />
      </label>)}
      <label className="field">{education ? 'Group name' : 'Custom project or group name'}
        <input value={name} maxLength={45} dir="auto" onChange={event => setName(event.target.value)} placeholder="Optional" />
      </label>
      {!education && <label className="check"><input type="checkbox" checked={gift} onChange={event => setGift(event.target.checked)} /> Make this a gift membership</label>}
      <button className="button" disabled={saving || (!education && !planting && selected.length < (multiple ? 2 : 1))}>Create membership</button>
      <p className="hint">Membership is participation in a farm programme, not land ownership or an investment. No payment is collected in this pilot.</p>
    </form>
  </Dialog>
}

export function Memberships({ demo }: { demo: Demo }) {
  const [programme, setProgramme] = useState<'Family' | 'Education'>()
  return <><PageHeading title="My Membership" description="Review your memberships and choose how to take part." />
    <div className="membership-actions">
      <Tile title="Family Membership" detail="Monthly or annual project participation, harvest choices, guided family visits and community benefits." icon="palm">
        <button className="button small" onClick={() => setProgramme('Family')}>Add Family Membership</button>
      </Tile>
      <Tile title="Education Membership" detail="Guided excursions, practical activities and seasonal learning for students and groups." icon="building">
        <button className="button small" onClick={() => setProgramme('Education')}>Add Education Membership</button>
      </Tile>
    </div>
    <h2>Enrolled memberships</h2>
    <div className="card-grid">{demo.memberships.map(item => <Tile key={item.id} title={item.name}
      meta={item.programme === 'Education' ? 'Education · Learning and excursions' : `Family · ${item.cycle} · ${item.plan === 'Education activities' ? item.plan : planLabels[item.plan]}${item.gift ? ' · Gift' : ''}`}
      icon={item.programme === 'Education' ? 'building' : 'palm'}>
      {item.plants.map(id => <p key={id}>{demo.catalogue.find(project => project.id === id)?.name}</p>)}
      {item.planting && <p>{item.planting.crop} · {item.planting.farm} · Planting planned</p>}
      {item.programme === 'Education' && <a className="text-link" href="#/member/experiences/education">Browse educational excursions →</a>}
    </Tile>)}</div>
    {programme && <JoinProject demo={demo} close={() => setProgramme(undefined)} education={programme === 'Education'} />}
  </>
}
