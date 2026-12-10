import { useId, useState } from 'react'
import { Icon } from '../UI'

const harvestChoices = [
  { key: 'receive', label: 'Receive', detail: 'Keep your share for home use.', icon: 'basket' },
  { key: 'sell', label: 'Sell', detail: 'Offer your share through the farm marketplace.', icon: 'leaf' },
  { key: 'donate', label: 'Donate', detail: 'Set aside a share for authorised community partners.', icon: 'heart' },
] as const

type Split = [number, number, number]
const initialSplit: Split = [50, 25, 25]

export function HarvestPreview() {
  const [split, setSplit] = useState<Split>(initialSplit)
  const group = useId()

  function allocate(index: number, value: number) {
    const [first, second] = split.map((_, i) => i).filter(i => i !== index)
    const available = 100 - value
    const previous = split[first] + split[second]
    const firstShare = Math.round(available * (previous ? split[first] / previous : 0.5))
    const next: Split = [...split]
    next[index] = value
    next[first] = firstShare
    next[second] = available - firstShare
    setSplit(next)
  }

  return <fieldset className="harvest-preview">
    <legend>Try a harvest split</legend>
    <p className="hint">Move any slider. The other two adjust to keep the total at 100%.</p>
    <div className="harvest-chart" aria-hidden="true">
      {harvestChoices.map((choice, index) => <span key={choice.key} className={choice.key} style={{ width: `${split[index]}%` }} />)}
    </div>
    {harvestChoices.map((choice, index) => {
      const id = `${group}-${choice.key}`
      return <div className="harvest-control" key={choice.key}>
        <div className="harvest-label">
          <Icon name={choice.icon} size={18} />
          <label htmlFor={id}>{choice.label}</label>
          <span>{split[index]}%</span>
        </div>
        <p className="hint" id={`${id}-detail`}>{choice.detail}</p>
        <input id={id} type="range" min="0" max="100" value={split[index]}
          aria-describedby={`${id}-detail`} aria-valuetext={`${split[index]} percent`}
          onChange={event => allocate(index, Number(event.target.value))} />
      </div>
    })}
    <div className="harvest-footer"><p>Allocated <strong>{split.reduce((sum, part) => sum + part, 0)}%</strong></p>
      <button className="button secondary small" type="button" onClick={() => setSplit(initialSplit)}>Reset split</button></div>
  </fieldset>
}

const ballot = ['Desert fig', 'Sweet lime', 'Pomegranate']

export function ClubPreview() {
  const group = useId()
  const [choice, setChoice] = useState('')
  const [vote, setVote] = useState('')
  return <form className="club-preview" onSubmit={event => { event.preventDefault(); if (choice) setVote(choice) }}>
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
