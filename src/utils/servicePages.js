import { SERVICES } from './constants.js'

const slugify = (value) =>
  String(value || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

const defaultCategories = new Map(
  SERVICES.map((service) => [slugify(service.title), service.category]),
)

export const getServiceEntries = (services = []) => {
  const usedSlugs = new Map()

  return services
    .filter((service) => service && typeof service.title === 'string' && service.title.trim())
    .map((service, index) => {
      const configuredSlug =
        typeof service.slug === 'string' && service.slug.trim() ? service.slug : service.title
      const baseSlug = slugify(configuredSlug) || `service-${index + 1}`
      const occurrence = (usedSlugs.get(baseSlug) || 0) + 1
      usedSlugs.set(baseSlug, occurrence)

      return {
        service,
        index,
        slug: occurrence === 1 ? baseSlug : `${baseSlug}-${occurrence}`,
        category:
          (typeof service.category === 'string' && service.category.trim()) ||
          defaultCategories.get(slugify(service.title)) ||
          'Farm services',
      }
    })
}

export const groupServiceEntries = (entries = []) => {
  const groups = new Map()

  for (const entry of entries) {
    const category = entry.category || 'Farm services'
    const services = groups.get(category) || []
    services.push(entry)
    groups.set(category, services)
  }

  return [...groups].map(([category, services]) => ({ category, services }))
}

export const serviceRequestPath = (title) =>
  `/services?service=${encodeURIComponent(title)}#book-service`
