import PageHeader from '../../../components/layout/PageHeader'
import { T, useLanguage } from '../../../i18n/Language'
import { useSiteSettings } from '../../../hooks/useSiteSettings'
import { contentText, siteStat } from '../../../utils/siteContent'
import { statistic, statisticIds } from '../../../utils/businessStatistics'

export default function AboutHero() {
  const settings = useSiteSettings()
  const { locale } = useLanguage()
  const highlights = [0, 1, 3]
    .map((index) => ({
      value: siteStat(settings, index),
      label: statistic(settings, statisticIds[index])?.label || '',
    }))
    .filter((item) => item.value !== '')

  return (
    <PageHeader
      path="/about"
      imageKey="about"
      breadcrumb="About Us"
      eyebrow={
        <>
          <T>Serving Farmers Since</T> <bdi>{settings.aboutContent.foundedYear}</bdi>
        </>
      }
      description={contentText(settings.aboutContent.introduction, locale, settings)}
    >
      <div className="page-header-stats">
        {highlights.map((item) => (
          <div key={item.label}>
            <strong>
              <T>{item.value}</T>
            </strong>
            <small>
              <T>{item.label}</T>
            </small>
          </div>
        ))}
      </div>
    </PageHeader>
  )
}
