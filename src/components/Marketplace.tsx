import { useState, type ReactNode } from 'react'
import { farms, money } from '../data/demo'
import type { Demo } from '../data/useDemo'
import { ProductCatalog } from './ProductCatalog'
import { Dialog } from './UI'

export function Marketplace({ demo, heading, onOrder }: {
  demo: Demo
  heading: (cart: ReactNode) => ReactNode
  onOrder: () => void
}) {
  const [showCart, setShowCart] = useState(false)
  const items = demo.listings.filter(item => demo.cart[item.id] > 0)
  const changeQuantity = (id: string, by: number) => demo.setCart(previous => ({ ...previous, [id]: Math.max(0, (previous[id] || 0) + by) }))
  const unavailable = items.some(item => item.available === false)
  const total = items.reduce((sum, item) => sum + item.price * demo.cart[item.id], 0)
  const cart = <button className="button" onClick={() => setShowCart(true)}>Cart ({items.reduce((sum, item) => sum + demo.cart[item.id], 0)})</button>
  return <>{heading(cart)}
    <ProductCatalog products={demo.listings} action={item => <button className="button small secondary" onClick={() => {
      changeQuantity(item.id, 1)
      demo.setNotice(`${item.name} added to the demo cart.`)
    }}>Add to cart</button>} />
    {showCart && <Dialog title="Demo shopping cart" close={() => setShowCart(false)}>
      {items.length === 0 && <p>Your cart is empty.</p>}
      <ul className="cart-list">{items.map(item => <li key={item.id}><span>{item.name} × {demo.cart[item.id]}{item.available === false ? ' · Unavailable' : ''}</span><div className="actions"><button className="icon-button" aria-label={`Remove one ${item.name}`} onClick={() => changeQuantity(item.id, -1)}>−</button><button className="icon-button" disabled={item.available === false} aria-label={`Add one ${item.name}`} onClick={() => changeQuantity(item.id, 1)}>+</button></div></li>)}</ul>
      <p><strong>Total {money(total)}</strong></p>
      <button className="button" disabled={!items.length || unavailable} onClick={() => {
        if (unavailable || !items.length) return
        const orders = farms.flatMap((farm, index) => {
          const farmItems = items.filter(item => item.farm === farm)
          if (!farmItems.length) return []
          return [{ id: Date.now() + index, farm, total: farmItems.reduce((sum, item) => sum + item.price * demo.cart[item.id], 0), items: farmItems.map(item => ({ name: item.name, quantity: demo.cart[item.id] })) }]
        })
        demo.setOrders(previous => [...orders, ...previous])
        demo.setCart({})
        setShowCart(false)
        onOrder()
      }}>Place simulated order</button>
    </Dialog>}
  </>
}
