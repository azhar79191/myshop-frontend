import { useLocation, useNavigate } from 'react-router-dom'
import { localizedPath, pathLocale } from '../utils/localePaths'
import {
  createContext,
  createElement,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react'
import { translate } from './translate.js'
import { useSiteSettings } from '../hooks/useSiteSettings'
const LanguageContext = createContext({ locale: 'en', t: (value) => value, setLocale: () => {} })
const readPreference = () => {
  try {
    return localStorage.getItem('bsc_language') === 'ur' ? 'ur' : 'en'
  } catch {
    return 'en'
  }
}
const LanguageState = ({ children }) => {
  const { urduTranslations = [] } = useSiteSettings()
  const [preference, setPreference] = useState(readPreference)
  const location = useLocation()
  const navigate = useNavigate()
  const privatePage = /^\/admin(?:\/|$)/.test(location.pathname)
  const locale = privatePage ? preference : pathLocale(location.pathname) || 'en'
  const setLocale = useCallback(
    (value) => {
      const next = value === 'ur' ? 'ur' : 'en'
      setPreference(next)
      if (!privatePage)
        navigate(localizedPath(location.pathname, next) + location.search + location.hash)
    },
    [privatePage, navigate, location.pathname, location.search, location.hash],
  )
  useEffect(() => {
    document.documentElement.lang = locale
    document.documentElement.dir = locale === 'ur' ? 'rtl' : 'ltr'
    try {
      localStorage.setItem('bsc_language', locale)
    } catch {
      /* Language still works without storage. */
    }
  }, [locale])
  const t = useCallback(
    (value) => translate(value, locale, urduTranslations),
    [locale, urduTranslations],
  )
  return (
    <LanguageContext.Provider value={{ locale, setLocale, t }}>{children}</LanguageContext.Provider>
  )
}
export const LanguageProvider = ({ children }) => <LanguageState>{children}</LanguageState>
export const useLanguage = () => useContext(LanguageContext)
export const T = ({ children }) => {
  const { t } = useLanguage()
  return Array.isArray(children)
    ? children.map((child) => (typeof child === 'string' ? t(child) : child))
    : t(children)
}
export const LocalizedInput = (props) => {
  const { t } = useLanguage()
  return <input {...props} placeholder={t(props.placeholder)} aria-label={t(props['aria-label'])} />
}
export const LocalizedTextarea = (props) => {
  const { t } = useLanguage()
  return (
    <textarea {...props} placeholder={t(props.placeholder)} aria-label={t(props['aria-label'])} />
  )
}
export const LanguageSwitch = () => {
  const { locale, setLocale } = useLanguage()
  return (
    <button
      type="button"
      className="lang-switch"
      lang={locale === 'en' ? 'ur' : 'en'}
      onClick={() => setLocale(locale === 'en' ? 'ur' : 'en')}
      aria-label={locale === 'en' ? 'Switch to Urdu' : 'انگریزی زبان منتخب کریں'}
    >
      {locale === 'en' ? 'اردو' : 'English'}
    </button>
  )
}

// Translate only presentation attributes; values, URLs, and event handlers stay intact.
export const Localized = forwardRef(function Localized({ as = 'span', ...props }, ref) {
  const { t } = useLanguage()
  const localized = { ...props, ref }
  for (const key of ['placeholder', 'aria-label', 'title', 'alt']) {
    if (typeof props[key] === 'string') localized[key] = t(props[key])
  }
  return createElement(as, localized)
})
