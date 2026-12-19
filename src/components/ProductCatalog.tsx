import { useState, type ReactNode } from 'react'
import { money, type Product } from '../data/demo'
import { ArtBadge, Icon } from './UI'

const base = import.meta.env.BASE_URL
const everything = 'All products'

/** A colour family per category, so shoppers can tell them apart at a glance. */
const categoryTone = (name: string) => {
  const text = name.toLowerCase()
  if (text.includes('date')) return 'date'
  if (text.includes('pantry') || text.includes('honey')) return 'honey'
  if (text.includes('fresh') || text.includes('produce') || text.includes('herb')) return 'leaf'
  if (text.includes('gift') || text.includes('box')) return 'pom'
  return 'sky'
}

/** Illustrative photo for a listing, matched on its name, category and details, in this order. */
const photoRules: [RegExp, string][] = [
  [/honey|sidr|hive|\bcomb/, 'honey.webp'],
  [/barhi/, 'barhi.webp'],
  [/khenaizi/, 'khenaizi.webp'],
  [/lulu/, 'lulu.webp'],
  [/dabbas/, 'dabbas.webp'],
  [/medjool|syrup|dibs|molasses/, 'medjool.webp'],
  [/khalas/, 'plant-passport.webp'],
  [/\bdates?\b/, 'dabbas.webp'],
  [/tomato|cucumber|pepper|vegetable|greenhouse|salad/, 'greenhouse.webp'],
  [/mint|basil|herb|thyme|\btea\b/, 'herbs.webp'],
  [/fig|pomegranate|citrus|lime|lemon|orange|fruit|orchard|produce/, 'orchard.webp'],
  [/seedling|sapling|plant/, 'seedling.webp'],
  [/palm/, 'membership-palm.webp'],
]

/** Farmers' own listings have no photo, so each one gets the closest illustration, or the farm shop still life. */
export function productPhoto(product: Pick<Product, 'name' | 'category' | 'detail'>) {
  const text = `${product.name} ${product.category} ${product.detail}`.toLowerCase()
  return photoRules.find(([rule]) => rule.test(text))?.[1] ?? 'marketplace-products.webp'
}

export function ProductImage({ product, className = '' }: { product: Pick<Product, 'name' | 'category' | 'detail'>; className?: string }) {
  return <img className={className} src={`${base}images/${productPhoto(product)}`} alt="" width="1200" height="800" loading="lazy" decoding="async" />
}

export function ProductCatalog({ products, action, quantity, fictional, loading = false, empty }: {
  products: Product[]
  action?: (product: Product) => ReactNode
  /** How many of a product are already in the cart. */
  quantity?: (product: Product) => number
  /** Names of farms that are fictional in this pilot. */
  fictional?: Set<string>
  loading?: boolean
  empty?: ReactNode
}) {
  const [category, setCategory] = useState(everything)
  const categories = [everything, ...new Set(products.map(item => item.category))]
  const active = categories.includes(category) ? category : everything
  const shown = products.filter(item => active === everything || item.category === active)
  const count = (name: string) => name === everything ? products.length : products.filter(item => item.category === name).length

  if (loading) return <div className="product-grid" aria-busy="true">
    <p className="sr-only" role="status">Loading products…</p>
    {[0, 1, 2].map(index => <div className="product-card product-skeleton" key={index} aria-hidden="true"><span /><i /><i /></div>)}
  </div>
  if (!products.length) return <div className="market-empty">
    <ArtBadge name="dates" size={96} />
    <h2>No products listed right now</h2>
    {empty}
  </div>
  return <>
    <div className="market-toolbar">
      <div className="market-chips" role="group" aria-label="Filter products by category">
        {categories.map(name => <button key={name} type="button" className={`chip tone-${categoryTone(name)}`} aria-pressed={active === name} onClick={() => setCategory(name)}>
          {name} <span className="chip-count" aria-hidden="true">{count(name)}</span>
        </button>)}
      </div>
      <p className="market-count" role="status">{shown.length} {shown.length === 1 ? 'product' : 'products'}{active === everything ? '' : ` in ${active}`}</p>
    </div>
    <h2 className="sr-only">Products</h2>
    <ul className="product-grid">{shown.map(item => {
      const unavailable = item.available === false
      const inCart = quantity?.(item) ?? 0
      return <li key={item.id} className={`product-card${unavailable ? ' unavailable' : ''}`}>
        <figure className="product-photo">
          <ProductImage product={item} />
          <span className={`product-category tone-${categoryTone(item.category)}`}>{item.category}</span>
          {inCart > 0 && <span className="product-in-cart"><Icon name="basket" size={14} /> {inCart} in your cart</span>}
          <figcaption>Illustration</figcaption>
        </figure>
        <div className="product-body">
          <p className="product-farm"><bdi>{item.farm}</bdi>{fictional?.has(item.farm) && <span> · Illustrative farm</span>}</p>
          <h3><bdi>{item.name}</bdi></h3>
          {item.detail && <p className="product-detail" dir="auto">{item.detail}</p>}
          <div className="product-buy">
            <strong className="product-price">{money(item.price)}</strong>
            {unavailable ? <span className="badge">Unavailable</span> : action?.(item)}
          </div>
        </div>
      </li>
    })}</ul>
  </>
}
