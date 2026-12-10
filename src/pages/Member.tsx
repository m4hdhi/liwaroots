import { useState } from 'react'
import { Dialog, Select } from '../components/UI'
import { Experiences } from '../components/Experiences'
import { crops, farms, plants, products, money, type Membership, type Plan } from '../data/demo'
import type { Demo } from '../data/useDemo'
import { PageHeading, Stats, Tile } from '../layouts/Portal'

const plans: Plan[] = ['Full plant', 'Shared plant', 'Multiple plants', 'New planting', 'Community club']
const plantFarm = (id: string) => plants.find(plant => plant.id === id)?.farm
const enrolledPlants = (memberships: Membership[]) => plants.filter(plant => memberships.some(item => !item.gift && item.plants.includes(plant.id)))
const link = (page: string) => `#/member/${page}`

function Join({ demo, close, startPlan, plantId }: { demo: Demo; close: () => void; startPlan: Plan; plantId?: string }) {
  const [plan, setPlan] = useState(startPlan)
  const [cycle, setCycle] = useState<Membership['cycle']>('Monthly')
  const [selected, setSelected] = useState(plantId ? [plantId] : [plants[0].id])
  const [farm, setFarm] = useState(plantFarm(selected[0]) || farms[0])
  const [crop, setCrop] = useState(crops[0])
  const [name, setName] = useState('')
  const [gift, setGift] = useState(false)
  const plantPlan = plan === 'Full plant' || plan === 'Shared plant' || plan === 'Multiple plants'
  const multiple = plan === 'Multiple plants'
  return <Dialog title="Set up a demo membership" close={close}>
    <form className="form-stack" onSubmit={event => {
      event.preventDefault()
      const membershipPlants = plantPlan ? selected : []
      const defaultName = plan === 'New planting' ? crop : plan
      const planting = plan === 'New planting' ? { farm, crop } : undefined
      demo.setMemberships(previous => [...previous, { id: Date.now(), name: name.trim() || defaultName, plants: membershipPlants, plan, cycle, gift, planting }])
      demo.setNotice(gift ? 'Demo gift membership created.' : 'Demo membership created. Family access is included.')
      close()
    }}>
      <Select label="Membership type" value={plan} options={plans} change={value => {
        setPlan(value as Plan)
        if (value !== 'Multiple plants') setSelected([selected[0] ?? plants[0].id])
      }} />
      <Select label="Subscription term" value={cycle} options={['Monthly', 'Annual']} change={value => setCycle(value as Membership['cycle'])} />
      {plantPlan && (multiple ? <fieldset className="plant-options"><legend>Choose at least two plants</legend>{plants.map(plant => <label key={plant.id}><input type="checkbox" checked={selected.includes(plant.id)} onChange={event => {
        setSelected(event.target.checked ? [...selected, plant.id] : selected.filter(id => id !== plant.id))
      }} /> {plant.name} · {plant.farm}</label>)}</fieldset> :
        <Select label="Plant" value={plants.find(plant => plant.id === selected[0])?.name || ''} options={plants.map(plant => plant.name)} change={value => setSelected(plants.filter(plant => plant.name === value).map(plant => plant.id))} />)}
      {plan === 'New planting' && <><Select label="Farm" value={farm} options={farms} change={setFarm} /><Select label="Crop" value={crop} options={crops} change={setCrop} /></>}
      <label className="field">{plan === 'Community club' ? 'Membership label' : 'Custom plant or group name'}<input value={name} maxLength={45} onChange={event => setName(event.target.value)} placeholder="Optional fictional name" /></label>
      <label className="check"><input type="checkbox" checked={gift} onChange={event => setGift(event.target.checked)} /> Make this a gift membership</label>
      <p className="hint">Family access is included. This is a simulated subscription.</p>
      <button className="button" disabled={plantPlan && selected.length < (multiple ? 2 : 1)}>Create demo membership</button>
    </form>
  </Dialog>
}

