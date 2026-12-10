import PolicyPage from '../components/common/PolicyPage'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { localizedPath } from '../utils/localePaths'
import { lazy } from 'react'
import MainLayout from '../layouts/MainLayout'
import PageTransition from '../components/common/PageTransition'
import ProtectedRoute from '../components/common/ProtectedRoute'

const VoiceInbox = lazy(() => import('../pages/Admin/VoiceInbox'))
const BlogIndex = lazy(() => import('../pages/Blog'))
const BlogCategory = lazy(() => import('../pages/Blog/BlogCategory'))
const BlogArticle = lazy(() => import('../pages/Blog/BlogArticle'))
const AdminBlogList = lazy(() => import('../pages/Admin/Blog/BlogList'))
const AdminBlogForm = lazy(() => import('../pages/Admin/Blog/BlogForm'))

// Lazy load public pages
const Quote = lazy(() => import('../pages/Quote'))
const Recovery = lazy(() => import('../pages/Admin/Recovery'))
const Staff = lazy(() => import('../pages/Admin/Staff'))
const Home = lazy(() => import('../pages/Home'))
const About = lazy(() => import('../pages/About'))
const Products = lazy(() => import('../pages/Products'))
const ProductDetails = lazy(() => import('../pages/ProductDetails/ProductDetails'))
const Services = lazy(() => import('../pages/Services'))
const ServiceDetails = lazy(() => import('../pages/Services/ServiceDetails'))
const Brands = lazy(() => import('../pages/Brands'))
const Gallery = lazy(() => import('../pages/Gallery'))
const FAQ = lazy(() => import('../pages/FAQ'))
const Contact = lazy(() => import('../pages/Contact'))
const PrivacyPolicy = lazy(() => import('../pages/PrivacyPolicy'))
const TermsAndConditions = lazy(() => import('../pages/Terms'))
const NotFound = lazy(() => import('../pages/NotFound/NotFound'))

// Lazy load admin pages
const AdminLayout = lazy(() => import('../layouts/AdminLayout'))
const AdminLogin = lazy(() => import('../pages/Admin/Login'))
const QuoteList = lazy(() => import('../pages/Admin/Quotes/QuoteList'))
const AdminDashboard = lazy(() => import('../pages/Admin/Dashboard'))
const ProductList = lazy(() => import('../pages/Admin/Products/ProductList'))
const ProductForm = lazy(() => import('../pages/Admin/Products/ProductForm'))
const GalleryList = lazy(() => import('../pages/Admin/Gallery/GalleryList'))
const GalleryForm = lazy(() => import('../pages/Admin/Gallery/GalleryForm'))
const BrandList = lazy(() => import('../pages/Admin/Brands/BrandList'))
const BrandForm = lazy(() => import('../pages/Admin/Brands/BrandForm'))
const ServiceRequestList = lazy(() => import('../pages/Admin/ServiceRequests/ServiceRequestList'))
const TestimonialList = lazy(() => import('../pages/Admin/Testimonials/TestimonialList'))
const FAQList = lazy(() => import('../pages/Admin/FAQs/FAQList'))
const FAQForm = lazy(() => import('../pages/Admin/FAQs/FAQForm'))
const ContactList = lazy(() => import('../pages/Admin/Contacts/ContactList'))
const AdminProfile = lazy(() => import('../pages/Admin/Profile'))
const AdminSiteSettings = lazy(() => import('../pages/Admin/SiteSettings'))

/**
 * Application Routes
 * Defines all routes with lazy loading and suspense fallback
 */
