import { T } from '../../i18n/Language'

export function FieldError({ id, children }) {
  return children ? (
    <p id={id} className="site-field-error">
      <T>{children}</T>
    </p>
  ) : null
}

export function FormFeedback({ children }) {
  return children ? (
    <p className="site-form-feedback" role="alert">
      <T>{children}</T>
    </p>
  ) : null
}
