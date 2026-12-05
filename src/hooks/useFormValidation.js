import { useLanguage } from '../i18n/Language'
import { fieldValidationMessage } from '../utils/fieldValidation'

export default function useFormValidation() {
  const { t } = useLanguage()
  const validate = (event) => {
    const field = event.target
    if (
      !field.matches?.('input, textarea, select') ||
      !field.willValidate ||
      field.form?.noValidate
    )
      return
    field.setCustomValidity('')
    field.setCustomValidity(t(fieldValidationMessage(field)))
  }
  return { onInvalidCapture: validate, onInputCapture: validate, onBlurCapture: validate }
}
