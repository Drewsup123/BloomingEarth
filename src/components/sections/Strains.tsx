import './Sections.css'

const PLACEHOLDER_STRAINS = [
  {
    name: 'Ember Grove',
    type: 'Hybrid',
    note: 'Warm spice, soft pine, evening ease.',
  },
  {
    name: 'Coastal Veil',
    type: 'Sativa-leaning',
    note: 'Citrus mist, bright focus, open air.',
  },
  {
    name: 'Moon Orchard',
    type: 'Indica-leaning',
    note: 'Stone fruit, velvet calm, deep night.',
  },
] as const

export function Strains() {
  return (
    <section className="section strains" id="strains" aria-labelledby="strains-title">
      <div className="section__inner">
        <p className="section__eyebrow">Strains</p>
        <h2 id="strains-title" className="section__title">
          A preview of the garden
        </h2>
        <p className="section__lede">
          A few signatures from our current rotation. Names below are placeholders for
          this preview — the gated menu arrives next.
        </p>

        <ul className="strains__grid">
          {PLACEHOLDER_STRAINS.map((strain) => (
            <li key={strain.name} className="strains__card">
              <p className="strains__badge">Placeholder</p>
              <h3>{strain.name}</h3>
              <p className="strains__type">{strain.type}</p>
              <p className="strains__note">{strain.note}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
