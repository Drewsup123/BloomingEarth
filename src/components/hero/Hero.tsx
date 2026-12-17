import { BotanicalLineArt } from './BotanicalLineArt'
import './Hero.css'

type HeroProps = {
  lineArtActive?: boolean
}

export function Hero({ lineArtActive = true }: HeroProps) {
  return (
    <section className="hero" id="top" aria-label="Blooming Earth">
      <div className="hero__art" aria-hidden="true">
        <BotanicalLineArt active={lineArtActive} />
      </div>

      <div className="hero__content">
        <h1 className="hero__title">Rooted in Nature, Refined by Craft</h1>
        <p className="hero__subtitle">Premium botanicals for the modern connoisseur.</p>
        <a className="btn hero__cta" href="#story">
          Explore
        </a>
      </div>

      <a className="hero__scroll" href="#story" aria-label="Scroll to Our Story">
        <span className="hero__scroll-arrow" aria-hidden="true" />
        <span>Scroll</span>
      </a>
    </section>
  )
}
