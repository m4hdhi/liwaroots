import { useState, type ReactNode } from 'react'
import { money, type OrderFulfilment } from '../data/demo'
import { fulfilments } from '../data/harvest'
import type { Demo } from '../data/useDemo'
import { ProductCatalog } from './ProductCatalog'
import { Dialog, Select } from './UI'

export function Marketplace({ demo, heading, onOrder }: {
  demo: Demo
  heading: (cart: ReactNode) => ReactNode
  onOrder: (orderIds: number[], fulfilment: OrderFulfilment) => void
}) {
  const [showCart, setShowCart] = useState(false)
  const [placing, setPlacing] = useState(false)
  const [guest, setGuest] = useState({ name: '', contact: '' })
  const [fulfilment, setFulfilment] = useState<OrderFulfilment>('Farm collection')
  const asMember = demo.session?.user.role === 'member'
  const needsContact = !asMember && demo.session?.workspace.kind !== 'demo'
  const items = demo.listings.filter(item => demo.cart[item.id] > 0)
  const changeQuantity = (id: string, by: number) => demo.setCart(previous => ({ ...previous, [id]: Math.max(0, (previous[id] || 0) + by) }))
  const unavailable = items.some(item => item.available === false)
  const total = items.reduce((sum, item) => sum + item.price * demo.cart[item.id], 0)
  const cart = <button className="button" onClick={() => setShowCart(true)}>Cart ({items.reduce((sum, item) => sum + demo.cart[item.id], 0)})</button>
  return <>{heading(cart)}
    <ProductCatalog products={demo.listings} action={item => <button className="button small secondary" onClick={() => {
      changeQuantity(item.id, 1)
      demo.setNotice(`${item.name} added to your cart.`)
    }}>Add to cart</button>} />
    {showCart && <Dialog title="Shopping cart" close={() => setShowCart(false)}>
      {items.length === 0 && <p>Your cart is empty.</p>}
      <ul className="cart-list">{items.map(item => <li key={item.id}><span>{item.name} × {demo.cart[item.id]}{item.available === false ? ' · Unavailable' : ''}</span><div className="actions"><button className="icon-button" aria-label={`Remove one ${item.name}`} onClick={() => changeQuantity(item.id, -1)}>−</button><button className="icon-button" disabled={item.available === false} aria-label={`Add one ${item.name}`} onClick={() => changeQuantity(item.id, 1)}>+</button></div></li>)}</ul>
      <p><strong>Total {money(total)}</strong></p>
      {items.length > 0 && <Select label="Collection or delivery" value={fulfilment} options={fulfilments} change={value => setFulfilment(value as OrderFulfilment)} />}
      {items.length > 0 && asMember && <p className="hint">Ordering as {demo.session?.user.name}. The farm sees your name and the order appears in My orders.</p>}
      {items.length > 0 && !asMember && <div className="form-stack">
        <label className="field">Your name{needsContact ? '' : ' (optional)'}<input value={guest.name} maxLength={60} required={needsContact} autoComplete="name"
          onChange={event => setGuest({ ...guest, name: event.target.value })} /></label>
        <label className="field">Phone or email{needsContact ? '' : ' (optional)'}<input value={guest.contact} maxLength={120} required={needsContact} autoComplete="tel"
          onChange={event => setGuest({ ...guest, contact: event.target.value })} /></label>
      </div>}
      <p className="hint">No online payment. The farm confirms your order and you pay at collection or delivery.</p>
      <button className="button" disabled={!items.length || unavailable || placing || (needsContact && (!guest.name.trim() || guest.contact.trim().length < 5))} onClick={async () => {
        if (unavailable || !items.length) return
        setPlacing(true)
        const orderIds = await demo.act.checkout({ name: guest.name.trim() || undefined, contact: guest.contact.trim() || undefined }, fulfilment)
        setPlacing(false)
        if (!orderIds) return
        demo.setCart({})
        setShowCart(false)
        onOrder(orderIds, fulfilment)
      }}>{placing ? 'Placing order…' : 'Place order'}</button>
    </Dialog>}
  </>
}