function Memberships({ demo }: { demo: Demo }) {
  const [join, setJoin] = useState<Plan>()
  return <><PageHeading title="My memberships" description="Manage your farm participation, gifts and club memberships." action={<button className="button" onClick={() => setJoin('Full plant')}>New membership</button>} />
    <div className="card-grid">{demo.memberships.map(item => <Tile key={item.id} title={item.name} meta={`${item.cycle} · ${item.plan}${item.gift ? ' · Gift' : ''}`} icon={item.plan === 'Community club' ? 'group' : 'palm'}>
      {item.plants.map(id => <p key={id}>{plants.find(plant => plant.id === id)?.name} · {plantFarm(id)}</p>)}
      {item.planting && <p>{item.planting.crop} · {item.planting.farm} · Planting planned</p>}
      <p>Family access included</p>
      {!item.gift && item.plants.length > 0 && <a className="text-link" href={link(`passport/${item.plants[0]}`)}>Open plant passport →</a>}
    </Tile>)}</div>
    {join && <Join demo={demo} close={() => setJoin(undefined)} startPlan={join} />}
  </>
}

function Catalog({ demo }: { demo: Demo }) {
  const [farm, setFarm] = useState('All farms')
  const [crop, setCrop] = useState('All crops')
  const [choice, setChoice] = useState<{ plan: Plan; id?: string }>()
  const results = plants.filter(plant => (farm === 'All farms' || plant.farm === farm) && (crop === 'All crops' || plant.crop === crop))
  return <><PageHeading title="Plant catalog" description="Explore crops from independent demo farms across the oasis." action={<button className="button" onClick={() => setChoice({ plan: 'New planting' })}>Support a new planting</button>} />
    <div className="filters"><Select label="Farm" value={farm} options={['All farms', ...farms]} change={setFarm} /><Select label="Crop" value={crop} options={['All crops', ...crops]} change={setCrop} /></div>
    {results.length === 0 && <p className="tile">No plants match these filters.</p>}
    <div className="card-grid">{results.map(plant => <Tile key={plant.id} title={plant.name} meta={plant.farm} detail={plant.detail} icon={plant.icon}>
      <div className="actions"><a className="text-link" href={link(`passport/${plant.id}`)}>View passport →</a><button className="button small secondary" onClick={() => setChoice({ plan: 'Full plant', id: plant.id })}>Choose plant</button></div>
    </Tile>)}</div>
    {choice && <Join demo={demo} close={() => setChoice(undefined)} startPlan={choice.plan} plantId={choice.id} />}
  </>
}

function Passport({ demo, id }: { demo: Demo; id?: string }) {
  const plant = plants.find(item => item.id === id)
  if (!plant) return <><PageHeading title={id ? 'Plant passport unavailable' : 'Plant passports'} description="Follow the history and farm updates for your plants." />
    <div className="card-grid">{enrolledPlants(demo.memberships).map(item => <Tile key={item.id} title={item.name} meta={item.farm} icon={item.icon}><a className="text-link" href={link(`passport/${item.id}`)}>Open passport →</a></Tile>)}</div>
  </>
  const membership = demo.memberships.find(item => !item.gift && item.plants.includes(plant.id))
  return <><PageHeading title={membership && membership.plants.length === 1 ? membership.name : plant.name} description={`Digital plant passport · ${plant.id}`} />
    <div className="portal-banner"><p className="eyebrow">{plant.farm}</p><h2>{plant.name}</h2><p>{plant.detail}</p></div>
    <Stats values={[[plant.crop, 'Crop'], [plant.year, 'Planted'], [demo.harvests.find(item => item.plant === plant.id)?.status ?? 'Growing', 'Harvest status']]} />
    <h2>Farm updates</h2><div className="card-grid">{demo.updates.filter(item => item.farm === plant.farm).map((item, index) => <Tile key={index} title={item.title} detail={item.message} />)}</div>
    {membership && <a className="button" href={link('harvest')}>Go to my harvest</a>}
  </>
}

const kilos = (weight: number) => Number(weight.toFixed(2))