const LegacyPublicRedirect = () => {
  const location = useLocation()
  return (
    <Navigate
      replace
      to={
        localizedPath(
          /^\/(en|ur)\/gallery$/.test(location.pathname) ? '/media' : location.pathname,
          'en',
        ) +
        location.search +
        location.hash
      }
    />
  )
}
const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      {['/', '/ur'].map((base) => (
        <Route key={base} path={base} element={<MainLayout />}>
          <Route
            index
            element={
              <PageTransition>
                <Home />
              </PageTransition>
            }
          />
          <Route
            path="about"
            element={
              <PageTransition>
                <About />
              </PageTransition>
            }
          />
          <Route
            path="shipping-policy"
            element={<PolicyPage kind="shipping" path="/shipping-policy" />}
          />
          <Route
            path="returns-policy"
            element={<PolicyPage kind="returns" path="/returns-policy" />}
          />
          <Route path="quote" element={<Quote />} />
          <Route
            path="products"
            element={
              <PageTransition>
                <Products />
              </PageTransition>
            }
          />
          <Route
            path="products/:id"
            element={
              <PageTransition>
                <ProductDetails />
              </PageTransition>
            }
          />
          <Route
            path="services"
            element={
              <PageTransition>
                <Services />
              </PageTransition>
            }
          />
          <Route
            path="services/:slug"
            element={
              <PageTransition>
                <ServiceDetails />
              </PageTransition>
            }
          />
          <Route
            path="brands"
            element={
              <PageTransition>
                <Brands />
              </PageTransition>
            }
          />
          <Route
            path="media"
            element={
              <PageTransition>
                <Gallery />
              </PageTransition>
            }
          />
          <Route
            path="faq"
            element={
              <PageTransition>
                <FAQ />
              </PageTransition>
            }
          />
          <Route
            path="gallery"
            element={
              <Navigate to={localizedPath('/media', base === '/ur' ? 'ur' : 'en')} replace />
            }
          />
          <Route
            path="contact"
            element={
              <PageTransition>
                <Contact />
              </PageTransition>
            }
          />
          <Route
            path="privacy-policy"
            element={
              <PageTransition>
                <PrivacyPolicy />
              </PageTransition>
            }
          />
          <Route
            path="terms-and-conditions"
            element={
              <PageTransition>
                <TermsAndConditions />
              </PageTransition>
            }
          />
          <Route
            path="blog"
            element={
              <PageTransition>
                <BlogIndex />
              </PageTransition>
            }
          />
          <Route
            path="blog/category/:slug"
            element={
              <PageTransition>
                <BlogCategory />
              </PageTransition>
            }
          />
          <Route
            path="blog/:slug"
            element={
              <PageTransition>
                <BlogArticle />
              </PageTransition>
            }
          />
        </Route>
      ))}
      <Route path="/en" element={<LegacyPublicRedirect />} />
      <Route path="/en/*" element={<LegacyPublicRedirect />} />

      {/* Admin Login (No Layout) */}
      <Route path="/admin/forgot-password" element={<Recovery />} />
      <Route path="/admin/reset-password" element={<Recovery reset />} />
      <Route path="/admin/login" element={<AdminLogin />} />

      {/* Admin Routes (Protected) */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="quotes" element={<QuoteList />} />
        <Route path="voice" element={<VoiceInbox />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="products" element={<ProductList />} />
        <Route path="products/new" element={<ProductForm />} />
        <Route path="products/:id/edit" element={<ProductForm />} />
        <Route path="media" element={<GalleryList />} />
        <Route path="media/new" element={<GalleryForm />} />
        <Route path="media/edit/:id" element={<GalleryForm />} />
        <Route path="gallery" element={<Navigate to="/admin/media" replace />} />
        <Route path="gallery/new" element={<GalleryForm />} />
        <Route path="gallery/edit/:id" element={<GalleryForm />} />
        <Route path="brands" element={<BrandList />} />
        <Route path="brands/new" element={<BrandForm />} />
        <Route path="brands/edit/:id" element={<BrandForm />} />
        <Route path="service-requests" element={<ServiceRequestList />} />
        <Route path="testimonials" element={<TestimonialList />} />
        <Route path="faqs" element={<FAQList />} />
        <Route path="faqs/new" element={<FAQForm />} />
        <Route path="faqs/:id/edit" element={<FAQForm />} />
        <Route path="contacts" element={<ContactList />} />
        <Route path="staff" element={<Staff />} />
        <Route path="profile" element={<AdminProfile />} />
        <Route path="settings" element={<AdminSiteSettings />} />
        <Route path="blog" element={<AdminBlogList />} />
        <Route path="blog/new" element={<AdminBlogForm />} />
        <Route path="blog/:id/edit" element={<AdminBlogForm />} />
      </Route>

      {/* 404 */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}

export default AppRoutes
