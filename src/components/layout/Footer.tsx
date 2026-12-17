import './Footer.css'

export function Footer() {
  return (
    <footer className="site-footer" id="footer">
      <div className="site-footer__inner">
        <div>
          <p className="site-footer__brand">Blooming Earth</p>
          <p className="site-footer__tag">Premium botanicals for the modern connoisseur.</p>
        </div>

        <div className="site-footer__compliance">
          <p>
            License No. <span className="is-placeholder">[LICENSE-PLACEHOLDER]</span>
          </p>
          <p>
            For adults 21+. Please consume responsibly. Keep out of reach of children.
            Cannabis products may have intoxicating effects and can impair concentration,
            coordination, and judgment. Do not operate a vehicle or machinery under the
            influence.
          </p>
          <p className="is-placeholder">
            Compliance copy placeholder — finalize with counsel before launch.
          </p>
        </div>
      </div>
      <p className="site-footer__copy">
        © {new Date().getFullYear()} Blooming Earth. All rights reserved.
      </p>
    </footer>
  )
}
