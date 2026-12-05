import { lazy, Suspense } from 'react'
import SEO from '../../components/common/SEO'

import ServicesHero from './components/ServicesHero'
import ServicesGrid from './components/ServicesGrid'

const ServicesCTA = lazy(() => import('./components/ServicesCTA'))

const Services = () => {
  return (
    <>
      <SEO />

      <ServicesHero />
      <ServicesGrid />

      <Suspense fallback={<div className="h-32" />}>
        <ServicesCTA />
      </Suspense>
    </>
  )
}

export default Services
