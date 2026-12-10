import { useState, type ReactNode } from 'react'
import { money, type Product } from '../data/demo'
import { Tile } from '../layouts/Portal'
import { Select } from './UI'

export function ProductCatalog({ products, action }: { products: Product[]; action?: (product: Product) => ReactNode }) {
  const [category, setCategory] = useState('All products')
  const categories = ['All products', ...new Set(products.map(item => item.category))]
  return <>
    <div className="filters"><Select label="Category" value={category} options={categories} change={setCategory} /></div>
    <div className="card-grid">{products.filter(item => category === 'All products' || item.category === category).map(item =>
      <Tile key={item.id} title={item.name} detail={item.detail} meta={item.farm} icon={item.icon}>
        <div className="actions"><strong>{money(item.price)}</strong>{item.available === false ? <span className="badge">Unavailable</span> : action?.(item)}</div>
      </Tile>
    )}</div>
  </>
}
