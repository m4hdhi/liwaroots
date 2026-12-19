import { useState } from 'react'
import { guestCount, type Role } from '../data/demo'
import type { Demo } from '../data/useDemo'
import { PageHeading, Tile } from '../layouts/Portal'
import { Dialog, EmptyArt, Select } from './UI'
import { StoryImage } from './story/StoryImage'

const photos: Record<string, [string, string]> = {
  grove: ['farm-experience.webp', 'A grower leads visitors through a palm grove'],
  planting: ['seedling.webp', 'A young seedling being planted'],
  education: ['membership-education.webp', 'An educator shows students a seedling'],
  'harvest-visit': ['orchard.webp', 'Fruit trees on a fictional oasis farm'],
  apiary: ['beehive.webp', 'A beekeeper inspects a hive frame'],
  tasting: ['community-tasting.webp', 'Guests tasting local produce together'],
}

type Experience = Demo['experiences'][number]

export function FarmerVisits({ demo, farm }: { demo: Demo; farm: string }) {
  const schedule = demo.experiences.filter(item => item.farm === farm)
  const booked = schedule.filter(item => demo.bookings[item.id])
  const upcoming = booked.filter(item => demo.visitStatuses[item.id] !== 'Completed')
  const calendar = schedule.filter(item => !upcoming.includes(item))
  return <><PageHeading title="Farm Visits" description="Review bookings for family visits, educational excursions and farm events." />
    <section><h2>Upcoming bookings</h2>
      {!upcoming.length && <EmptyArt name="calendar" title="No upcoming bookings"><p>Bookings for this farm appear here.</p></EmptyArt>}
      <ul className="farmer-list">{upcoming.map(item => {
        const status = demo.visitStatuses[item.id] ?? 'Requested'
        return <li key={item.id}><div><p className="eyebrow accent">{item.date}</p><strong>{item.name}</strong>
          <p>{guestCount(demo.bookings[item.id])} · {status}</p></div>
          <button className="button small" onClick={() => void demo.act.advanceVisit(item.id, status === 'Requested' ? 'Requested' : 'Confirmed')}>
            {status === 'Requested' ? 'Confirm booking' : 'Complete visit'}</button>
        </li>
      })}</ul>
    </section>
    {calendar.length > 0 && <section className="member-section"><h2>Farm calendar</h2>
      <ul className="farmer-list">{calendar.map(item => <li key={item.id}><div><strong>{item.name}</strong>
        <p>{item.date} · {item.detail}</p>{demo.visitStatuses[item.id] === 'Completed' && <p>Completed demo visit · {guestCount(demo.bookings[item.id])}</p>}</div></li>)}</ul>
    </section>}
  </>
}

export function Experiences({ role, demo, view, farm }: { role: Role; demo: Demo; farm?: string; view?: 'events' | 'education' }) {
  const [event, setEvent] = useState<Experience>()
  const [guests, setGuests] = useState('1')
  const [saving, setSaving] = useState(false)
  const entries = demo.experiences.filter(item => (!farm || item.farm === farm) && (view === 'events' ? item.id === 'tasting' :
    view === 'education' ? item.id === 'education' || item.id === 'planting' : item.id !== 'tasting'))
  const title = view === 'events' ? 'Events and Tastings' : view === 'education' ? 'Educational excursions' : 'Farm Visits'
  const book = (item: Experience) => {
    setEvent(item)
    setGuests(String(demo.bookings[item.id] || 1))
  }
  const placesLeft = (item: Experience) => Math.max(0, item.capacity - item.booked + (demo.bookings[item.id] || 0))
  async function save(task: Promise<boolean>) {
    setSaving(true)
    const ok = await task
    setSaving(false)
    if (ok) setEvent(undefined)
  }
  return <><PageHeading title={title} description="Seasonal activities from Liwa farms. Reserve ahead and the farm confirms your booking."
    action={view === 'education' ? <a className="button secondary" href="#/member/experiences">All farm visits</a> : undefined} />
    {!entries.length && <p className="tile">No demo activities are scheduled for this farm in this view.</p>}
    {role === 'member' ? <div className="project-grid">{entries.map(item => <article className="project-card" key={item.id}>
      <StoryImage file={(photos[item.id] ?? photos.grove)[0]} alt={(photos[item.id] ?? photos.grove)[1]} className="project-photo" />
      <div className="project-card-copy"><p className="eyebrow accent">{item.date}</p><h2>{item.name}</h2>
        <p>{item.farm} · {item.detail}</p>
        <p className="hint">{item.capacity - item.booked} of {item.capacity} places available</p>
        {demo.bookings[item.id] > 0 && <p>Your booking · {guestCount(demo.bookings[item.id])} · {demo.visitStatuses[item.id] ?? 'Requested'}</p>}
        {demo.visitStatuses[item.id] !== 'Completed' && (demo.bookings[item.id] > 0 || item.booked < item.capacity) &&
          <button className="button small secondary" onClick={() => book(item)}>{demo.bookings[item.id] ? 'Manage booking' : 'Book a visit'}</button>}
      </div>
    </article>)}</div> : <div className="card-grid">{entries.map(item => <Tile key={item.id} title={item.name} meta={`${item.date} · ${item.farm}`} detail={item.detail} icon="calendar">
      <p>{guestCount(demo.bookings[item.id] || 0)} booked · {item.capacity} places</p>
      {demo.bookings[item.id] > 0 && (() => {
        const status = demo.visitStatuses[item.id] ?? 'Requested'
        return <><p>Booking · {status}</p>{status !== 'Completed' && <button className="button small" onClick={() =>
          void demo.act.advanceVisit(item.id, status === 'Requested' ? 'Requested' : 'Confirmed')}>{status === 'Requested' ? 'Confirm booking' : 'Complete visit'}</button>}</>
      })()}
    </Tile>)}</div>}
    {event && <Dialog title={event.name} close={() => setEvent(undefined)}>
      <p>{event.date} · {event.farm}</p>
      <Select label="Guests" value={guests} options={Array.from({ length: Math.max(1, Math.min(event.id === 'education' ? event.capacity : 4, placesLeft(event))) }, (_, index) => String(index + 1))} change={setGuests} />
      <p className="hint">The farm confirms each request. Visits are free to request; no payment is collected.</p>
      <div className="actions"><button className="button" disabled={saving} onClick={() => void save(demo.act.book(event.id, Number(guests)))}>{demo.bookings[event.id] > 0 ? 'Update booking' : 'Request booking'}</button>
        {demo.bookings[event.id] > 0 && <button className="button secondary" disabled={saving} onClick={() => void save(demo.act.cancelBooking(event.id))}>Cancel booking</button>}</div>
    </Dialog>}
  </>
}
