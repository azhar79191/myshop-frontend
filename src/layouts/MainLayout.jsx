import PageGuidance from '../components/common/PageGuidance'
import ContactDock from '../components/common/ContactDock'
import { T } from '../i18n/Language'
import { QuoteProvider } from '../contexts/QuoteContext'
import '../styles/workflows.css'
import '../styles/refinements.css'
import { MotionConfig } from 'framer-motion'
import { Outlet } from '../routing/localizedRouter'
import { useScrollEffects } from '../hooks/useScrollEffects'
import ScrollProgress from '../components/common/ScrollProgress'
import JourneyTracking from '../components/common/JourneyTracking'
import Navbar from '../components/layout/Navbar'
import Footer from '../components/layout/Footer'
import MobileBottomNav from '../components/layout/MobileBottomNav'
const MainLayout = () => {
  const effectsRef = useScrollEffects()
  return (
    <QuoteProvider>
      <MotionConfig reducedMotion="user">
        <div
          ref={effectsRef}
          className="harvest-site min-h-screen flex flex-col bg-surface pb-16 lg:pb-0"
        >
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-gold focus:px-4 focus:py-2 focus:text-primary focus:font-semibold"
          >
            <T>Skip to content</T>
          </a>
          <JourneyTracking />
          <Navbar />
          <ScrollProgress />
          <main id="main-content" className="flex-grow" role="main" tabIndex="-1">
            <Outlet />
            <PageGuidance />
          </main>
          <Footer />
          <MobileBottomNav />
          <ContactDock />
        </div>
      </MotionConfig>
    </QuoteProvider>
  )
}
export default MainLayout
