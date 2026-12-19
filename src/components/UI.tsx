import { useEffect, useId, useRef, type ReactNode } from 'react'

const paths: Record<string, ReactNode> = {
  palm: <><path d="M12 21c1-5 2-9 0-14M12 7C8 2 4 4 2 7c4-1 7-1 10 0ZM12 7c4-5 8-3 10 0-4-1-7-1-10 0Z"/><path d="M12 7C7 7 5 10 5 14c2-3 4-5 7-7Zm0 0c5 0 7 3 7 7-2-3-4-5-7-7Z"/></>,
  leaf: <><path d="M20 4c-1 10-5 15-11 14-4-1-5-5-3-8 2-4 7-5 14-6ZM4 21l10-9"/></>,
  fruit: <><path d="M12 7c6-4 10 1 8 7-2 6-5 7-8 5-3 2-6 1-8-5-2-6 2-11 8-7Zm0 0c0-3 2-5 5-5"/></>,
  basket: <><path d="M3 10h18l-2 10H5L3 10Zm4 0 4-6m6 6-4-6M9 14v3m6-3v3"/></>,
  sun: <><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/></>,
  heart: <path d="M20 5c-3-3-7-1-8 2-1-3-5-5-8-2-4 4 0 9 8 15 8-6 12-11 8-15Z"/>,
  group: <><circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2m2-15a3 3 0 1 1 0 6m4 9v-2a6 6 0 0 0-4-5"/></>,
  building: <path d="M4 21V8l8-5 8 5v13M2 21h20M9 21v-5h6v5M8 11h1m6 0h1"/>,
  arrow: <path d="M4 12h15m-6-6 6 6-6 6"/>,
  grid: <path d="M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z"/>,
  calendar: <path d="M4 6h16v15H4zm0 5h16M8 3v5m8-5v5"/>,
  menu: <path d="M4 6h16M4 12h16M4 18h16"/>,
  receipt: <path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3Zm3 5h6m-6 4h6m-6 4h4"/>,
}

export function Icon({ name, size = 24 }: { name: string; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

/** 3D stills rendered from the site's own three.js models (tools/render-3d). Each has a colour family from the accent palette. */
const art = {
  palm: 'leaf', seedling: 'leaf', dates: 'date', honey: 'honey', beehive: 'honey',
  family: 'sky', gate: 'sky', calendar: 'pom', gift: 'pom', fruit: 'pom',
} as const
export type ArtName = keyof typeof art
const iconArt: Record<string, ArtName> = {
  palm: 'palm', leaf: 'seedling', fruit: 'fruit', basket: 'dates', heart: 'gift', group: 'family',
  building: 'gate', calendar: 'calendar', receipt: 'dates', sun: 'beehive', grid: 'palm',
}
export const artFor = (icon: string): ArtName => iconArt[icon] ?? 'dates'
export const toneOf = (name: ArtName) => art[name]

/** A 3D picture. `small` loads the 192 px version made for icons. */
export function Art({ name, size = 72, small = size <= 96, className = '', eager = false }: { name: ArtName; size?: number; small?: boolean; className?: string; eager?: boolean }) {
  return <img className={`art3d ${className}`} src={`${import.meta.env.BASE_URL}images/3d/${name}${small ? '-sm' : ''}.webp`} width={size} height={size} alt=""
    loading={eager ? undefined : 'lazy'} decoding="async" />
}

/** An icon tile with a 3D picture on a soft accent colour. */
export function ArtBadge({ icon, name: chosen, size = 64 }: { icon?: string; name?: ArtName; size?: number }) {
  const name = chosen ?? artFor(icon ?? '')
  return <span className={`art-badge tone-${toneOf(name)}`} style={{ width: size, height: size }}><Art name={name} size={Math.round(size * 0.92)} /></span>
}

/** An empty state with a picture instead of a bare sentence. */
export function EmptyArt({ name, title, children }: { name: ArtName; title: string; children?: ReactNode }) {
  return <div className={`empty-art tone-${toneOf(name)}`}><Art name={name} size={110} small={false} /><div><strong>{title}</strong>{children}</div></div>
}

/** `light` is the version for dark backgrounds. */
export function Brand({ light = false }: { light?: boolean }) {
  return <a className="brand" href="#/" aria-label="Liwa Roots home"><img className="brand-mark" src={`${import.meta.env.BASE_URL}oasis-mark${light ? '-light' : ''}.svg`} width="46" height="46" alt="" /><span>Liwa Roots</span></a>
}

export function Dialog({ title, children, close, className }: { title: ReactNode; children: ReactNode; close: () => void; className?: string }) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  useEffect(() => { ref.current?.showModal() }, [])
  return <dialog ref={ref} aria-labelledby={titleId} onCancel={close} className={className}>
    <div className="dialog-heading"><h2 id={titleId}>{title}</h2><button type="button" className="icon-button" onClick={close} aria-label="Close dialog">×</button></div>
    {children}
  </dialog>
}

export function Select({ label, value, options, change }: { label: string; value: string; options: readonly string[]; change: (value: string) => void }) {
  const id = useId()
  return <div className="field"><label htmlFor={id}>{label}</label><select id={id} value={value} onChange={event => change(event.target.value)}>{options.map(option => <option key={option}>{option}</option>)}</select></div>
}
