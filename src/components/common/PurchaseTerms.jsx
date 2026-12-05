import { useSiteSettings } from '../../hooks/useSiteSettings'
import { useLanguage } from '../../i18n/Language'
import { Link } from '../../routing/localizedRouter'
import { purchaseTerms } from '../../utils/purchaseTerms'
export default function PurchaseTerms() {
  const settings = useSiteSettings()
  const { locale } = useLanguage()
  return (
    <section className="page-guidance">
      <h2>
        {locale === 'ur'
          ? 'خریداری سے پہلے کیا معلوم کروں؟'
          : 'What should I confirm before buying?'}
      </h2>
      <ul>
        {purchaseTerms(settings, locale).map((row) => (
          <li key={row}>{row}</li>
        ))}
      </ul>
      <nav>
        <Link to="/shipping-policy">
          {locale === 'ur' ? 'ترسیل اور وصولی' : 'Delivery and collection'}
        </Link>
        <Link to="/returns-policy">
          {locale === 'ur' ? 'واپسی اور رقم کی واپسی' : 'Returns and refunds'}
        </Link>
      </nav>
    </section>
  )
}
