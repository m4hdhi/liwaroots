import { useId, useState } from 'react'
import { Art, ArtBadge } from '../UI'

const presets = [
  ['Keep all', 0],
  ['Share equally', 50],
  ['Donate all', 100],
] as const

export function HarvestPreview() {
  const [community, setCommunity] = useState(50)
  const slider = useId()
  const family = 100 - community

  return <fieldset className="harvest-preview">
    <legend>Try a harvest split</legend>
    <p className="hint">Choose how much of the available harvest to donate.</p>
    <div className="harvest-chart" aria-hidden="true">
      <span className="receive" style={{ width: `${family}%` }} />
      <span className="donate" style={{ width: `${community}%` }} />
    </div>
    <div className="harvest-label">
      <p>For your family <strong>{family}%</strong></p>
      <label htmlFor={slider}>For the community <strong>{community}%</strong></label>
    </div>
    <div className="harvest-control">
      <input id={slider} type="range" min="0" max="100" value={community}
        aria-valuetext={`${community}% for the community, ${family}% for your family`}
        onChange={event => setCommunity(Number(event.target.value))} />
    </div>
    <div className="harvest-footer">
      {presets.map(([label, value]) => <button key={label} className={`button small ${community === value ? '' : 'secondary'}`}
        type="button" aria-pressed={community === value} onClick={() => setCommunity(value)}>{label}</button>)}
    </div>
  </fieldset>
}

export function GivingFlow() {
  return <div className="giving-flow">
    <p className="eyebrow accent">PROPOSED OPERATIONAL MODEL</p>
    <h3>What happens to donated harvest?</h3>
    <ol className="giving-steps">
      <li><ArtBadge name="gift" size={56} /><div><strong>Members donate available produce</strong><p>The farm or platform receives the donated share.</p></div></li>
      <li><ArtBadge name="dates" size={56} /><div><strong>The farm or platform coordinates its use</strong>
        <ul><li>Distribute produce directly through authorised community organisations.</li>
          <li>Sell it through the public marketplace and potentially use the proceeds for farm maintenance, farm development or authorised charitable programmes.</li></ul>
      </div></li>
    </ol>
    <p className="hint">Members do not sell produce or receive financial returns.</p>
  </div>
}

const ballot = ['Desert fig', 'Sweet lime', 'Pomegranate']

export function ClubPreview() {
  const group = useId()
  const [choice, setChoice] = useState('')
  const [vote, setVote] = useState('')
  return <form className="club-preview" onSubmit={event => { event.preventDefault(); if (choice) setVote(choice) }}>
    <Art name="fruit" size={96} className="club-art" />
    <fieldset>
      <legend>What should the farm grow next?</legend>
      <p className="hint">Try a fictional club poll.</p>
      {ballot.map(crop => <label className="club-choice" key={crop}>
        <input name={group} type="radio" value={crop} checked={choice === crop} onChange={() => setChoice(crop)} /> {crop}
      </label>)}
    </fieldset>
    <button className="button small" type="submit" disabled={!choice || vote === choice}>{vote ? 'Update demo vote' : 'Cast demo vote'}</button>
    <p className="vote-result" role="status">{vote && `Demo vote recorded for ${vote}.`}</p>
  </form>
}
