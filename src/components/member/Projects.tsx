import { useState } from 'react'
import { canAllocate, weight } from '../../data/harvest'
import { farms as fixtureFarms } from '../../data/demo'
import { categories, memberProjects, participationFor, projectName, type Project } from '../../data/projects'
import type { Demo } from '../../data/useDemo'
import { storyPlants, type StoryPlant } from '../../data/story'
import { FarmMap } from '../story/FarmStory'
import { StoryImage } from '../story/StoryImage'
import { Select } from '../UI'
import { PageHeading } from '../../layouts/Portal'
import { JoinProject } from './Membership'

export function ProjectCard({ project, name, children }: { project: Project; name?: string; children?: React.ReactNode }) {
  return <article className="project-card">
    <StoryImage file={project.photo} alt={project.alt} className="project-photo" />
    <div className="project-card-copy">
      <p className="eyebrow accent">{project.category} · {project.id}</p>
      <h2><bdi>{name ?? project.name}</bdi></h2>
      <p>{project.farm} · {project.status}</p>
      {children}
    </div>
  </article>
}

export function MyProjects({ demo }: { demo: Demo }) {
  const owned = memberProjects(demo.memberships, demo.catalogue)
  const [mapped, setMapped] = useState<StoryPlant>(storyPlants[0])
  return <><PageHeading title="My Farm Projects" description="Follow your projects and see what the growers are doing this season."
    action={<a className="button" href="#/member/catalog">Explore projects</a>} />
    <div className="project-grid">{owned.map(({ project, membership }) =>
      <ProjectCard key={`${membership.id}-${project.id}`} project={project} name={projectName(project, membership)}>
        <a className="text-link" href={`#/member/passport/${project.id}`}>Open farm passport →</a>
      </ProjectCard>
    )}</div>
    {owned.some(({ project }) => project.farm === fixtureFarms[0]) && <section className="member-section">
      <h2>Dune &amp; Date Farm map</h2><p>Illustrative grove map. Your mapped projects are marked.</p>
      <FarmMap plant={mapped} select={setMapped} memberProjects={owned.map(({ project }) => project.id)} />
    </section>}
  </>
}

export function ExploreFarms({ demo }: { demo: Demo }) {
  const farmImages = [
    ['farm-experience.webp', 'Visitors walking through a grove'],
    ['beehive.webp', 'A veiled beekeeper holding a hive frame'],
    ['orchard.webp', 'Fruit trees in an oasis orchard'],
  ]
  const farms = demo.farms.map(item => item.name)
  return <><PageHeading title="Explore Farms" description="Visit Liwa farms with different growing and production projects." />
    <div className="project-grid">{farms.map((farm, index) => <article className="project-card" key={farm}>
      <StoryImage file={farmImages[index % farmImages.length][0]} alt={farmImages[index % farmImages.length][1]} className="project-photo" />
      <div className="project-card-copy"><p className="eyebrow accent">{demo.farms[index].fictional ? 'Illustrative farm' : 'Liwa farm'}</p><h2>{farm}</h2>
        <p>{Array.from(new Set(demo.catalogue.filter(project => project.farm === farm).map(project => project.category))).join(' · ')}</p>
        <a className="text-link" href={`#/member/catalog/${index}`}>Browse farm projects →</a>
      </div>
    </article>)}</div>
  </>
}

