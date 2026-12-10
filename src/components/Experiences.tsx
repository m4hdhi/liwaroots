import { useState } from 'react'
import { experiences, type Role } from '../data/demo'
import type { Demo } from '../data/useDemo'
import { PageHeading, Tile } from '../layouts/Portal'
import { Dialog, Select } from './UI'
import { StoryImage } from './story/StoryImage'

const photos: Record<string, [string, string]> = {
  grove: ['farm-experience.webp', 'A grower leads visitors through a palm grove'],
  planting: ['seedling.webp', 'A young seedling being planted'],
  education: ['membership-education.webp', 'An educator shows students a seedling'],
  'harvest-visit': ['orchard.webp', 'Fruit trees on a fictional oasis farm'],
  apiary: ['beehive.webp', 'A beekeeper inspects a hive frame'],
  tasting: ['community-tasting.webp', 'Guests tasting local produce together'],
}

export function FarmerVisits({ demo, farm }: { demo: Demo; farm: string }) {
  const schedule = experiences.filter(item => item.farm === farm)
  const booked = schedule.filter(item => demo.bookings[item.id])
  const upcoming = booked.filter(item => demo.visitStatuses[item.id] !== 'Completed')
  const calendar = schedule.filter(item => !upcoming.includes(item))
  return <><PageHeading title="Farm Visits" description="Review bookings for family visits, educational excursions and farm events." />
    <section><h2>Upcoming bookings</h2>
      {!upcoming.length && <p className="tile">No upcoming bookings for this demo farm yet.</p>}
      <ul className="farmer-list">{upcoming.map(item => {
        const status = demo.visitStatuses[item.id] ?? 'Requested'
        return <li key={item.id}><div><p className="eyebrow accent">{item.date}</p><strong>{item.name}</strong>
          <p>{demo.bookings[item.id]} guests · {status}</p></div>
          <button className="button small" onClick={() => demo.setVisitStatuses(previous =>
            (previous[item.id] ?? 'Requested') !== status ? previous : { ...previous, [item.id]: status === 'Requested' ? 'Confirmed' : 'Completed' }
          )}>{status === 'Requested' ? 'Confirm booking' : 'Complete visit'}</button>
        </li>
      })}</ul>
    </section>
    {calendar.length > 0 && <section className="member-section"><h2>Farm calendar</h2>
      <ul className="farmer-list">{calendar.map(item => <li key={item.id}><div><strong>{item.name}</strong>
        <p>{item.date} · {item.detail}</p>{demo.visitStatuses[item.id] === 'Completed' && <p>Completed demo visit · {demo.bookings[item.id]} guests</p>}</div></li>)}</ul>
    </section>}
  </>
}

export function Experiences({ role, demo, view, farm }: { role: Role; demo: Demo; farm?: string; view?: 'events' | 'education' }) {
  const [event, setEvent] = useState<(typeof experiences)[number]>()
  const [guests, setGuests] = useState('1')
  const entries = experiences.filter(item => (!farm || item.farm === farm) && (view === 'events' ? item.id === 'tasting' :
    view === 'education' ? item.id === 'education' || item.id === 'planting' : item.id !== 'tasting'))
  const title = view === 'events' ? 'Events and Tastings' : view === 'education' ? 'Educational excursions' : 'Farm Visits'
  const book = (item: (typeof experiences)[number]) => {
    setEvent(item)
    setGuests(String(demo.bookings[item.id] || 1))
  }
  return <><PageHeading title={title} description="Seasonal activities from illustrative farms. Reserve ahead using the demo booking."
    action={view === 'education' ? <a className="button secondary" href="#/member/experiences">All farm visits</a> : undefined} />
    {!entries.length && <p className="tile">No demo activities are scheduled for this farm in this view.</p>}
    {role === 'member' ? <div className="project-grid">{entries.map(item => <article className="project-card" key={item.id}>
      <StoryImage file={photos[item.id][0]} alt={photos[item.id][1]} className="project-photo" />
      <div className="project-card-copy"><p className="eyebrow accent">{item.date}</p><h2>{item.name}</h2>
        <p>{item.farm} · {item.detail}</p>
        {demo.bookings[item.id] > 0 && <p>Demo booking · {demo.visitStatuses[item.id] ?? 'Requested'}</p>}
        {demo.visitStatuses[item.id] !== 'Completed' && <button className="button small secondary" onClick={() => book(item)}>{demo.bookings[item.id] ? 'Manage demo booking' : 'Book a demo visit'}</button>}
      </div>
    </article>)}</div> : <div className="card-grid">{entries.map(item => <Tile key={item.id} title={item.name} meta={`${item.date} · ${item.farm}`} detail={item.detail} icon="calendar">
      <p>{demo.bookings[item.id] || 0} simulated guests · {item.capacity} places</p>
      {demo.bookings[item.id] > 0 && (() => {
        const status = demo.visitStatuses[item.id] ?? 'Requested'
        return <><p>Booking · {status}</p>{status !== 'Completed' && <button className="button small" onClick={() => {
          demo.setVisitStatuses(previous => (previous[item.id] ?? 'Requested') !== status ? previous :
            { ...previous, [item.id]: status === 'Requested' ? 'Confirmed' : 'Completed' })
        }}>{status === 'Requested' ? 'Confirm booking' : 'Complete visit'}</button>}</>
      })()}
    </Tile>)}</div>}
    {event && <Dialog title={event.name} close={() => setEvent(undefined)}>
      <p>{event.date} · {event.farm}</p>
      <Select label="Guests" value={guests} options={Array.from({ length: event.id === 'education' ? event.capacity : Math.min(4, event.capacity) }, (_, index) => String(index + 1))} change={setGuests} />
      <div className="actions"><button className="button" onClick={() => { demo.setBookings(previous => ({ ...previous, [event.id]: Number(guests) })); demo.setVisitStatuses(previous => ({ ...previous, [event.id]: 'Requested' })); demo.setNotice('Demo booking saved.'); setEvent(undefined) }}>Confirm demo booking</button>
        {demo.bookings[event.id] > 0 && <button className="button secondary" onClick={() => { demo.setBookings(previous => ({ ...previous, [event.id]: 0 })); demo.setVisitStatuses(previous => ({ ...previous, [event.id]: 'Requested' })); demo.setNotice('Demo booking cancelled.'); setEvent(undefined) }}>Cancel booking</button>}</div>
    </Dialog>}
  </>
}
