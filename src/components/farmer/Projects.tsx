import { useState } from 'react'
import { categories, projects as templates, type Project } from '../../data/projects'
import { storyPlants, type StoryPlant } from '../../data/story'
import { canAllocate, weight } from '../../data/harvest'
import type { Demo } from '../../data/useDemo'
import { FarmMap } from '../story/FarmStory'
import { StoryImage } from '../story/StoryImage'
import { Dialog, Select } from '../UI'

const projectTypes: Record<Project['category'], string> = {
  'Date palm': 'DD-017', 'Fruit tree': 'AS-011', Beehive: 'AS-H01',
  'Vegetable plot': 'DD-V01', 'Herb garden': 'SO-G01', 'New planting': 'DD-017',
}

export function FarmProjects({ demo, farm }: { demo: Demo; farm: string }) {
  const [edit, setEdit] = useState<Project | 'new'>()
  const [category, setCategory] = useState<Project['category']>('Date palm')
  const current = edit && edit !== 'new' ? edit : undefined
  const farmProjects = demo.catalogue.filter(project => project.farm === farm)

  const featured = farmProjects.find(project => project.category === 'Vegetable plot') ?? farmProjects.find(project => project.category === 'Herb garden') ?? farmProjects.find(project => project.category === 'Fruit tree')
  return <>
    {featured && <figure className="farmer-feature">
      <StoryImage file={featured.photo} alt={featured.alt} className="farmer-feature-photo" />
      <figcaption><strong>{featured.name}</strong><span>{featured.location} · {featured.status}</span></figcaption>
    </figure>}
    <div className="farmer-section-heading"><h2>Farm projects</h2>
      <button className="button small secondary" onClick={() => { setCategory('Date palm'); setEdit('new') }}>Create demo project</button></div>
    <ul className="farmer-list">{farmProjects.map(project => {
      const available = demo.harvests.filter(batch => batch.projectId === project.id && canAllocate(batch)).reduce((sum, batch) => sum + batch.grams, 0)
      return <li key={project.id}>
        <div><strong>{project.name}</strong><p>{project.location} · {project.status}{available ? ` · ${weight(available)} available` : ''}</p>
          {project.care.at(-1) && <p className="hint">{project.care.at(-1)?.note}</p>}</div>
        <button className="button small secondary" onClick={() => { setEdit(project); setCategory(project.category) }} aria-label={`Edit ${project.name}`}>Edit</button>
      </li>
    })}</ul>
    {edit && <Dialog title={current ? `Edit ${current.name}` : 'Create demo project'} close={() => setEdit(undefined)}>
      <form className="form-stack" onSubmit={event => {
        event.preventDefault()
        const fields = new FormData(event.currentTarget)
        const value = (key: string) => String(fields.get(key) ?? '').trim()
        const template = templates.find(project => project.id === projectTypes[category])!
        const name = value('name'), variety = value('variety'), location = value('location'), status = value('status')
        if (!name || !variety || !location || !status) return
        const note = value('care')
        const project: Project = {
          ...template, ...current, id: current?.id ?? `FP-${Date.now()}`, name, variety, location, status, category, farm,
          description: value('description') || current?.description || `${variety} · ${location}`,
          care: [...(current?.care ?? []), ...(note ? [{ date: 'Demo update', note }] : [])],
          ...(category === 'New planting' && !current ? {
            photo: 'seedling.webp', alt: 'A young palm being planted', careLabel: 'Establishment notes', stage: 1, shared: false,
            expected: 'Once the crop is established.', season: 'Site preparation → planting → establishment.',
          } : {}),
        }
        demo.setProjects(previous => previous.some(item => item.id === project.id)
          ? previous.map(item => item.id === project.id ? project : item) : [...previous, project])
        demo.setNotice('Demo project saved.')
        setEdit(undefined)
      }}>
        {!current && <Select label="Project type" value={category} options={categories} change={value => setCategory(value as Project['category'])} />}
        <label className="field">Project name<input name="name" defaultValue={current?.name} required maxLength={45} /></label>
        <label className="field">Variety or product<input name="variety" defaultValue={current?.variety} required maxLength={40} /></label>
        <label className="field">Farm location<input name="location" defaultValue={current?.location} required maxLength={45} /></label>
        <label className="field">Status<input name="status" defaultValue={current?.status ?? 'Growing'} required maxLength={30} /></label>
        <label className="field">Description<textarea name="description" defaultValue={current?.description} maxLength={180} rows={2} /></label>
        <label className="field">Add care note<textarea name="care" maxLength={180} rows={2} /></label>
        <button className="button">Save demo project</button>
      </form>
    </Dialog>}
  </>
}

export function FarmerMap({ demo, farm }: { demo: Demo; farm: string }) {
  const [marker, setMarker] = useState<StoryPlant>(storyPlants[0])
  const [location, setLocation] = useState<string>()
  const projects = demo.catalogue.filter(project => project.farm === farm)
  const locations = [...new Set(projects.map(project => project.location))]
  return <><h2>Farm map</h2>
    {farm === 'Dune & Date Farm' && <FarmMap plant={marker} select={setMarker} projectHref="#/farmer/farm" />}
    {farm !== 'Dune & Date Farm' && <div className="farm-zones" role="group" aria-label="Illustrative farm zones">
      {locations.map(zone => <button key={zone} type="button" aria-pressed={location === zone} onClick={() => setLocation(zone)}>
        <strong>{zone}</strong><span>{projects.filter(project => project.location === zone).length} project records</span>
      </button>)}
    </div>}
    <div className="member-section">
      <Select label="Project location" value={location ?? 'All locations'} options={['All locations', ...locations]} change={setLocation} />
      <ul className="member-timeline">{projects.filter(project => !location || location === 'All locations' || project.location === location).map(project =>
        <li key={project.id}><b>{project.name}</b><p>{project.location} · {project.category} · {project.id}</p></li>)}</ul>
    </div>
  </>
}
