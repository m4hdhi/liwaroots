import { useEffect, useRef, useState } from 'react'
import { Art, ArtBadge, Icon } from '../components/UI'
import { FarmMap, PlantPassport } from '../components/story/FarmStory'
import { ClubPreview, GivingFlow, HarvestPreview } from '../components/story/Participation'
import { FilmBand } from '../components/story/FilmBand'
import { RootsStory } from '../components/story/RootsStory'
import { StoryImage } from '../components/story/StoryImage'
import { LiveImpact } from '../components/story/LiveImpact'
import { HomeTour } from '../components/tours'
import { storyPlants, type StoryPlant } from '../data/story'
import { Header, PublicFooter } from './Public'
import '../styles/story.css'
import '../styles/home.css'

const offerings = [
  { photo: 'membership-family.webp', title: 'Follow a palm', text: 'Name it. Watch it grow.', to: 'farm-map' },
  { photo: 'farm-experience.webp', title: 'Visit a farm', text: 'Walk the groves with a grower.', to: 'visits' },
  { photo: 'marketplace-products.webp', title: 'Buy local', text: 'Dates, fruit and honey.', to: 'marketplace' },
  { photo: 'community-giving.webp', title: 'Share your harvest', text: 'Keep it or give it.', to: 'harvest' },
  { photo: 'community-tasting.webp', title: 'Join the club', text: 'Taste, meet and vote.', to: 'club' },
  { photo: 'membership-education.webp', title: 'Bring your school', text: 'Lessons under the palms.', to: 'programmes' },
]

const crops = [
  ['medjool', 'Medjool'], ['honey', 'Honey'], ['barhi', 'Barhi'], ['orchard', 'Orchard fruit'], ['dabbas', 'Dabbas'], ['greenhouse', 'Greenhouse'],
  ['lulu', 'Lulu'], ['herbs', 'Herbs'], ['khenaizi', 'Khenaizi'], ['beehive', 'Beehives'], ['seedling', 'New palms'],
] as const

const memberships = [
  ['Full plant', 'Follow a specific palm or tree through its growing cycle and share in its available harvest.'],
  ['Shared plant', 'Participate alongside other members and share the crop from one plant.'],
  ['Multiple plants', 'Follow several plants or crops across participating independent farms.'],
  ['New planting', 'Support a seedling and follow its progress as the farm establishes it.'],
  ['Gift membership', 'Give someone a season of updates and a connection to a local farm.'],
]

const programmes = [
  {
    title: 'Family Membership',
    photo: 'membership-family.webp',
    alt: 'A family walking between rows of date palms',
    audience: 'For individuals and families · Monthly or annual',
    benefits: [
      'Choose a full plant, a shared plant, multiple plants or a new planting.',
      'Name your plant and follow its digital passport, farm updates and harvest progress.',
      'Receive or donate your share of the available harvest.',
      'Book included guided family farm visits in advance.',
      'Take part in community events, tastings and votes.',
    ],
  },
  {
    title: 'Education Membership',
    photo: 'membership-education.webp',
    alt: 'Students and an educator examining a young plant outdoors',
    audience: 'For students, nurseries, schools, colleges and universities',
    benefits: [
      'Visit a farm with a guide and take part in agricultural learning programmes.',
      'Plant seedlings and join seasonal harvesting activities.',
      'Arrange organised group excursions by advance booking.',
    ],
  },
]

const base = import.meta.env.BASE_URL

