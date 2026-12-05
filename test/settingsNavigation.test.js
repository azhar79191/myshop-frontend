import assert from 'node:assert/strict'
import test from 'node:test'
import React from 'react'
import { renderToString } from 'react-dom/server'
import { createMemoryRouter, Link, Outlet, Route, RouterProvider, Routes } from 'react-router-dom'
import { shouldBlockSettingsNavigation } from '../src/utils/settingsNavigation.js'

test('dirty settings allow tab switches but block leaving, including browser back', async () => {
  const router = createMemoryRouter([{ path: '*', element: null }], {
    initialEntries: ['/admin/dashboard', '/admin/settings?tab=business'],
    initialIndex: 1,
  })
  let dirty = true
  router.getBlocker('settings', ({ currentLocation, nextLocation }) =>
    shouldBlockSettingsNavigation(dirty, currentLocation, nextLocation),
  )
  try {
    await router.navigate('/admin/settings?tab=branding')
    assert.equal(router.state.location.search, '?tab=branding')
    await router.navigate('/admin/products')
    assert.equal(router.state.location.pathname, '/admin/settings')
    assert.equal(router.state.blockers.get('settings').state, 'blocked')
    router.state.blockers.get('settings').reset()
    await router.navigate(-1)
    assert.equal(router.state.location.pathname, '/admin/settings')
    dirty = false
    await router.navigate('/admin/products')
    assert.equal(router.state.location.pathname, '/admin/products')
  } finally {
    router.dispose()
  }
})

test('data router shell preserves nested admin relative links', () => {
  const element = React.createElement(
    Routes,
    null,
    React.createElement(
      Route,
      { path: '/admin', element: React.createElement(Outlet) },
      React.createElement(Route, {
        path: 'settings',
        element: React.createElement(Link, { to: '../products' }, 'Products'),
      }),
    ),
  )
  const router = createMemoryRouter([{ path: '*', element }], {
    initialEntries: ['/admin/settings'],
    future: { v7_relativeSplatPath: true },
  })
  try {
    const html = renderToString(React.createElement(RouterProvider, { router }))
    assert.match(html, /href="\/admin\/products"/)
  } finally {
    router.dispose()
  }
})