function HarvestAllocation({ demo }: { demo: Demo }) {
  const ready = demo.harvests.filter(item => item.status === 'Ready' && item.kilos > 0 && enrolledPlants(demo.memberships).some(plant => plant.id === item.plant))
  const [id, setId] = useState(ready[0]?.plant ?? '')
  const harvest = ready.find(item => item.plant === id) ?? ready[0]
  const [split, setSplit] = useState<number>()
  const percent = split ?? (harvest ? demo.allocations[harvest.plant] : undefined) ?? 25
  const giving = harvest ? kilos(harvest.kilos * percent / 100) : 0
  return <><PageHeading title="My harvest" description="Decide how to share the available harvest from your demo plants." />
    {harvest ? <div className="tile allocation">
      <label className="field">Available harvest<select value={harvest.plant} onChange={event => { setId(event.target.value); setSplit(undefined) }}>{ready.map(item => <option key={item.plant} value={item.plant}>{plants.find(plant => plant.id === item.plant)?.name} · {item.kilos} kg</option>)}</select></label>
      <Stats values={[[`${kilos(harvest.kilos - giving)} kg`, 'Personal use'], [`${giving} kg`, 'Community giving']]} />
      <label className="field">Community giving · {percent}%<input type="range" min="0" max="100" step="1" value={percent} onChange={event => setSplit(Number(event.target.value))} /></label>
      <p className="hint">{demo.allocations[harvest.plant] !== undefined ? `Saved demo allocation · ${demo.allocations[harvest.plant]}% for community giving.` : 'Allocations are simulated and depend on available harvest.'}</p>
      <button className="button" onClick={() => { demo.setAllocations(previous => ({ ...previous, [harvest.plant]: percent })); demo.setNotice('Demo harvest allocation confirmed.') }}>Confirm demo allocation</button>
    </div> : <p className="tile">There is no demo harvest ready for allocation yet.</p>}
  </>
}

function Marketplace({ demo }: { demo: Demo }) {
  const [category, setCategory] = useState('All products')
  const [showCart, setShowCart] = useState(false)
  const items = products.filter(item => demo.cart[item.id] > 0)
  const changeQuantity = (id: string, by: number) => demo.setCart(previous => ({ ...previous, [id]: Math.max(0, (previous[id] || 0) + by) }))
  const total = items.reduce((sum, item) => sum + item.price * demo.cart[item.id], 0)
  return <><PageHeading title="Marketplace" description="Explore locally grown produce and small-batch pantry goods in AED demo prices." action={<button className="button" onClick={() => setShowCart(true)}>Cart ({items.reduce((sum, item) => sum + demo.cart[item.id], 0)})</button>} />
    <div className="filters"><Select label="Category" value={category} options={['All products', ...new Set(products.map(item => item.category))]} change={setCategory} /></div>
    <div className="card-grid">{products.filter(item => category === 'All products' || item.category === category).map(item => <Tile key={item.id} title={item.name} detail={item.detail} meta={item.farm} icon={item.icon}>
      <div className="actions"><strong>{money(item.price)}</strong><button className="button small secondary" onClick={() => { changeQuantity(item.id, 1); demo.setNotice(`${item.name} added to the demo cart.`) }}>Add to cart</button></div>
    </Tile>)}</div>
    {showCart && <Dialog title="Demo shopping cart" close={() => setShowCart(false)}>
      {items.length === 0 && <p>Your cart is empty.</p>}
      <ul className="cart-list">{items.map(item => <li key={item.id}><span>{item.name} × {demo.cart[item.id]}</span><div className="actions"><button className="icon-button" aria-label={`Remove one ${item.name}`} onClick={() => changeQuantity(item.id, -1)}>−</button><button className="icon-button" aria-label={`Add one ${item.name}`} onClick={() => changeQuantity(item.id, 1)}>+</button></div></li>)}</ul>
      <p><strong>Total {money(total)}</strong></p>
      <button className="button" disabled={!items.length} onClick={() => {
        const orders = farms.flatMap((farm, index) => {
          const farmItems = items.filter(item => item.farm === farm)
          if (!farmItems.length) return []
          return [{ id: Date.now() + index, farm, total: farmItems.reduce((sum, item) => sum + item.price * demo.cart[item.id], 0), items: farmItems.map(item => ({ name: item.name, quantity: demo.cart[item.id] })) }]
        })
        demo.setOrders(previous => [...orders, ...previous]); demo.setCart({}); setShowCart(false); window.location.hash = link('orders')
      }}>Place simulated order</button>
    </Dialog>}
  </>
}

