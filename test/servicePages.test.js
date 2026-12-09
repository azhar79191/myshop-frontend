import assert from 'node:assert/strict'
import test from 'node:test'
import { readFile } from 'node:fs/promises'
import {
  getServiceEntries,
  groupServiceEntries,
  serviceRequestPath,
} from '../src/utils/servicePages.js'

const readSource = (path) => readFile(new URL(path, import.meta.url), 'utf8')

test('service routes use stable backend slugs and disambiguate duplicate titles', () => {
  const entries = getServiceEntries([
    { title: 'Crop Consultation' },
    { title: 'Pest Identification', slug: 'pest-help' },
    { title: 'Soil Testing', slug: '  ' },
    { title: 'Crop Consultation' },
    { title: '' },
  ])

  assert.deepEqual(
    entries.map(({ slug }) => slug),
    ['crop-consultation', 'pest-help', 'soil-testing', 'crop-consultation-2'],
  )
})

test('service groups honor backend categories and preserve default category fallbacks', () => {
  const entries = getServiceEntries([
    { title: 'Crop Consultation' },
    { title: 'Pest Identification', category: 'Crop care' },
    { title: 'Custom support' },
  ])

  assert.deepEqual(
    groupServiceEntries(entries).map(({ category, services }) => [
      category,
      services.map(({ service }) => service.title),
    ]),
    [
      ['Advice & Diagnosis', ['Crop Consultation']],
      ['Crop care', ['Pest Identification']],
      ['Farm services', ['Custom support']],
    ],
  )
})

test('service requests preselect the chosen backend service', () => {
  assert.equal(
    serviceRequestPath('Spraying & crop care'),
    '/services?service=Spraying%20%26%20crop%20care#book-service',
  )
})

test('the service menu and detail routes are driven by site settings services', async () => {
  const [navbar, routes, details, settings, servicesGrid] = await Promise.all([
    readSource('../src/components/layout/Navbar.jsx'),
    readSource('../src/routes/AppRoutes.jsx'),
    readSource('../src/pages/Services/ServiceDetails.jsx'),
    readSource('../src/pages/Admin/SiteSettings.jsx'),
    readSource('../src/pages/Services/components/ServicesGrid.jsx'),
  ])

  assert.match(navbar, /groupServiceEntries\(getServiceEntries\(services\)\)/)
  assert.match(navbar, /to=\{`\/services\/\$\{slug\}`\}/)
  assert.match(routes, /path="services\/:slug"/)
  assert.match(details, /getServiceEntries\(services\)/)
  assert.match(details, /service\.details/)
  assert.match(servicesGrid, /getServiceEntries\(services\)/)
  assert.match(settings, /updateListItem\('services', index, 'category'/)
  assert.match(settings, /updateListItem\('services', index, 'slug'/)
  assert.match(settings, /updateListItem\('services', index, 'details'/)
})
