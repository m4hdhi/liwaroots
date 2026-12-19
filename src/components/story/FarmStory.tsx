import { ArtBadge, Icon } from '../UI'
import { StoryImage } from './StoryImage'
import { storyPlants, type StoryPlant } from '../../data/story'
import { farms } from '../../data/demo'

export function FarmMap({ plant, select, memberProjects, projectHref }: { projectHref?: string; plant: StoryPlant; select: (plant: StoryPlant) => void; memberProjects?: string[] }) {
  return <div className="farm-map-layout">
    <div className="farm-map">
      <img className="farm-map-art" src={`${import.meta.env.BASE_URL}images/3d/farm.webp`} width="1384" height="1042" loading="lazy" decoding="async"
        alt="" />
      <span className="art-label">3D model · fictional farm</span>
      {storyPlants.map(item => <button className={`map-plant map-${item.icon}${memberProjects?.includes(item.id) ? " member-map-plant" : ""}`} type="button" key={item.id}
        style={{ left: `${item.x}%`, top: `${item.y}%` }} aria-pressed={plant.id === item.id}
        aria-label={`${item.name}, ${item.crop}, ${item.id}${memberProjects?.includes(item.id) ? ", your project" : ""}`} onClick={() => select(item)}>
        <Icon name={item.icon} size={24} /><span>{item.id}</span>
      </button>)}
    </div>
    <div className="map-info" aria-live="polite">
      <ArtBadge icon={plant.icon} size={76} />
      <p className="eyebrow accent">{plant.id} · {plant.crop}</p>
      <h3>{plant.name}</h3>
      <p>{farms[0]} · {plant.row}</p>
      <p>{plant.health} · Planted {plant.year}</p>
      {projectHref ? <a className="text-link" href={projectHref}>Open farm projects →</a> : memberProjects ? memberProjects.includes(plant.id) && <a className="text-link" href={`#/member/passport/${plant.id}`}>Open your farm passport →</a> :
        <a className="text-link" href="#/story/passport">Read its plant passport ↓</a>}
    </div>
  </div>
}

export function PlantPassport({ plant }: { plant: StoryPlant }) {
  return <article className="story-passport">
    <StoryImage file="plant-passport.webp" alt="Close-up of developing dates hanging from a palm" caption="Illustrative date palm crop photo" className="passport-photo" />
    <div className="passport-info" aria-live="polite">
      <p className="eyebrow accent">{plant.id} · {plant.crop}</p>
      <div className="passport-heading"><h3>{plant.name}</h3><span className="badge">{plant.health}</span></div>
      <dl className="story-facts">
        <div><dt>Farm location</dt><dd>{farms[0]}, fictional Liwa Oasis · {plant.row}</dd></div>
        <div><dt>Growing cycle</dt><dd>{plant.season}</dd></div>
        <div><dt>Expected harvest</dt><dd>{plant.harvest}</dd></div>
      </dl>
      <h4>Maintenance history</h4>
      <ul>{plant.care.map(note => <li key={note}>{note}</li>)}</ul>
    </div>
  </article>
}
