import './Sections.css'

export function Visit() {
  return (
    <section className="section visit" id="visit" aria-labelledby="visit-title">
      <div className="section__inner visit__inner">
        <div>
          <p className="section__eyebrow">Visit</p>
          <h2 id="visit-title" className="section__title">
            Find us where the city softens
          </h2>
          <p className="section__lede">
            Step into a calm retail sanctuary designed for unhurried discovery. Details
            below are placeholders until our doors are announced.
          </p>
        </div>

        <dl className="visit__details">
          <div>
            <dt>Location</dt>
            <dd>
              1200 Botanical Avenue
              <br />
              Suite B — [City, ST 00000]
            </dd>
          </div>
          <div>
            <dt>Hours</dt>
            <dd>
              Mon–Sat · 10am – 8pm
              <br />
              Sun · 11am – 6pm
            </dd>
          </div>
          <div>
            <dt>Map</dt>
            <dd>
              <a
                className="visit__map-link"
                href="https://maps.google.com"
                target="_blank"
                rel="noreferrer"
              >
                Open map directions (placeholder)
              </a>
            </dd>
          </div>
        </dl>
      </div>
    </section>
  )
}
