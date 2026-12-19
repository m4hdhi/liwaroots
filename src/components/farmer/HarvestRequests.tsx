import { farmData } from '../../data/farm'
import { isAllocated, weight } from '../../data/harvest'
import { projectName, memberProjects } from '../../data/projects'
import type { Demo } from '../../data/useDemo'
import { StoryImage } from '../story/StoryImage'
import { EmptyArt } from '../UI'

export function HarvestRequests({ demo, farm }: { demo: Demo; farm: string }) {
  const { batches, projects } = farmData(demo, farm)
  const owned = memberProjects(demo.memberships, demo.catalogue)
  const requests = batches.filter(isAllocated)

  function advance(id: string, from: 'Allocated' | 'Processing') {
    void demo.act.advanceFulfilment(id, from)
  }

  return <section aria-label="Member harvest requests">
    {requests.length ? <div className="farmer-requests">{requests.map(batch => {
      const project = projects.find(item => item.id === batch.projectId)!
      const membership = owned.find(item => item.project.id === project.id)?.membership
      const { familyGrams, givingGrams, fulfilment, donation, address, member, contact } = batch.allocation
      const photo = project.category === 'Beehive' ? 'honey.webp' : project.photo
      const alt = project.category === 'Beehive' ? 'A jar of Sidr honey and honeycomb' : project.alt
      return <article key={batch.id} className="farmer-request">
        <StoryImage file={photo} alt={alt} className="farmer-request-photo" />
        <div className="farmer-request-copy">
          <p className="eyebrow accent">Batch {batch.id} · {weight(batch.grams)}</p>
          <h2><bdi>{projectName(project, membership)}</bdi></h2><p>{project.variety}{project.category === 'Date palm' ? ' dates' : ''}</p>
          <dl className="farmer-request-split">
            <div><dt>For the family</dt><dd><strong>{weight(familyGrams)}</strong>{familyGrams > 0 && <span>{fulfilment} · {batch.status}</span>}</dd></div>
            <div><dt>For the community</dt><dd><strong>{weight(givingGrams)}</strong>{donation && <span>{donation.status === 'Completed' ? 'Distributed' : donation.status}</span>}</dd></div>
          </dl>
          {member && <p className="hint">Member · <bdi>{member}</bdi>{contact && <> · <bdi>{contact}</bdi></>}</p>}
          {fulfilment === 'Home delivery' && <p className="hint">Deliver to · {address ? <bdi>{address}</bdi> : 'No address was given with this request'}</p>}
          <div className="actions">
            {familyGrams > 0 && batch.status === 'Allocated' && <button className="button small" onClick={() => advance(batch.id, 'Allocated')}>Start family fulfilment</button>}
            {familyGrams > 0 && batch.status === 'Processing' && <button className="button small" onClick={() => advance(batch.id, 'Processing')}>Complete family fulfilment</button>}
            {donation && donation.status !== 'Completed' && <a className="text-link" href="#/farmer/harvest/giving">Coordinate giving →</a>}
          </div>
        </div>
      </article>
    })}</div> : <EmptyArt name="dates" title="No harvest requests yet">
      <p>Allocate a ready batch in the Member Portal, then come back here.</p>
      <a className="text-link" href="#/member/harvest">Open Member harvest →</a>
    </EmptyArt>}
  </section>
}
