import { lazy, Suspense } from 'react'
import SEO from '../../components/common/SEO'

// Eager load
import AboutHero from './components/AboutHero'
import MissionVision from './components/MissionVision'

// Lazy load
const CoreValues = lazy(() => import('./components/CoreValues'))
const Timeline = lazy(() => import('./components/Timeline'))
const ShopMedia = lazy(() => import('./components/ShopMedia'))
const Stats = lazy(() => import('./components/Stats'))
const ContactMap = lazy(() => import('../Contact/components/ContactMap'))

const About = () => {
  return (
    <>
      <SEO />

      <AboutHero />
      <Suspense fallback={<div className="h-32" />}>
        <ShopMedia />
      </Suspense>
      <MissionVision />

      <Suspense fallback={<div className="h-32" />}>
        <CoreValues />
      </Suspense>
      <Suspense fallback={<div className="h-32" />}>
        <Timeline />
      </Suspense>
      <Suspense fallback={<div className="h-32" />}>
        <Stats />
      </Suspense>
      <Suspense fallback={<div className="h-[400px] bg-primary-700" />}>
        <ContactMap />
      </Suspense>
    </>
  )
}

export default About
