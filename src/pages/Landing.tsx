import { useEffect, useRef, useState } from 'react'
import { Icon } from '../components/UI'
import { FarmMap, PlantPassport } from '../components/story/FarmStory'
import { ClubPreview, GivingFlow, HarvestPreview } from '../components/story/Participation'
import { StoryImage } from '../components/story/StoryImage'
import { LiveImpact } from '../components/story/LiveImpact'
import { storyPlants, type StoryPlant } from '../data/story'
import { Header, PublicFooter } from './Public'
import '../styles/story.css'

const offerings = [
  { icon: 'palm', title: 'Farm Memberships', text: 'Follow a palm, share a seasonal crop or support a new planting.', to: 'membership' },
  { icon: 'basket', title: 'Local Marketplace', text: 'Discover dates, orchard fruit and small-batch goods from independent growers.', to: 'marketplace' },
  { icon: 'sun', title: 'Agrotourism', text: 'Walk the groves, meet the growers and learn what thrives in the desert.', to: 'visits' },
  { icon: 'heart', title: 'Community Giving', text: 'See how the farm could put donated harvest to use.', to: 'giving' },
  { icon: 'group', title: 'Community Club', text: 'Join tastings, meet other members and vote on what farms might grow next.', to: 'club' },
  { icon: 'building', title: 'Education Membership', text: 'Explore guided farm visits, growing activities and group excursions.', to: 'programmes' },
]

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

