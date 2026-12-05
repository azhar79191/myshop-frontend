import useFormValidation from '../../hooks/useFormValidation'
import { Link } from 'react-router-dom'
import { Leaf, ShieldCheck, ArrowUpRight } from 'lucide-react'
import { T, LanguageSwitch } from '../../i18n/Language'
import { useSiteSettings } from '../../hooks/useSiteSettings'
import BrandMark from '../../components/ui/BrandMark'
import './login.css'

export default function AuthLayout({ children }) {
  const validationProps = useFormValidation()
  const { siteName = 'Bismillah Spray Center' } = useSiteSettings()
  return (
    <main className="auth-page" {...validationProps}>
      <header className="auth-header">
        <Link to="/" className="auth-brand">
          <BrandMark size={52} />
          <span>
            <T>{siteName}</T>
          </span>
        </Link>
        <LanguageSwitch />
      </header>
      <div className="auth-stage">
        <aside className="auth-intro">
          <span className="auth-kicker">
            <Leaf size={18} aria-hidden="true" />
            <T>TRUSTED AGRICULTURAL PARTNER</T>
          </span>
          <h2>
            <T>{"Every crop, protected before it's attacked."}</T>
          </h2>
          <div className="auth-landscape" aria-hidden="true">
            <span />
            <span />
            <span />
            <Leaf />
          </div>
          <div className="auth-intro-footer">
            <ShieldCheck aria-hidden="true" />
            <p>
              <T>Genuine products · Trusted dealer · Minchinabad, Punjab</T>
            </p>
          </div>
        </aside>
        <section className="auth-panel">{children}</section>
      </div>
      <footer className="auth-footer">
        <span>
          <T>{siteName}</T>
        </span>
        <Link to="/">
          <T>View Website</T>
          <ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </footer>
    </main>
  )
}
