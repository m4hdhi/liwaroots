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
  const [failed, setFailed] = useState(false)
  const [buyer, setBuyer] = useState({ name: '', contact: '', address: '' })
  const [fulfilment, setFulfilment] = useState<OrderFulfilment>('Farm collection')
  const asMember = demo.session?.user.role === 'member'
  const inDemo = demo.session?.workspace.kind === 'demo'
  const delivery = fulfilment === 'Home delivery'
  const needsName = !asMember && !inDemo
  const needsContact = delivery || needsName
  const items = demo.listings.filter(item => demo.cart[item.id] > 0)
  const changeQuantity = (id: string, by: number) => demo.setCart(previous => ({ ...previous, [id]: Math.max(0, (previous[id] || 0) + by) }))
  const unavailable = items.some(item => item.available === false)
  const total = items.reduce((sum, item) => sum + item.price * demo.cart[item.id], 0)
  const cart = <button className="button" onClick={() => { setFailed(false); setShowCart(true) }}>Cart ({items.reduce((sum, item) => sum + demo.cart[item.id], 0)})</button>
  return <>{heading(cart)}
    <ProductCatalog products={demo.listings} action={item => <button className="button small secondary" onClick={() => {
      changeQuantity(item.id, 1)
      demo.setNotice(`${item.name} added to your cart.`)
    }}>Add to cart</button>} />
    {showCart && <Dialog title="Shopping cart" close={() => setShowCart(false)}>
      {items.length === 0 && <p>Your cart is empty.</p>}
      <ul className="cart-list">{items.map(item => <li key={item.id}><span>{item.name} × {demo.cart[item.id]}{item.available === false ? ' · Unavailable' : ''}</span><div className="actions"><button className="icon-button" aria-label={`Remove one ${item.name}`} onClick={() => changeQuantity(item.id, -1)}>−</button><button className="icon-button" disabled={item.available === false} aria-label={`Add one ${item.name}`} onClick={() => changeQuantity(item.id, 1)}>+</button></div></li>)}</ul>
      <p><strong>Total {money(total)}</strong></p>
      {items.length > 0 && <form className="form-stack" onSubmit={async event => {
        event.preventDefault()
        if (unavailable || placing) return
        setPlacing(true)
        const orderIds = await demo.act.checkout({
          fulfilment, name: buyer.name.trim() || undefined, contact: buyer.contact.trim() || undefined,
          address: delivery ? buyer.address.trim() : undefined,
        })
        setPlacing(false)
        setFailed(!orderIds)
        if (!orderIds) return
        demo.setCart({})
        setShowCart(false)
        onOrder(orderIds, fulfilment)
      }}>
        <Select label="Collection or delivery" value={fulfilment} options={fulfilments} change={value => setFulfilment(value as OrderFulfilment)} />
        {delivery && <label className="field">Delivery address<textarea rows={3} value={buyer.address} minLength={8} maxLength={300} required dir="auto" autoComplete="street-address"
          placeholder="Villa or building, street, area and city" onChange={event => setBuyer({ ...buyer, address: event.target.value })} /></label>}
        {!asMember && <label className="field">Your name{needsName ? '' : ' (optional)'}<input value={buyer.name} maxLength={60} required={needsName} dir="auto" autoComplete="name"
          onChange={event => setBuyer({ ...buyer, name: event.target.value })} /></label>}
        {(delivery || !asMember) && <label className="field">Phone or email{needsContact ? '' : ' (optional)'}<input value={buyer.contact} minLength={5} maxLength={120} required={needsContact} autoComplete="tel"
          onChange={event => setBuyer({ ...buyer, contact: event.target.value })} /></label>}
        {delivery && inDemo && <p className="hint">This is a demo, so use a made-up address and number.</p>}
        {asMember && <p className="hint">Ordering as <bdi>{demo.session?.user.name}</bdi>. The farm sees your name{delivery ? ', address and contact' : ''}, and the order appears in My orders.</p>}
        <p className="hint">No online payment. The farm confirms your order and you pay at collection or delivery.</p>
        {failed && demo.notice && <p className="notice" role="alert">{demo.notice}</p>}
        <div className="actions"><button className="button" disabled={unavailable || placing}>{placing ? 'Placing order…' : 'Place order'}</button></div>
      </form>}
    </Dialog>}
  </>
}
