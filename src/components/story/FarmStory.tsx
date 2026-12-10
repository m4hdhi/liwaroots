import { Icon } from '../UI'
import { StoryImage } from './StoryImage'
import { storyPlants, type StoryPlant } from '../../data/story'
import { farms } from '../../data/demo'

export function FarmMap({ plant, select, memberProjects, projectHref }: { projectHref?: string; plant: StoryPlant; select: (plant: StoryPlant) => void; memberProjects?: string[] }) {
  return <div className="farm-map-layout">
    <div className="farm-map">
      <svg viewBox="0 0 600 370" aria-hidden="true">
        <defs>
          <pattern id="farm-ridges" width="13" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(24)">
            <path d="M0 2h13" stroke="#f6d5a5" strokeWidth="2" opacity=".55" />
          </pattern>
        </defs>
        <path className="farm-shadow" d="M28 198 287 76 576 206 320 349Z" />
        <path fill="#ae7d4d" d="M25 169 318 311 576 171 576 201 318 342 25 199Z" />
        <path fill="#93623d" d="M318 311 576 171 576 201 318 342Z" />
        <path fill="#d6ae78" d="M25 169 283 45 576 171 318 311Z" />
        <path fill="url(#farm-ridges)" d="M25 169 283 45 576 171 318 311Z" />
        <path fill="#9ba074" d="M74 164 203 101 313 152 181 213ZM352 147 409 120 549 181 490 214ZM205 232 265 202 371 252 313 287Z" />
        <path fill="none" stroke="#f1d5a8" strokeWidth="19" strokeLinejoin="round" d="M127 115 408 250M385 92 146 227M411 249 490 208" />
        <path fill="none" stroke="#ae7c50" strokeDasharray="2 6" strokeWidth="1.5" d="M127 115 408 250M385 92 146 227M411 249 490 208" />
        <path fill="#dfb985" d="M264 116 305 135 305 101 264 82Z" />
        <path fill="#b98758" d="M305 135 348 113 348 80 305 101Z" />
        <path fill="#82492e" d="M251 85 297 62 359 85 308 111Z" />
        <path fill="#553828" d="M318 128v-15l11-6v15Z" />
        <path fill="#7c542f" d="M276 96l14 6v10l-14-7Z" />
        <g fill="#657451" opacity=".75">
          <ellipse cx="109" cy="165" rx="11" ry="5" /><ellipse cx="144" cy="147" rx="11" ry="5" />
          <ellipse cx="479" cy="167" rx="11" ry="5" /><ellipse cx="506" cy="181" rx="11" ry="5" />
          <ellipse cx="259" cy="231" rx="11" ry="5" /><ellipse cx="286" cy="244" rx="11" ry="5" />
        </g>
      </svg>
      {storyPlants.map(item => <button className={`map-plant map-${item.icon}${memberProjects?.includes(item.id) ? " member-map-plant" : ""}`} type="button" key={item.id}
        style={{ left: `${item.x / 6}%`, top: `${item.y / 3.7}%` }} aria-pressed={plant.id === item.id}
        aria-label={`${item.name}, ${item.crop}, ${item.id}${memberProjects?.includes(item.id) ? ", your project" : ""}`} onClick={() => select(item)}>
        <Icon name={item.icon} size={24} /><span>{item.id}</span>
      </button>)}
    </div>
    <div className="map-info" aria-live="polite">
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
