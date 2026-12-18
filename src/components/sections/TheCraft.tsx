import { MicroscopicOpticalStage } from '../craft/MicroscopicOpticalStage'
import './Sections.css'

/**
 * Tall scroll-driven optical showcase. A sticky viewport hosts the
 * microscopic stage while the section height (~260vh) drives 40×→80×→120×.
 */
export function TheCraft() {
  return (
    <section className="section craft" id="craft" aria-labelledby="craft-title">
      <div className="craft__track">
        <div className="craft__sticky">
          <MicroscopicOpticalStage />
        </div>
      </div>
    </section>
  )
}