export function Landing() {
  const [plant, setPlant] = useState<StoryPlant>(storyPlants[0])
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

  return <><Header /><main id="main-content" className="story" ref={main}>
    <section className="hero"><div className="hero-content">
      <p className="eyebrow"><span /> LIWA OASIS, ABU DHABI</p>
      <h1>Good things<br /> <em>grow together.</em></h1>
      <p>Get to know the farms of Liwa. Follow a plant from season to season, share in the harvest and meet the people who grow it.</p>
      <div className="actions"><a className="button light" href="#/about">Our mission ↓</a><a className="button glass" href="#/explore">Discover Liwa Roots</a></div>
    </div></section>

    <section className="story-space wrap mission" id="about">
      <div className="story-split" data-reveal>
        <div><p className="eyebrow accent">OUR MISSION</p><h2>Bring the farm closer to everyday life.</h2></div>
        <div className="story-copy"><p>Liwa Roots connects local farms with families, residents, students and organisations. Follow what grows, learn from farmers and take part in the life of a farm across the seasons.</p>
          <p>Memberships, farm visits and a local marketplace could help growers build year-round relationships with their communities.</p></div>
      </div>
      <StoryImage file="mission-farmer.webp" alt="A grower tending irrigation among date palms" className="mission-photo" />
    </section>

    <section className="wrap ecosystem-section" aria-labelledby="ecosystem-title" data-reveal>
      <div><p className="eyebrow accent">AGRICULTURE IN THE OASIS</p><h2 id="ecosystem-title">More grows here than dates.</h2></div>
      <p>Date palms are our first example. Explore Khalas, Medjool, Barhi, Dabbas, Lulu and Khenaizi alongside fig, pomegranate and citrus orchards, beekeeping and honey, vegetable greenhouses, herbs, seasonal crops and new planting projects.</p>
    </section>

    <section className="section wrap story-explore" id="explore">
      <p className="eyebrow accent">FROM FARM TO COMMUNITY</p>
      <h2>Find your place in the oasis</h2>
      <div className="public-grid" data-reveal>{offerings.map(item => <a className="offer" href={`#/story/${item.to}`} key={item.to}>
        <span className="feature-icon"><Icon name={item.icon} /></span>
        <h3>{item.title}</h3><p>{item.text}</p><span className="offer-arrow"><Icon name="arrow" size={19} /></span>
      </a>)}</div>
    </section>

    <section className="story-band dune-band" id="membership">
      <div className="wrap story-space story-split" data-reveal>
        <div className="story-copy"><p className="eyebrow accent">FAMILY MEMBERSHIP · PLANT OPTIONS</p><h2>Start with a plant.</h2>
          <p>Choose from crops a farm actually grows, such as date palms, figs, limes and pomegranates. Give your plant a name and follow it across the growing season.</p>
          <p className="hint">Membership is participation in a farm programme. Land ownership stays with the farm, and harvest depends on actual production.</p>
          <StoryImage file="membership-palm.webp" alt="A mature date palm growing in a sandy orchard" className="membership-palm-photo" />
        </div>
        <dl className="editorial-list">{memberships.map(([title, detail]) => <div key={title}><dt>{title}</dt><dd>{detail}</dd></div>)}</dl>
      </div>
    </section>

    <section className="wrap story-space" id="farm-map">
      <div className="story-intro" data-reveal><p className="eyebrow accent">ILLUSTRATIVE FARM MAP</p><h2>Walk the rows of Dune &amp; Date Farm.</h2>
        <p>Choose a plant to see its ID, crop and condition at this fictional farm.</p></div>
      <FarmMap plant={plant} select={setPlant} />
    </section>

    <section className="story-band palm-band" id="passport">
      <div className="wrap story-space">
        <div className="story-intro" data-reveal><p className="eyebrow">DIGITAL PLANT PASSPORT</p><h2>A growing record for each plant.</h2>
          <p>A passport brings together the plant’s name, photographs and grower notes. This example follows the plant you selected on the map.</p></div>
        <PlantPassport plant={plant} />
      </div>
    </section>

    <section className="wrap story-space" id="programmes">
      <div className="story-intro" data-reveal><p className="eyebrow accent">MEMBERSHIP PROGRAMMES</p><h2>Make the season yours.</h2>
        <p>Pick the programme that fits how you want to take part in farm life.</p></div>
      <div className="programme-cards" data-reveal>{programmes.map(programme => <article className="programme-card" key={programme.title}>
        <StoryImage file={programme.photo} alt={programme.alt} className="programme-photo" />
        <div className="programme-copy"><h3>{programme.title}</h3><p>{programme.audience}</p>
          <ul>{programme.benefits.map(benefit => <li key={benefit}>{benefit}</li>)}</ul>
        </div>
      </article>)}</div>
    </section>

    <section className="story-band harvest-band" id="harvest">
      <div className="wrap story-space story-split" data-reveal>
        <div className="story-copy"><p className="eyebrow accent">YOUR HARVEST, YOUR CHOICE</p><h2>Decide where your harvest goes.</h2>
          <p>Keep available produce for your family or donate a share to the farm or platform for community use.</p>
          <a className="text-link" href="#/story/giving">See what happens to donated produce ↓</a></div>
        <HarvestPreview />
      </div>
    </section>

    <section className="wrap story-space story-split" id="giving" data-reveal>
      <StoryImage file="community-giving.webp" alt="Hands packing dates into cardboard produce boxes" className="giving-photo" />
      <GivingFlow />
    </section>

    <section id="marketplace" className="market-story">
      <StoryImage file="marketplace-products.webp" alt="Dates, figs, honey and an orchard produce box" className="story-panorama" />
      <div className="wrap story-space story-split" data-reveal>
        <div><p className="eyebrow accent">PUBLIC MARKETPLACE</p><h2>Shop with the seasons.</h2></div>
        <div className="story-copy"><p>Explore dates, pantry goods and orchard produce from independent farms. A future marketplace could offer seasonal farm boxes, gift collections and institutional orders for schools and organisations.</p>
          <p>Farms offer home delivery or collection during a farm visit. Anyone can browse and order without membership or login, and pay the farm at collection or delivery.</p>
          <a className="button" href="#/marketplace">Browse the public marketplace <Icon name="arrow" size={18} /></a></div>
      </div>
    </section>

    <section className="story-band visit-band" id="visits">
      <div className="wrap story-space story-split" data-reveal>
        <StoryImage file="farm-experience.webp" alt="A grower leading visitors through rows of date palms" className="visit-photo" />
        <div className="story-copy"><p className="eyebrow accent">AGROTOURISM</p><h2>Spend a day in the grove.</h2>
          <p>Book guided farm visits in advance and use the family access included with membership. Join seasonal harvesting, help with planting or sit down for a tasting with a grower.</p>
          <p>Schools and education groups could arrange excursions around irrigation, crop cycles and farming in an arid climate.</p>
          <a className="text-link" href="#/member/experiences">Explore farm visits →</a></div>
      </div>
    </section>

    <section className="wrap story-space story-split" id="club" data-reveal>
      <div className="story-copy"><p className="eyebrow accent">COMMUNITY CLUB</p><h2>Have a say in what grows next.</h2>
        <p>Family Membership includes the Community Club. Take part in tastings and events, give growers feedback on products, and vote on future crops.</p>
        <StoryImage file="community-tasting.webp" alt="Guests sharing dates and tea at an outdoor farm tasting" className="club-photo" />
      </div>
      <ClubPreview />
    </section>

    <section className="story-band impact-band" id="impact">
      <div className="wrap story-space story-split" data-reveal>
        <div className="story-copy"><p className="eyebrow accent">COMMUNITY IMPACT</p><h2>Keep more of the value close to the farm.</h2>
          <p>These are potential benefits of the Liwa Roots concept.</p></div>
        <dl className="editorial-list">
          <div><dt>Farmers</dt><dd>Build longer relationships with households and find new channels for seasonal produce.</dd></div>
          <div><dt>Families</dt><dd>See how food is grown and spend time together participating in the harvest.</dd></div>
          <div><dt>Educational institutions</dt><dd>Connect lessons to local agriculture through farm excursions.</dd></div>
          <div><dt>Local businesses</dt><dd>Source locally, offer seasonal gifts or support growing programmes.</dd></div>
          <div><dt>Community organisations</dt><dd>Explore ways to coordinate harvest giving through authorised partners.</dd></div>
        </dl>
      </div>
      <div className="wrap"><LiveImpact /></div>
    </section>

    <section className="approach story-cta" id="start"><div className="wrap" data-reveal>
      <p className="eyebrow">TATWEER HACKATHON · TRACK 2</p><h2>See Liwa Roots in action.</h2>
      <p>Each demo opens a private sandbox with fictional farms, saved on our server for seven days, and you can open the other role on your phone. Growers and families can also create live accounts. The photographs are generated illustrations of UAE farm life.</p>
      <div className="actions"><a className="button light" href="#/member">Member demo <Icon name="arrow" size={17} /></a><a className="button light" href="#/farmer">Farmer demo <Icon name="arrow" size={17} /></a><a className="button glass" href="#/marketplace">Public marketplace <Icon name="arrow" size={17} /></a><a className="button glass" href="#/login">Sign in or join <Icon name="arrow" size={17} /></a></div>
    </div></section>
  </main><PublicFooter /></>
}
