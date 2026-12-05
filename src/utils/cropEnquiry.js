import { translate } from '../i18n/translate.js'

export function buildCropEnquiry(
  { crop = '', concern = '', location = '' },
  locale = 'en',
  overrides = [],
) {
  const t = (value) => translate(value, locale, overrides)
  return [
    t('Assalamualaikum! I would like to discuss my crop.'),
    `${t('Crop')}: ${t(crop)}`,
    `${t('Enquiry topic')}: ${t(concern)}`,
    location.trim() && `${t('Location')}: ${location.trim()}`,
    t('Please let me know which details or photos would help.'),
  ]
    .filter(Boolean)
    .join('\n')
}
