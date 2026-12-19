import { useState, type ReactNode } from 'react'
import { money, type OrderFulfilment } from '../data/demo'
import { fulfilments } from '../data/harvest'
import type { Demo } from '../data/useDemo'
import { AddressField, ContactField, demoDeliveryHint } from './DeliveryFields'
import { ProductCatalog, ProductImage } from './ProductCatalog'
import { Dialog, Icon, Select } from './UI'

export function Marketplace({ demo, heading, empty, onOrder }: {
  demo: Demo
  heading: (cart: ReactNode) => ReactNode
  /** Shown when no farm lists anything yet. */
  empty?: ReactNode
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
  const count = items.reduce((sum, item) => sum + demo.cart[item.id], 0)
  const farmCount = new Set(items.map(item => item.farm)).size
  const fictional = new Set(demo.marketFarms.filter(farm => farm.fictional).map(farm => farm.name))
  const cart = <button className="button cart-button" onClick={() => { setFailed(false); setShowCart(true) }}>
    <Icon name="basket" size={18} /> Cart ({count}){count > 0 && <span className="cart-button-total">· {money(total)}</span>}
  </button>
  return <>{heading(cart)}
    <ProductCatalog products={demo.listings} loading={demo.marketLoading} empty={empty} fictional={fictional} quantity={item => demo.cart[item.id] || 0}
      action={item => <button className="button small" onClick={() => {
        changeQuantity(item.id, 1)
        demo.setNotice(`${item.name} added to your cart.`)
      }}>Add to cart<span className="sr-only">: {item.name}</span></button>} />
    {count > 0 && !showCart && <div className="cart-bar">
      <p><strong>{count} {count === 1 ? 'item' : 'items'}</strong> · {money(total)}</p>
      <button type="button" className="button small light" onClick={() => { setFailed(false); setShowCart(true) }}>View cart <Icon name="arrow" size={16} /></button>
    </div>}
    {showCart && <Dialog title="Shopping cart" className="cart-dialog" close={() => setShowCart(false)}>
      {items.length === 0 && <div className="cart-empty">
        <span className="feature-icon"><Icon name="basket" size={22} /></span>
        <p><strong>Your cart is empty.</strong></p>
        <p className="hint">Add dates, honey or seasonal produce from the farms.</p>
        <button type="button" className="button small secondary" onClick={() => setShowCart(false)}>Browse products</button>
      </div>}
      {items.length > 0 && <ul className="cart-list">{items.map(item => <li key={item.id}>
        <ProductImage product={item} className="cart-thumb" />
        <div className="cart-line">
          <strong><bdi>{item.name}</bdi></strong>
          <span><bdi>{item.farm}</bdi> · {money(item.price)} each{item.available === false ? ' · Unavailable' : ''}</span>
        </div>
        <div className="cart-stepper">
          <button type="button" className="icon-button" aria-label={`Remove one ${item.name}`} onClick={() => changeQuantity(item.id, -1)}>−</button>
          <output aria-label={`${item.name} quantity`}>{demo.cart[item.id]}</output>
          <button type="button" className="icon-button" disabled={item.available === false} aria-label={`Add one ${item.name}`} onClick={() => changeQuantity(item.id, 1)}>+</button>
        </div>
        <strong className="cart-line-total">{money(item.price * demo.cart[item.id])}</strong>
      </li>)}</ul>}
      {items.length > 0 && <div className="cart-summary">
        <p><span>{count} {count === 1 ? 'item' : 'items'}{farmCount > 1 ? ` from ${farmCount} farms` : ''}</span><strong>Total {money(total)}</strong></p>
        {farmCount > 1 && <p className="hint">Each farm receives its own order, so you get one order number per farm.</p>}
      </div>}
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
        {delivery && <AddressField value={buyer.address} change={address => setBuyer({ ...buyer, address })} />}
        {!asMember && <label className="field">Your name{needsName ? '' : ' (optional)'}<input value={buyer.name} maxLength={60} required={needsName} dir="auto" autoComplete="name"
          onChange={event => setBuyer({ ...buyer, name: event.target.value })} /></label>}
        {(delivery || !asMember) && <ContactField value={buyer.contact} required={needsContact} change={contact => setBuyer({ ...buyer, contact })} />}
        {delivery && inDemo && <p className="hint">{demoDeliveryHint}</p>}
        {asMember && <p className="hint">Ordering as <bdi>{demo.session?.user.name}</bdi>. The farm sees your name{delivery ? ', address and contact' : ''}, and the order appears in My orders.</p>}
        <p className="hint">No online payment. The farm confirms your order and you pay at collection or delivery.</p>
        {failed && demo.notice && <p className="notice" role="alert">{demo.notice}</p>}
        <div className="actions"><button className="button" disabled={unavailable || placing}>{placing ? 'Placing order…' : 'Place order'}</button></div>
      </form>}
    </Dialog>}
  </>
}
