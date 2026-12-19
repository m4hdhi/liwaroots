import { useState } from 'react'
import { categories, type Project } from '../../data/projects'
import { storyPlants, type StoryPlant } from '../../data/story'
import { canAllocate, weight } from '../../data/harvest'
import type { Demo } from '../../data/useDemo'
import { FarmMap } from '../story/FarmStory'
import { StoryImage } from '../story/StoryImage'
import { ArtBadge, Dialog, Select, type ArtName } from '../UI'

const projectArt: Record<string, ArtName> = { 'Date palm': 'palm', Beehive: 'beehive', 'Fruit tree': 'fruit', 'Vegetable plot': 'seedling', 'Herb garden': 'seedling' }

export function FarmProjects({ demo, farm }: { demo: Demo; farm: string }) {
  const [edit, setEdit] = useState<Project | 'new'>()
  const [category, setCategory] = useState<Project['category']>('Date palm')
  const current = edit && edit !== 'new' ? edit : undefined
  const farmProjects = demo.catalogue.filter(project => project.farm === farm)

  const featured = farmProjects.find(project => project.category === 'Vegetable plot') ?? farmProjects.find(project => project.category === 'Herb garden') ?? farmProjects.find(project => project.category === 'Fruit tree')
  return <>
    {featured && <figure className="farmer-feature">
      <StoryImage file={featured.photo} alt={featured.alt} className="farmer-feature-photo" />
      <figcaption><strong><bdi>{featured.name}</bdi></strong><span>{featured.location} · {featured.status}</span></figcaption>
    </figure>}
    <div className="farmer-section-heading"><h2>Farm projects</h2>
      <button className="button small secondary" onClick={() => { setCategory('Date palm'); setEdit('new') }}>Create project</button></div>
    <ul className="farmer-list">{farmProjects.map(project => {
      const available = demo.harvests.filter(batch => batch.projectId === project.id && canAllocate(batch)).reduce((sum, batch) => sum + batch.grams, 0)
      return <li key={project.id} className="with-art">
        <ArtBadge name={projectArt[project.category] ?? 'seedling'} size={52} />
        <div><strong><bdi>{project.name}</bdi></strong><p>{project.location} · {project.status}{available ? ` · ${weight(available)} available` : ''}</p>
          {project.care.at(-1) && <p className="hint">{project.care.at(-1)?.note}</p>}</div>
        {project.id.startsWith('NP-') ? <span className="hint">Planting request: details follow once the farm plans it.</span> : <button className="button small secondary" onClick={() => { setEdit(project); setCategory(project.category) }} aria-label={`Edit ${project.name}`}>Edit</button>}
      </li>
    })}</ul>
    {edit && <Dialog title={current ? `Edit ${current.name}` : 'Create project'} close={() => setEdit(undefined)}>
      <form className="form-stack" onSubmit={async event => {
        event.preventDefault()
        const fields = new FormData(event.currentTarget)
        const value = (key: string) => String(fields.get(key) ?? '').trim()
        const name = value('name'), variety = value('variety'), location = value('location'), status = value('status')
        if (!name || !variety || !location || !status) return
        const input = { name, variety, location, status, description: value('description') || undefined, care: value('care') || undefined }
        const ok = await demo.act.saveProject(current?.id, current ? input : { ...input, farm, category })
        if (ok) setEdit(undefined)
      }}>
        {!current && <Select label="Project type" value={category} options={categories} change={value => setCategory(value as Project['category'])} />}
        <label className="field">Project name<input name="name" defaultValue={current?.name} required maxLength={45} dir="auto" /></label>
        <label className="field">Variety or product<input name="variety" defaultValue={current?.variety} required maxLength={40} /></label>
        <label className="field">Farm location<input name="location" defaultValue={current?.location} required maxLength={45} /></label>
        <label className="field">Status<input name="status" defaultValue={current?.status ?? 'Growing'} required maxLength={30} /></label>
        <label className="field">Description<textarea name="description" defaultValue={current?.description} maxLength={180} rows={2} /></label>
        <label className="field">Add care note<textarea name="care" maxLength={180} rows={2} /></label>
        <button className="button">Save project</button>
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
        <li key={project.id}><b><bdi>{project.name}</bdi></b><p>{project.location} · {project.category} · {project.id}</p></li>)}</ul>
    </div>
  </>
}
