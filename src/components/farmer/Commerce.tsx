import { useState } from 'react'
import { money, type OrderStatus, type Product } from '../../data/demo'
import type { Demo } from '../../data/useDemo'
import { PageHeading, Tile } from '../../layouts/Portal'
import { Dialog } from '../UI'

export function FarmProducts({ demo, farm }: { demo: Demo; farm: string }) {
  const [editing, setEditing] = useState<Product | 'new'>()
  const existing = editing && editing !== 'new' ? editing : undefined
  return <><PageHeading title="Products" description="Manage this farm’s simulated public marketplace listings."
    action={<button className="button" onClick={() => setEditing('new')}>Add listing</button>} />
    <div className="card-grid">{demo.listings.filter(item => item.farm === farm).map(item =>
      <Tile key={item.id} title={item.name} meta={item.category} detail={item.detail} icon={item.icon}>
        <strong>{money(item.price)}</strong><p>{item.available === false ? 'Unavailable' : 'Available'}</p>
        <button className="button small secondary" onClick={() => setEditing(item)}>Edit listing</button>
      </Tile>)}</div>
    {editing && <Dialog title={existing ? `Edit ${existing.name}` : 'Add demo listing'} close={() => setEditing(undefined)}>
      <form className="form-stack" onSubmit={event => {
        event.preventDefault()
        const fields = new FormData(event.currentTarget)
        const value = (key: string) => String(fields.get(key) ?? '').trim()
        if (!value('name') || !value('category')) return
        const item: Product = { id: existing?.id ?? `listing-${Date.now()}`, farm, icon: existing?.icon ?? 'basket',
          name: value('name'), category: value('category'), detail: value('detail'), price: Number(value('price')), available: fields.has('available') }
        demo.setListings(previous => existing ? previous.map(old => old.id === item.id ? item : old) : [...previous, item])
        demo.setNotice('Public demo listing updated.')
        setEditing(undefined)
      }}>
        <label className="field">Product name<input name="name" defaultValue={existing?.name} maxLength={45} required /></label>
        <label className="field">Category<input name="category" defaultValue={existing?.category} maxLength={25} required /></label>
        <label className="field">Details<input name="detail" defaultValue={existing?.detail} maxLength={75} /></label>
        <label className="field">Price (AED)<input name="price" type="number" min="0.01" max="10000" step="0.01" defaultValue={existing?.price} required /></label>
        <label className="check"><input name="available" type="checkbox" defaultChecked={existing?.available !== false} /> Available for simulated checkout</label>
        <button className="button">Save demo listing</button>
      </form>
    </Dialog>}
  </>
}

export function FarmOrders({ demo, farm }: { demo: Demo; farm: string }) {
  const orders = demo.orders.filter(order => order.farm === farm)
  function advance(id: number, status: OrderStatus) {
    demo.setOrders(previous => previous.map(order => order.id === id && (order.status ?? 'Pending') === status
      ? { ...order, status: status === 'Pending' ? 'Processing' : 'Completed' } : order))
  }
  return <><PageHeading title="Orders" description="Review marketplace orders and move them through simulated fulfilment." />
    {!orders.length && <p className="tile">No demo marketplace orders for this farm yet.</p>}
    <div className="card-grid">{orders.map(order => {
      const status = order.status ?? 'Pending'
      return <Tile key={order.id} title={order.items.map(item => item.name).join(', ')} meta={`Order ${order.id} · ${status}`} icon="basket">
        {order.items.map(item => <p key={item.name}>{item.quantity} × {item.name}</p>)}<strong>{money(order.total)}</strong>
        {status !== 'Completed' && <div className="actions"><button className="button small" onClick={() => advance(order.id, status)}>
          {status === 'Pending' ? 'Process order' : 'Complete order'}</button></div>}
      </Tile>
    })}</div>
  </>
}