export function ProjectCatalog({ demo, farmIndex }: { demo: Demo; farmIndex?: string }) {
  const farms = demo.farms.map(item => item.name)
  const [farm, setFarm] = useState(farmIndex ? farms[Number(farmIndex)] ?? 'All farms' : 'All farms')
  const [category, setCategory] = useState('All categories')
  const [variety, setVariety] = useState('All crops and varieties')
  const [choice, setChoice] = useState<Project | 'planting'>()
  const byCategory = demo.catalogue.filter(project => (farm === 'All farms' || project.farm === farm) &&
    (category === 'All categories' || project.category === category))
  const results = byCategory.filter(project => variety === 'All crops and varieties' || project.variety === variety)
  const chooseFarm = (value: string) => { setFarm(value); setVariety('All crops and varieties') }
  const chooseCategory = (value: string) => { setCategory(value); setVariety('All crops and varieties') }
  const showPlanting = category === 'New planting' || category === 'All categories' && variety === 'All crops and varieties'
  return <><PageHeading title="Project Catalog" description="Filter fictional projects by farm, agricultural category, crop or date variety."
    action={<button className="button" onClick={() => setChoice('planting')}>Support a new planting</button>} />
    <div className="filters">
      <Select label="Farm" value={farm} options={['All farms', ...farms]} change={chooseFarm} />
      <Select label="Project category" value={category} options={['All categories', ...categories]} change={chooseCategory} />
      <Select label="Crop or date variety" value={variety} options={['All crops and varieties', ...new Set(byCategory.map(project => project.variety))]} change={setVariety} />
    </div>
    {!results.length && !showPlanting && <p className="tile">No projects match these filters.</p>}
    <div className="project-grid">{results.map(project => <ProjectCard key={project.id} project={project}>
      <p>{participationFor(project).includes('Shared plant') ? 'Full or shared participation' : 'Full participation'}</p>
      <div className="actions"><a className="text-link" href={`#/member/passport/${project.id}`}>View passport →</a>
        <button className="button small secondary" onClick={() => setChoice(project)}>Choose project</button></div>
    </ProjectCard>)}
      {showPlanting && <article className="project-card">
        <StoryImage file="seedling.webp" alt="A young palm seedling being planted" className="project-photo" />
        <div className="project-card-copy"><p className="eyebrow accent">New planting</p><h2>Start with a seedling</h2>
          <p>Select a farm and crop in the planting form.</p><button className="button secondary small" onClick={() => setChoice('planting')}>Choose a new planting</button></div>
      </article>}
    </div>
    {choice && <JoinProject demo={demo} close={() => setChoice(undefined)} startPlan={choice === 'planting' ? 'New planting' : 'Full plant'}
      projectId={choice === 'planting' ? undefined : choice.id} initialFarm={farm === 'All farms' ? undefined : farm} />}
  </>
}

export function FarmPassport({ demo, id }: { demo: Demo; id: string }) {
  const owned = memberProjects(demo.memberships, demo.catalogue).find(item => item.project.id === id)
  const project = owned?.project ?? demo.catalogue.find(item => item.id === id)
  if (!project) return <><PageHeading title="Farm passport unavailable" description="This project is unavailable in the current demo session." /><a className="button" href="#/member/catalog">Open project catalog</a></>
  const batches = demo.harvests.filter(batch => batch.projectId === id)
  const ready = batches.filter(canAllocate)
  const latest = batches.at(-1)
  const updates = demo.updates.filter(item => item.farm === project.farm)
  return <><PageHeading title={projectName(project, owned?.membership)} description={`Digital Farm Passport · ${id}`} />
    <article className="member-passport">
      <StoryImage file={project.photo} alt={project.alt} caption="Illustrative photograph" className="member-passport-photo" />
      <div className="member-passport-copy">
        <p className="eyebrow accent">{project.category} · {project.variety}</p><h2><bdi>{project.name}</bdi></h2>
        <p>{project.description}</p>
        <dl className="story-facts">
          <div><dt>Farm and location</dt><dd>{project.farm} · {project.location}, Liwa Oasis</dd></div>
          <div><dt>Project status</dt><dd>{project.status}</dd></div>
          {latest && <div><dt>Latest harvest batch</dt><dd>{latest.status}</dd></div>}
          <div><dt>Seasonal production cycle</dt><dd>{project.season}</dd></div>
          <div><dt>Expected harvest</dt><dd>{project.expected}</dd></div>
          {ready.length > 0 && <div><dt>Available harvest</dt><dd>{weight(ready.reduce((sum, batch) => sum + batch.grams, 0))} ready to collect</dd></div>}
        </dl>
        {owned && batches.length > 0 && <a className="button small" href={`#/member/harvest/${ready[0]?.id ?? latest?.id}`}>Go to my harvest</a>}
      </div>
    </article>
    <div className="member-columns member-section">
      <section><h2>{project.careLabel}</h2><ol className="member-timeline">{project.care.map(care => <li key={care.note}><b>{care.date}</b><p>{care.note}</p></li>)}</ol></section>
      <section><h2>Latest farm updates</h2>
        {updates.length ? <ul className="member-timeline">{updates.map((item, index) => <li key={index}><b dir="auto">{item.title}</b><p dir="auto">{item.message}</p></li>)}</ul> :
          <p>{project.farm} has no new demo updates. The project’s latest care notes are shown here.</p>}
      </section>
    </div>
    {project.category === 'Beehive' && <section className="member-section member-columns">
      <StoryImage file="honey.webp" alt="A jar of amber honey and a piece of honeycomb at an apiary" className="project-photo member-honey-photo" />
      <div><h2>Sidr honey</h2><p>Honey availability depends on flowering, colony health and the beekeeper’s seasonal production checks.</p></div>
    </section>}
  </>
}