export function Orders({ demo, farm }: { demo: Demo; farm?: string }) {
  const orders = demo.orders.filter(order => !farm || order.farm === farm)
  return <><PageHeading title={farm ? 'Orders' : 'My orders'} description={farm ? `Simulated marketplace orders for ${farm}.` : 'Review your simulated marketplace orders.'} />
    <div className="card-grid">{orders.map(order => <Tile key={order.id} title={order.farm} meta="Simulated order" icon="basket">
      {order.items.map(item => <p key={item.name}>{item.quantity} × {item.name}</p>)}<strong>{money(order.total)}</strong>
    </Tile>)}</div>{!orders.length && <p className="tile">No simulated orders for this farm yet.</p>}
  </>
}

function Club({ demo }: { demo: Demo }) {
  const [join, setJoin] = useState(false)
  return <><PageHeading title="Community club" description="Shape what the demo farms grow and taste together." action={<button className="button" onClick={() => setJoin(true)}>Join the club</button>} /><div className="card-grid">
    <Tile title="What should we grow next?" detail="Choose a crop for a future community planting." icon="group">
      <div className="actions">{['Desert fig', 'Sweet lime', 'Pomegranate'].map(item => <button key={item} className={`button small ${demo.vote === item ? '' : 'secondary'}`} aria-pressed={demo.vote === item} onClick={() => { demo.setVote(item); demo.setNotice(`Demo vote saved for ${item}.`) }}>{item}</button>)}</div>
    </Tile><Tile title="Meet at the orchard" detail="Browse the next tasting and other farm experiences." icon="calendar"><a className="text-link" href={link('experiences')}>View farm experiences →</a></Tile>
  </div>{join && <Join demo={demo} startPlan="Community club" close={() => setJoin(false)} />}</>
}

function Impact({ demo }: { demo: Demo }) {
  const giving = demo.harvests.reduce((sum, item) => sum + item.kilos * (demo.allocations[item.plant] ?? 0) / 100, 0)
  return <><PageHeading title="My impact" description="A snapshot of your activity within the simulation." /><Stats values={[[`${kilos(giving)} kg`, 'Allocated to demo giving'], [demo.memberships.length, 'Demo memberships'], [Object.values(demo.bookings).filter(Boolean).length, 'Demo visits booked']]} />
    <a className="button secondary" href={link('harvest')}>Review harvest allocation</a></>
}

function Overview({ demo }: { demo: Demo }) {
  return <><PageHeading title="Your roots in Liwa" description="Follow your plants and see what’s happening across the oasis." />
    <div className="portal-banner"><p className="eyebrow">SEASONAL HARVEST</p><h2>From your plant, to your table.</h2><p>Check your available harvest and choose how to share it.</p><a className="button light small" href={link('harvest')}>Manage my harvest →</a></div>
    <Stats values={[[demo.memberships.length, 'Demo memberships'], [enrolledPlants(demo.memberships).length, 'Plants followed'], [demo.orders.length, 'Simulated orders']]} />
    <h2>What’s happening</h2><div className="card-grid">
      <Tile title="Follow your plants" detail="See the crop history, farm and latest notes for your plants." icon="palm"><a className="text-link" href={link('passport')}>Open plant passports →</a></Tile>
      <Tile title="Golden hour grove walk" detail="19 Dec 2026 · Dune & Date Farm" icon="calendar"><a className="text-link" href={link('experiences')}>Browse experiences →</a></Tile>
      {demo.updates.slice(0, 2).map((item, index) => <Tile key={index} title={item.title} meta={item.farm} detail={item.message} icon="leaf" />)}
    </div></>
}

export function Member({ page, id, demo }: { page: string; id?: string; demo: Demo }) {
  switch (page) {
    case 'memberships': return <Memberships demo={demo} />
    case 'catalog': return <Catalog demo={demo} />
    case 'passport': return <Passport demo={demo} id={id} />
    case 'harvest': return <HarvestAllocation demo={demo} />
    case 'marketplace': return <Marketplace demo={demo} />
    case 'orders': return <Orders demo={demo} />
    case 'experiences': return <Experiences demo={demo} role="member" />
    case 'club': return <Club demo={demo} />
    case 'impact': return <Impact demo={demo} />
    default: return <Overview demo={demo} />
  }
}
