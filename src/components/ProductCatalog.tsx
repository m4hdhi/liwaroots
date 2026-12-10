import { useState, type ReactNode } from 'react'
import { products, money } from '../data/demo'
import { Tile } from '../layouts/Portal'
import { Select } from './UI'

type Product = (typeof products)[number]

export function ProductCatalog({ action }: { action?: (product: Product) => ReactNode }) {
  const [category, setCategory] = useState('All products')
  const categories = ['All products', ...new Set(products.map(item => item.category))]
  return <>
    <div className="filters"><Select label="Category" value={category} options={categories} change={setCategory} /></div>
    <div className="card-grid">{products.filter(item => category === 'All products' || item.category === category).map(item =>
      <Tile key={item.id} title={item.name} detail={item.detail} meta={item.farm} icon={item.icon}>
        <div className="actions"><strong>{money(item.price)}</strong>{action?.(item)}</div>
      </Tile>
    )}</div>
  </>
}
