import { lazy, Suspense } from 'react'
import SEO from '../../components/common/SEO'
import { useSiteSettings } from '../../hooks/useSiteSettings'
import HeroSection from './components/HeroSection'
import DeferredSection from '../../components/common/DeferredSection'
import './farmerTools.css'
const WorkingHours = lazy(() => import('./components/WorkingHours'))
const ServicesPreview = lazy(() => import('./components/ServicesPreview'))
const Testimonials = lazy(() => import('./components/Testimonials'))
const FeaturedProducts = lazy(() => import('./components/FeaturedProducts'))
const CropSolutions = lazy(() => import('./components/CropSolutions'))
const farmerTool = (name) =>
  lazy(() => import('./components/FarmerTools').then((module) => ({ default: module[name] })))
const CategoryShortcuts = farmerTool('CategoryShortcuts')
const CropEnquiry = farmerTool('CropEnquiry')
const OrderingGuide = farmerTool('OrderingGuide')
const sections = {
  hero: HeroSection,
  categories: CategoryShortcuts,
  crops: CropSolutions,
  products: FeaturedProducts,
  enquiry: CropEnquiry,
  services: ServicesPreview,
  ordering: OrderingGuide,
  hours: WorkingHours,
  testimonials: Testimonials,
}
export default function Home() {
  const { homepageSections } = useSiteSettings()
  return (
    <>
      <SEO />
      {homepageSections
        .filter((section) => section.enabled && sections[section.id])
        .map((section, index) => {
          const Component = sections[section.id]
          const content = (
            <Suspense fallback={<div style={{ minHeight: 400 }} />}>
              <Component />
            </Suspense>
          )
          return index === 0 ? (
            <div key={section.id}>{content}</div>
          ) : (
            <DeferredSection key={section.id}>{content}</DeferredSection>
          )
        })}
    </>
  )
}
