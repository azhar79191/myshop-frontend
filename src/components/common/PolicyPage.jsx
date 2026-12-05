import { T, useLanguage } from '../../i18n/Language'
import { useSiteSettings } from '../../hooks/useSiteSettings'
import { usePageContent, usePageImage } from '../../hooks/usePageContent'
import { contentText, imageBackground } from '../../utils/siteContent'
import SEO from './SEO'
import PurchaseTerms from './PurchaseTerms'

export default function PolicyPage({ kind, path }) {
  const settings = useSiteSettings()
  const { locale } = useLanguage()
  const copy = usePageContent(path)
  const image = usePageImage(kind)
  const policy = settings.policies[kind]
  return (
    <>
      <SEO />
      <section
        className="relative pt-32 pb-16 bg-forest"
        style={{
          backgroundImage: `linear-gradient(#10291fe8,#10291fe8), ${imageBackground(image.src)}`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div className="container-premium text-center">
          <h1 className="text-4xl font-bold text-white">{copy.heading}</h1>
          <p className="mt-5 text-white/80">{copy.intro}</p>
        </div>
      </section>
      <section className="section-padding bg-cream">
        <div className="container-premium max-w-4xl">
          <div className="workflow-card policy-content">
            <p className="mb-6 text-sm">
              <T>Last Updated:</T>{' '}
              {policy.updatedAt ? (
                <time dateTime={policy.updatedAt}>
                  {new Date(policy.updatedAt).toLocaleDateString(
                    locale === 'ur' ? 'ur-PK' : 'en-PK',
                    { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'Asia/Karachi' },
                  )}
                </time>
              ) : (
                <T>Revision date not recorded</T>
              )}
            </p>
            {policy.sections.map((section, index) => (
              <section key={index}>
                <h2>{contentText(section.title, locale, settings)}</h2>
                {contentText(section.body, locale, settings)
                  .split(/\n\n+/)
                  .map((paragraph, i) =>
                    paragraph.startsWith('- ') ? (
                      <ul key={i}>
                        {paragraph.split('\n').map((line, j) => (
                          <li key={j}>{line.replace(/^- /, '')}</li>
                        ))}
                      </ul>
                    ) : (
                      <p key={i}>{paragraph}</p>
                    ),
                  )}
              </section>
            ))}
            {['shipping', 'returns'].includes(kind) && <PurchaseTerms />}
            <section>
              <h2>
                <T>Contact Us</T>
              </h2>
              <p>
                <T>{settings.siteName}</T>
                <br />
                <T>{settings.contact.address}</T>
                <br />
                <T>Phone:</T> <bdi dir="ltr">{settings.contact.phone}</bdi>
                <br />
                <T>Email:</T> <bdi dir="ltr">{settings.contact.email}</bdi>
              </p>
            </section>
          </div>
        </div>
      </section>
    </>
  )
}
