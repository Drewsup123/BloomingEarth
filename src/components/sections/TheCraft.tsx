import './Sections.css'

export function TheCraft() {
  return (
    <section className="section craft" id="craft" aria-labelledby="craft-title">
      <div className="section__inner craft__inner">
        <p className="section__eyebrow">The Craft</p>
        <h2 id="craft-title" className="section__title">
          A closer look at living detail
        </h2>
        <p className="section__lede">
          Trichomes catch the light like frost on morning leaves. Our macro moment is a
          reminder: excellence hides in the fine grain — aroma, structure, and the quiet
          sparkle of a perfect cure.
        </p>
      </div>
    </section>
  )
}
