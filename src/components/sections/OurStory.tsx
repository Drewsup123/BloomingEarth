import './Sections.css'

export function OurStory() {
  return (
    <section className="section story" id="story" aria-labelledby="story-title">
      <div className="section__inner story__inner">
        <p className="section__eyebrow">Our Story</p>
        <h2 id="story-title" className="section__title">
          Cultivated with patience, finished with intention
        </h2>
        <div className="story__copy">
          <p>
            Blooming Earth began as a quiet promise: honor the plant, elevate the ritual,
            and never rush what nature already understands.
          </p>
          <p>
            From living soil to careful cure, every harvest is guided by craftspeople who
            treat botanicals as both science and ceremony. What reaches you is considered,
            clean, and unmistakably ours.
          </p>
          <p>
            We believe luxury is not loud. It is the stillness of a well-grown flower —
            resin-kissed, balanced, and ready for those who know the difference.
          </p>
        </div>
      </div>
    </section>
  )
}
