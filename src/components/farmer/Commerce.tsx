import { useState } from 'react'
import { money, type OrderStatus, type Product } from '../../data/demo'
import type { Demo } from '../../data/useDemo'
import { PageHeading, Tile } from '../../layouts/Portal'
import { Dialog, EmptyArt } from '../UI'

export function FarmProducts({ demo, farm }: { demo: Demo; farm: string }) {
  const [editing, setEditing] = useState<Product | 'new'>()
  const existing = editing && editing !== 'new' ? editing : undefined
  return <><PageHeading title="Products" description="Manage this farm’s public marketplace listings."
    action={<button className="button" onClick={() => setEditing('new')}>Add listing</button>} />
    <div className="card-grid">{demo.listings.filter(item => item.farm === farm).map(item =>
      <Tile key={item.id} title={item.name} meta={item.category} detail={item.detail} icon={item.icon}>
        <strong>{money(item.price)}</strong><p>{item.available === false ? 'Unavailable' : 'Available'}</p>
        <button className="button small secondary" onClick={() => setEditing(item)}>Edit listing</button>
      </Tile>)}</div>
    {editing && <Dialog title={existing ? `Edit ${existing.name}` : 'Add listing'} close={() => setEditing(undefined)}>
      <form className="form-stack" onSubmit={async event => {
        event.preventDefault()
        const fields = new FormData(event.currentTarget)
        const value = (key: string) => String(fields.get(key) ?? '').trim()
        if (!value('name') || !value('category')) return
        const ok = await demo.act.saveListing(existing?.id, { farm, name: value('name'), category: value('category'), detail: value('detail'),
          price: Number(value('price')), available: fields.has('available') })
        if (ok) setEditing(undefined)
      }}>
        <label className="field">Product name<input name="name" defaultValue={existing?.name} maxLength={45} required dir="auto" /></label>
        <label className="field">Category<input name="category" defaultValue={existing?.category} maxLength={25} required /></label>
        <label className="field">Details<input name="detail" defaultValue={existing?.detail} maxLength={75} /></label>
        <label className="field">Price (AED)<input name="price" type="number" min="0.01" max="10000" step="0.01" defaultValue={existing?.price} required /></label>
        <label className="check"><input name="available" type="checkbox" defaultChecked={existing?.available !== false} /> Available to order</label>
        <button className="button">Save listing</button>
      </form>
    </Dialog>}
  </>
}

export function FarmOrders({ demo, farm }: { demo: Demo; farm: string }) {
  const orders = demo.orders.filter(order => order.farm === farm)
  function advance(id: number, status: OrderStatus) {
    if (status !== 'Completed') void demo.act.advanceOrder(id, status)
  }
  return <><PageHeading title="Orders" description="Review marketplace orders and move them through fulfilment. Payment is arranged at collection or delivery." />
    {!orders.length && <EmptyArt name="dates" title="No orders yet"><p>Marketplace orders for this farm appear here.</p></EmptyArt>}
    <div className="card-grid">{orders.map(order => {
      const status = order.status ?? 'Pending'
      return <Tile key={order.id} title={order.items.map(item => item.name).join(', ')} meta={`Order ${order.id} · ${status}${order.fulfilment ? ` · ${order.fulfilment}` : ''}`} icon="basket">
        {order.items.map(item => <p key={item.name}>{item.quantity} × {item.name}</p>)}<strong>{money(order.total)}</strong>
        {order.customer && <p className="hint">Customer · <bdi>{order.customer}</bdi>{order.contact && <> · <bdi>{order.contact}</bdi></>}</p>}
        {order.fulfilment === 'Home delivery' && <p className="hint">Deliver to · {order.address ? <bdi>{order.address}</bdi> : 'No address was given with this order'}</p>}
        {status !== 'Completed' && <div className="actions"><button className="button small" onClick={() => advance(order.id, status)}>
          {status === 'Pending' ? 'Process order' : 'Complete order'}</button></div>}
      </Tile>
    })}</div>
  </>
}
