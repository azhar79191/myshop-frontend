import useFormValidation from '../hooks/useFormValidation'
import { Suspense } from 'react'
import AdminLoading from '../components/admin/AdminLoading'
import '../styles/adminPages.css'
import { Localized } from '../i18n/Language'
import { T, LanguageSwitch } from '../i18n/Language'
import LeadNotifications from '../components/admin/LeadNotifications'
import '../styles/workflows.css'
import { useEffect, useState, useCallback } from 'react'
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom'
import {
  BarChart3,
  Box,
  BookOpen,
  CircleHelp,
  Mail,
  LogOut,
  Mic,
  Menu,
  X,
  Image,
  Globe2,
  Settings,
  Star,
  ExternalLink,
  ChevronDown,
} from 'lucide-react'
import BrandMark from '../components/ui/BrandMark'
import { useSiteSettings } from '../hooks/useSiteSettings'
import { toast } from '../i18n/localizedToast'
import apiClient from '../api/axios'
import { logout, getAdminUser } from '../services/authService'

/**
 * Admin Layout
 * Sidebar navigation and protected admin area
 */
const AdminLayout = () => {
  const navigate = useNavigate()
  const validationProps = useFormValidation()
  const { siteName = 'Bismillah Spray Center' } = useSiteSettings()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  useEffect(() => {
    setProfileOpen(false)
  }, [location.pathname])
  useEffect(() => {
    if (!profileOpen) return undefined
    const close = (event) => {
      if (event.type === 'keydown' && event.key !== 'Escape') return
      if (event.type === 'pointerdown' && event.target.closest('.admin-header-account')) return
      setProfileOpen(false)
    }
    document.addEventListener('pointerdown', close)
    document.addEventListener('keydown', close)
    return () => {
      document.removeEventListener('pointerdown', close)
      document.removeEventListener('keydown', close)
    }
  }, [profileOpen])
  const [currentAdmin, setCurrentAdmin] = useState(() => getAdminUser())

  useEffect(() => {
    if (!sidebarOpen) return undefined

    const previousOverflow = document.body.style.overflow
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setSidebarOpen(false)
    }

    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', closeOnEscape)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [sidebarOpen])

  const getAdminName = () => currentAdmin?.fullName || currentAdmin?.username || 'Admin'
  const getAdminProfileImage = () => currentAdmin?.profileImage || ''

  const handleLogout = useCallback(() => {
    if (!window.dispatchEvent(new Event('admin-before-logout', { cancelable: true }))) return
    logout()
    toast.success('Logged out successfully')
    navigate('/admin/login')
  }, [navigate])

  useEffect(() => {
    // Verify token is still valid by calling /auth/me
    apiClient
      .get('/auth/me')
      .then((response) => {
        const admin = response.data.data
        setCurrentAdmin(admin)
        localStorage.setItem('adminUser', JSON.stringify(admin))
      })
      .catch((err) => {
        if (err.response?.status === 401 || err.response?.status === 403) {
          logout()
          toast.error('Session expired. Please login again.')
          navigate('/admin/login')
        }
      })
  }, [navigate])

  useEffect(() => {
    const syncAdminProfile = () => setCurrentAdmin(getAdminUser())
    window.addEventListener('admin-profile-updated', syncAdminProfile)
    return () => window.removeEventListener('admin-profile-updated', syncAdminProfile)
  }, [])

  const navItems = [
    { name: 'Voice enquiries', path: '/admin/voice', icon: Mic },
    { name: 'Product quotes', path: '/admin/quotes', icon: Mail },
    ...(currentAdmin?.role === 'superadmin'
      ? [{ name: 'Staff', path: '/admin/staff', icon: Settings }]
      : []),
    {
      name: 'Dashboard',
      path: '/admin/dashboard',
      icon: BarChart3,
    },
    {
      name: 'Products',
      path: '/admin/products',
      icon: Box,
    },
    {
      name: 'Media',
      path: '/admin/media',
      icon: Image,
    },
    {
      name: 'Brands',
      path: '/admin/brands',
      icon: Globe2,
    },
    {
      name: 'Service Requests',
      path: '/admin/service-requests',
      icon: Settings,
    },
    {
      name: 'Testimonials',
      path: '/admin/testimonials',
      icon: Star,
    },
    {
      name: 'FAQs',
      path: '/admin/faqs',
      icon: CircleHelp,
    },
    {
      name: 'Blog Articles',
      path: '/admin/blog',
      icon: BookOpen,
    },
    {
      name: 'Contacts',
      path: '/admin/contacts',
      icon: Mail,
    },
    {
      name: 'Site Settings',
      path: '/admin/settings',
      icon: Settings,
    },
  ]

  const isActive = (path) => {
    return location.pathname.startsWith(path)
  }

  return (
    <div className="admin-shell flex min-h-screen" {...validationProps}>
      {/* Sidebar */}
      <aside
        id="admin-sidebar"
        className={`
        fixed inset-y-0 left-0 z-50 lg:fixed
        w-64 overflow-hidden bg-primary text-white shadow-[18px_0_40px_rgba(23,59,45,0.08)]
        transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="admin-sidebar-brand shrink-0 border-b border-white/10 px-5 py-4">
            <Link to="/" className="flex items-center gap-3">
              <BrandMark size={36} />
              <div>
                <h1 className="font-sans text-sm font-semibold leading-snug text-gold-200">
                  <T>{siteName}</T>
                </h1>
              </div>
            </Link>
          </div>

          {/* Navigation */}
          <Localized
            as="nav"
            aria-label="Admin navigation"
            className="min-h-0 flex-1 space-y-1 overflow-y-auto px-3 py-4 custom-scrollbar"
          >
            <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-white/35">
              <T>Workspace</T>
            </p>
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                aria-current={isActive(item.path) ? 'page' : undefined}
                onClick={() => setSidebarOpen(false)}
                className={`
                  flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm
                  transition-all duration-200
                  ${
                    isActive(item.path)
                      ? 'bg-white/10 text-white font-semibold'
                      : 'text-white/60 hover:bg-white/10 hover:text-white'
                  }
                `}
              >
                <item.icon className="w-5 h-5" />
                <span>
                  <T>{item.name}</T>
                </span>
              </Link>
            ))}
          </Localized>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <div className="flex min-h-screen min-w-0 flex-1 flex-col lg:ml-64">
        {/* Top Bar */}
        <header className="admin-header sticky top-0 z-30 border-b border-[#e6e2d8] shadow-[0_8px_30px_rgba(23,59,45,0.04)] backdrop-blur-xl">
          <div className="flex items-center justify-between gap-3 px-4 py-2.5 lg:px-6">
            <Localized
              as="button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label={sidebarOpen ? 'Close admin navigation' : 'Open admin navigation'}
              aria-expanded={sidebarOpen}
              aria-controls="admin-sidebar"
              className="rounded-xl p-2 text-primary transition-colors hover:bg-primary/5 lg:hidden"
            >
              {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </Localized>

            <div className="mr-auto hidden items-center gap-2 pl-4 lg:flex">
              <span className="text-sm font-semibold text-primary">
                <T>
                  {navItems.find((item) => isActive(item.path))?.name ||
                    (location.pathname === '/admin/profile' ? 'Profile' : 'Dashboard')}
                </T>
              </span>
            </div>
            <div className="ml-auto flex items-center gap-2 sm:gap-3">
              <LanguageSwitch />
              <LeadNotifications />
              <Localized
                as={Link}
                to="/"
                target="_blank"
                aria-label="View Website"
                className="flex min-h-11 min-w-11 items-center justify-center gap-2 whitespace-nowrap rounded-xl border border-gold-200 bg-white px-3 py-2 text-sm font-semibold text-primary-300 transition hover:border-gold-600 hover:text-primary"
              >
                <ExternalLink className="h-4 w-4 text-gold-600" aria-hidden="true" />
                <span className="hidden sm:inline">
                  <T>View Website</T>
                </span>
              </Localized>
              {/* Account dropdown */}
              <div className="admin-header-account relative shrink-0">
                <Localized
                  as="button"
                  type="button"
                  aria-label="Account options"
                  aria-expanded={profileOpen}
                  aria-controls="admin-account-options"
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2 rounded-lg p-1.5 text-start text-primary hover:bg-primary/5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold-300"
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gold-300 text-sm font-bold text-primary">
                    {getAdminProfileImage() ? (
                      <img
                        src={getAdminProfileImage()}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      getAdminName().charAt(0).toUpperCase()
                    )}
                  </span>
                  <span className="hidden min-w-0 sm:block">
                    <span className="block max-w-36 truncate text-sm font-semibold text-primary">
                      {getAdminName()}
                    </span>
                    <span className="block text-xs text-primary/60">
                      <T>Profile</T>
                    </span>
                  </span>
                  <ChevronDown className={profileOpen ? 'h-4 w-4 rotate-180' : 'h-4 w-4'} />
                </Localized>
                {profileOpen && (
                  <div
                    id="admin-account-options"
                    className="absolute top-full end-0 z-50 mt-2 w-52 rounded-xl border border-primary/10 bg-white p-2 shadow-xl"
                  >
                    <Link
                      to="/admin/profile"
                      onClick={() => {
                        setProfileOpen(false)
                        setSidebarOpen(false)
                      }}
                      className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-primary hover:bg-primary/5"
                    >
                      <Settings className="h-4 w-4" />
                      <T>Profile</T>
                    </Link>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4" />
                      <T>Logout</T>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="admin-page flex-1 p-4 lg:p-8 xl:px-10">
          <Suspense fallback={<AdminLoading />}>
            <Outlet />
          </Suspense>
        </main>

        {/* Footer */}
        <footer className="border-t border-[#e6e2d8] bg-[#fdfcf8] px-4 py-4 lg:px-8">
          <p className="text-center text-xs text-[#9b9b8f] sm:text-sm">
            &copy; {new Date().getFullYear()}
            <T> Bismillah Spray Center. All rights reserved.</T>
          </p>
        </footer>
      </div>
    </div>
  )
}

export default AdminLayout
