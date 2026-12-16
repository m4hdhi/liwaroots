import { useEffect, useState } from 'react'
import { api, type Impact } from '../../api/client'

const kg = (grams: number) => `${(grams / 1000).toLocaleString('en-AE', { maximumFractionDigits: 1 })} kg`

/** Activity counted by the Liwa Roots server: the live network and demo sandboxes, including the team's own checks. */
export function LiveImpact() {
  const [impact, setImpact] = useState<Impact>()
  useEffect(() => {
    let active = true
    const load = () => api.impact().then(result => { if (active) setImpact(result) }).catch(() => undefined)
    void load()
    const timer = setInterval(load, 60_000)
    return () => { active = false; clearInterval(timer) }
  }, [])
  if (!impact) return null
  const figures: [string, string][] = [
    [String(impact.demo.sandboxes + impact.live.members + impact.live.farmers), 'Demo sessions and accounts started'],
    [String(impact.demo.allocations), 'Harvest batches shared in demos'],
    [kg(impact.demo.givingGrams + impact.live.givingGrams), 'Produce allocated to community giving'],
    [String(impact.live.members), 'Members on the live network'],
    [String(impact.live.realFarms), 'Real farms on the live network'],
    [impact.feedback.averageRating === null ? '–' : `${impact.feedback.averageRating} / 5`, `Tester rating · ${impact.feedback.count} ${impact.feedback.count === 1 ? 'response' : 'responses'}`],
  ]
  return <section className="live-impact" aria-labelledby="live-impact-title">
    <p className="eyebrow accent" id="live-impact-title">LIVE FROM THE LIWA ROOTS SERVER</p>
    <div className="impact-strip">{figures.map(([value, label]) => <div key={label}><strong>{value}</strong><span>{label}</span></div>)}</div>
    <p className="hint">Counted by the server, including our own test sessions. Demo figures come from private sandboxes with fictional farms; nothing here is a forecast. Updated {new Date(impact.updatedAt).toLocaleTimeString('en-AE', { hour: '2-digit', minute: '2-digit' })}.</p>
  </section>
}
