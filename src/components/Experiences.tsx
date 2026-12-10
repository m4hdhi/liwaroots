import { useState } from 'react'
import { experiences, type Role } from '../data/demo'
import type { Demo } from '../data/useDemo'
import { PageHeading, Tile } from '../layouts/Portal'
import { Dialog, Select } from './UI'

export function Experiences({ role, demo }: { role: Role; demo: Demo }) {
  const [event, setEvent] = useState<(typeof experiences)[number]>()
  const [guests, setGuests] = useState('1')
  return <><PageHeading title={role === 'member' ? 'Farm experiences' : 'Experiences'} description="Seasonal visits and activities from the demo farms." />
    <div className="card-grid">{experiences.map(item => <Tile key={item.id} title={item.name} meta={`${item.date} · ${item.farm}`} detail={item.detail} icon="calendar">
      {role === 'member' ? <button className="button small secondary" onClick={() => { setEvent(item); setGuests(String(demo.bookings[item.id] || 1)) }}>{demo.bookings[item.id] ? 'Manage demo booking' : 'Book a demo visit'}</button>
        : <p>{demo.bookings[item.id] || 0} simulated guests · {item.capacity} places</p>}
    </Tile>)}</div>
    {event && <Dialog title={event.name} close={() => setEvent(undefined)}>
      <p>{event.date} · {event.farm}</p>
      <Select label="Guests" value={guests} options={['1', '2', '3', '4']} change={setGuests} />
      <div className="actions"><button className="button" onClick={() => { demo.setBookings(previous => ({ ...previous, [event.id]: Number(guests) })); demo.setNotice('Demo booking saved.'); setEvent(undefined) }}>Confirm demo booking</button>
        {demo.bookings[event.id] > 0 && <button className="button secondary" onClick={() => { demo.setBookings(previous => ({ ...previous, [event.id]: 0 })); demo.setNotice('Demo booking cancelled.'); setEvent(undefined) }}>Cancel booking</button>}</div>
    </Dialog>}
  </>
}