export function Landing() {
  const [plant, setPlant] = useState<StoryPlant>(storyPlants[0])
  const [cropsPaused, setCropsPaused] = useState(false)
  const main = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('revealed')
        observer.unobserve(entry.target)
      }
    }, { threshold: 0.1 })
    main.current?.querySelectorAll('[data-reveal]').forEach(element => observer.observe(element))
    return () => observer.disconnect()
  }, [])

  // More details opens one section at a time; a click on the open one's summary does nothing, so one always stays open.
  useEffect(() => {
    const keep = (event: MouseEvent) => {
      const summary = (event.target as Element | null)?.closest?.('summary')
      const details = summary?.parentElement
      if (details instanceof HTMLDetailsElement && details.getAttribute('name') && details.open && details.querySelector(':scope > summary') === summary) event.preventDefault()
    }
    document.addEventListener('click', keep)
    return () => document.removeEventListener('click', keep)
  }, [])

  return <><Header /><main id="main-content" className="story" ref={main}>
    <RootsStory />

    <FilmBand id="about" titleId="about-title" film="farm-visit.mp4" poster="farm-visit.webp"
      label="Film: a farmer hands a basket of dates to a visiting family. They wave goodbye and walk home between rows of palms, past newly planted ones.">
      <h2 id="about-title">Know who grows your dates.</h2><p>Liwa Roots brings farms, families and schools together all year.</p>
    </FilmBand>

    <section className="wrap home-space" id="explore" aria-labelledby="explore-title">
      <h2 id="explore-title">What would you like to do?</h2>
      <div className="photo-tiles" data-reveal>{offerings.map(item => <a className="photo-tile" href={`#/story/${item.to}`} key={item.to}>
        <img src={`${base}images/${item.photo}`} alt="" width="1200" height="800" loading="lazy" decoding="async" />
        <span><strong>{item.title}</strong><small>{item.text}</small></span>
        <i aria-hidden="true"><Icon name="arrow" size={19} /></i>
      </a>)}</div>
    </section>

    <section className="home-space crops" id="crops" aria-labelledby="crops-title">
      <div className="wrap crops-heading"><h2 id="crops-title">More grows here than dates.</h2>
        <button type="button" className="button small secondary" onClick={() => setCropsPaused(!cropsPaused)} aria-pressed={cropsPaused}>{cropsPaused ? 'Play' : 'Pause'}</button></div>
      <div className="crop-window" tabIndex={0} role="region" aria-label="Crops from the oasis"><ul className={cropsPaused ? 'crop-track paused' : 'crop-track'}>
        {[0, 1].map(copy => crops.map(([file, name]) => <li key={`${copy}-${file}`} aria-hidden={copy === 1 || undefined}>
          <img src={`${base}images/${file}.webp`} alt="" width="1200" height="800" loading="lazy" decoding="async" /><span>{name}</span>
        </li>))}
      </ul></div>
    </section>

    <section className="wrap home-space" id="farm-map" aria-labelledby="map-title">
      <div className="story-intro" data-reveal><h2 id="map-title">Tap a plant to meet it.</h2></div>
      <FarmMap plant={plant} select={setPlant} />
    </section>

    <section className="story-band palm-band" id="passport" aria-labelledby="passport-title">
      <div className="wrap home-space">
        <div className="story-intro" data-reveal><h2 id="passport-title">Every plant has its own diary.</h2></div>
        <PlantPassport plant={plant} />
      </div>
    </section>

    <section className="wrap home-space story-split" id="harvest" aria-labelledby="harvest-title">
      <StoryImage file="community-giving.webp" alt="Hands packing dates into cardboard boxes" className="giving-photo" />
      <div className="story-copy"><h2 id="harvest-title">Your harvest. You decide.</h2><HarvestPreview /></div>
    </section>

    <section className="photo-band" id="marketplace" aria-labelledby="market-title">
      <img src={`${base}images/marketplace-products.webp`} alt="Dates, figs, honey and a box of orchard fruit" width="1200" height="800" loading="lazy" decoding="async" />
      <div className="wrap" data-reveal><h2 id="market-title">Straight from the farm.</h2><p>No membership needed. Pay the farm when you get your order.</p>
        <a className="button light" href="#/marketplace">Open the marketplace <Icon name="arrow" size={18} /></a></div>
    </section>

    <section className="wrap home-space story-split" id="club" aria-labelledby="club-title">
      <div className="story-copy"><h2 id="club-title">Vote on what grows next.</h2><ClubPreview /></div>
      <StoryImage file="community-tasting.webp" alt="Guests sharing dates and tea at a farm tasting" className="giving-photo" />
    </section>

    <section className="photo-band" id="visits" aria-labelledby="visits-title">
      <img src={`${base}images/farm-experience.webp`} alt="A grower leading visitors through rows of date palms" width="1200" height="800" loading="lazy" decoding="async" />
      <div className="wrap" data-reveal><h2 id="visits-title">Spend a day in the grove.</h2><p>Harvest, plant or taste dates with a grower.</p>
        <a className="button light" href="#/member/experiences">See farm visits <Icon name="arrow" size={18} /></a></div>
    </section>

    <section className="wrap home-space" id="impact"><LiveImpact /></section>

    <section className="wrap home-space home-more" id="more" aria-labelledby="more-title">
      <h2 id="more-title">More details</h2>
      <details id="membership" name="more-info" open><summary><span className="more-title"><ArtBadge name="palm" size={52} />Ways to follow a plant</span></summary>
        <div className="more-body">
          <dl className="editorial-list">{memberships.map(([title, detail]) => <div key={title}><dt>{title}</dt><dd>{detail}</dd></div>)}</dl>
          <p className="hint">Membership is participation in a farm programme. Land ownership stays with the farm, and harvest depends on actual production.</p>
        </div>
      </details>
      <details id="programmes" name="more-info"><summary><span className="more-title"><ArtBadge name="family" size={52} />Family and school programmes</span></summary>
        <div className="more-body programme-cards">{programmes.map(programme => <article className="programme-card" key={programme.title}>
          <StoryImage file={programme.photo} alt={programme.alt} className="programme-photo" />
          <div className="programme-copy"><h3>{programme.title}</h3><p>{programme.audience}</p>
            <ul>{programme.benefits.map(benefit => <li key={benefit}>{benefit}</li>)}</ul>
          </div>
        </article>)}</div>
      </details>
      <details id="giving" name="more-info"><summary><span className="more-title"><ArtBadge name="gift" size={52} />What happens to donated harvest</span></summary><div className="more-body"><GivingFlow /></div></details>
      <details id="benefits" name="more-info"><summary><span className="more-title"><ArtBadge name="beehive" size={52} />Who could benefit</span></summary>
        <div className="more-body"><p className="hint">These are potential benefits of the Liwa Roots concept.</p>
          <dl className="editorial-list">
            <div><dt>Farmers</dt><dd>Build longer relationships with households and find new channels for seasonal produce.</dd></div>
            <div><dt>Families</dt><dd>See how food is grown and spend time together participating in the harvest.</dd></div>
            <div><dt>Educational institutions</dt><dd>Connect lessons to local agriculture through farm excursions.</dd></div>
            <div><dt>Local businesses</dt><dd>Source locally, offer seasonal gifts or support growing programmes.</dd></div>
            <div><dt>Community organisations</dt><dd>Explore ways to coordinate harvest giving through authorised partners.</dd></div>
          </dl>
        </div>
      </details>
    </section>

    <section className="approach story-cta" id="start"><div className="wrap cta-grid" data-reveal>
      <div>
        <h2>Try it yourself.</h2>
        <p>Fictional farms, your own private demo.</p>
        <div className="actions"><a className="button light" href="#/member">Member demo <Icon name="arrow" size={17} /></a><a className="button light" href="#/farmer">Farmer demo <Icon name="arrow" size={17} /></a><a className="button glass" href="#/login">Sign in or join <Icon name="arrow" size={17} /></a></div>
      </div>
      <div className="cta-art" aria-hidden="true"><Art name="gate" size={320} small={false} /><Art name="family" size={240} small={false} /></div>
    </div></section>
  </main><PublicFooter /><HomeTour /></>
}
