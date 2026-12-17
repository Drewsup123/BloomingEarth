import { useState } from 'react'
import { AgeGate } from '../components/age-gate/AgeGate'
import { Hero } from '../components/hero/Hero'
import { Footer } from '../components/layout/Footer'
import { Header } from '../components/layout/Header'
import { SceneCanvas } from '../components/scene/SceneCanvas'
import { OurStory } from '../components/sections/OurStory'
import { Strains } from '../components/sections/Strains'
import { TheCraft } from '../components/sections/TheCraft'
import { Visit } from '../components/sections/Visit'
import { useScrollScene } from '../hooks/useScrollScene'
import { useSmoothScroll } from '../hooks/useSmoothScroll'
import { isAgeGateValid } from '../components/age-gate/ageGateStorage'

export function HomePage() {
  const [verified, setVerified] = useState(() => isAgeGateValid())

  // Smooth scroll + scroll-driven 3D only after entry — Lenis still fine with gate open
  // for verified return visitors; unverified users get native scroll underneath.
  useSmoothScroll(verified)
  useScrollScene()

  return (
    <>
      {/* 3D begins loading immediately so the age gate does not block the bundle. */}
      <SceneCanvas eager />
      <AgeGate onVerified={() => setVerified(true)} />

      <div
        className="site-shell"
        aria-hidden={!verified}
        style={{
          // Keep content in the DOM for SEO/crawlers; inert when gated.
          pointerEvents: verified ? 'auto' : 'none',
          userSelect: verified ? 'auto' : 'none',
        }}
      >
        <Header />
        <main>
          <Hero lineArtActive={verified} />
          <OurStory />
          <TheCraft />
          <Strains />
          <Visit />
        </main>
        <Footer />
      </div>
    </>
  )
}
