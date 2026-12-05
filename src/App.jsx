import AppUpdateNotice from './components/common/AppUpdateNotice'
import AdminLoading from './components/admin/AdminLoading'
import './styles/adminPages.css'
import { Suspense, lazy } from 'react'
import { useLocation } from 'react-router-dom'
import AppRoutes from './routes/AppRoutes'
import AppErrorBoundary from './components/common/AppErrorBoundary'
import LoadingScreen from './components/loaders/LoadingScreen'

const GoogleAnalytics = lazy(() => import('./components/common/GoogleAnalytics'))
const ScrollToTop = lazy(() => import('./components/common/ScrollToTop'))

function App({ initialPage }) {
  const { pathname, search } = useLocation()
  const fallback =
    initialPage?.pathname === pathname && (initialPage.search || '') === search ? (
      <div dangerouslySetInnerHTML={{ __html: initialPage.markup }} />
    ) : pathname.startsWith('/admin') ? (
      <AdminLoading />
    ) : (
      <LoadingScreen label="Loading page content..." />
    )
  return (
    <AppErrorBoundary>
      <AppUpdateNotice />
      <Suspense fallback={null}>
        <GoogleAnalytics />
        <ScrollToTop />
      </Suspense>
      <Suspense fallback={fallback}>
        <AppRoutes />
      </Suspense>
    </AppErrorBoundary>
  )
}

export default App
