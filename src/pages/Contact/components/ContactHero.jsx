import PageHeader from '../../../components/layout/PageHeader'
import { T } from '../../../i18n/Language'

const support = [
  {
    title: 'Advice grounded in your crop',
    text: 'Practical recommendations for local growing conditions.',
  },
  { title: 'Trusted products and service', text: 'Reliable solutions from brands farmers know.' },
  { title: 'A quick, human reply', text: 'Reach us directly and keep your work moving.' },
]

export default function ContactHero() {
  return (
    <PageHeader
      path="/contact"
      imageKey="contact"
      breadcrumb="Contact"
      eyebrow={<T>We Reply Fast</T>}
    >
      <div className="page-header-support">
        {support.map((item) => (
          <div key={item.title}>
            <strong>
              <T>{item.title}</T>
            </strong>
            <p>
              <T>{item.text}</T>
            </p>
          </div>
        ))}
      </div>
    </PageHeader>
  )
}
