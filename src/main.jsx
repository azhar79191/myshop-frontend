import { LanguageProvider } from './i18n/Language'
import React from 'react'
import ReactDOM from 'react-dom/client'
import { HelmetProvider } from 'react-helmet-async'
import { createBrowserRouter, RouterProvider, useLocation } from 'react-router-dom'
import App from './App.jsx'
import AppErrorBoundary from './components/common/AppErrorBoundary.jsx'
import { DataProvider } from './contexts/DataContext.jsx'
import AsyncToastProvider from './components/common/AsyncToastProvider.jsx'
import './styles/fonts.css'
import './styles/searchReadiness.css'
import './styles/globals.css'
import './styles/alignment.css'
import './styles/design.css'
import { applySavedTheme, readSavedTheme } from './utils/siteTheme'

const savedTheme = readSavedTheme()
if (savedTheme) {
  applySavedTheme(savedTheme)
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', savedTheme.primary)
}

const rootElement = document.getElementById('root')
const initialPage =
  document.getElementById('bsc-product-data') ||
  document.getElementById('bsc-site-settings') ||
  rootElement.querySelector('[data-server-page]')
    ? {
        pathname: window.location.pathname,
        search: window.location.search,
        markup: rootElement.innerHTML,
      }
    : null

let stopKeepAlive = null

const RootApp = () => {
  const { pathname, search } = useLocation()
  return (
    <AppErrorBoundary resetKey={`${pathname}${search}`}>
      <DataProvider>
        <LanguageProvider>
          <App initialPage={initialPage} />
          <AsyncToastProvider />
        </LanguageProvider>
      </DataProvider>
    </AppErrorBoundary>
  )
}

const initializeKeepAlive = () => {
  if (import.meta.env.DEV) return

  import('./utils/keepAlive.js')
    .then(({ startKeepAlive }) => {
      stopKeepAlive = startKeepAlive()
    })
    .catch((error) => {
      console.error('Failed to initialize keep-alive:', error)
    })
}

const scheduleKeepAlive = () => {
  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(() => initializeKeepAlive())
  } else {
    window.setTimeout(() => initializeKeepAlive(), 1500)
  }
}

const router = createBrowserRouter(
  [
    {
      path: '*',
      element: <RootApp />,
    },
  ],
  { future: { v7_relativeSplatPath: true } },
)

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <HelmetProvider>
      <RouterProvider router={router} future={{ v7_startTransition: true }} />
    </HelmetProvider>
  </React.StrictMode>,
)

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    stopKeepAlive?.()
  })
}

if (import.meta.env.PROD) {
  if (document.readyState === 'complete') scheduleKeepAlive()
  else window.addEventListener('load', scheduleKeepAlive, { once: true })
}
