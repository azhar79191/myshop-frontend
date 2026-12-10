/**
 * API endpoint definitions
 * Centralized URL management for all API calls
 */

// Paths are relative to the Axios client base. Do not prepend /api twice.

export const ENDPOINTS = {
  // Health check
  health: `/health`,

  // Products
  products: {
    list: `/products`,
    featured: `/products/featured/list`,
    categories: `/products/categories/all`,
    brands: `/products/brands/all`,
    detail: (id) => `/products/${id}`,
    related: (id) => `/products/${id}/related`,
    create: `/products`,
    update: (id) => `/products/${id}`,
    delete: (id) => `/products/${id}`,
  },

  // Contact
  contact: {
    submit: `/contact`,
    list: `/contact`,
    detail: (id) => `/contact/${id}`,
    update: (id) => `/contact/${id}`,
    delete: (id) => `/contact/${id}`,
  },

  // Blog
  blog: {
    list: `/blog`,
    sitemap: `/blog/sitemap`,
    bySlug: (slug) => `/blog/${slug}`,
    adminList: `/blog/admin/list`,
    adminDetail: (id) => `/blog/admin/${id}`,
    create: `/blog`,
    update: (id) => `/blog/${id}`,
    delete: (id) => `/blog/${id}`,
  },

  // FAQs
  faqs: {
    list: `/faqs`,
    categories: `/faqs/categories/all`,
    detail: (id) => `/faqs/${id}`,
    adminDetail: (id) => `/faqs/admin/${id}`,
    create: `/faqs`,
    update: (id) => `/faqs/${id}`,
    delete: (id) => `/faqs/${id}`,
  },
}

export default ENDPOINTS
