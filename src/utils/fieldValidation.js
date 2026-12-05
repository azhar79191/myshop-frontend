/** Build actionable browser validation messages without changing field values. */
export function fieldValidationMessage(field) {
  const value = String(field.value ?? '')
  const validity = field.validity
  if (field.required && !value.trim()) return 'Please complete this required field.'
  if (validity.valueMissing) return 'Please select an option.'
  if (validity.typeMismatch)
    return field.type === 'email'
      ? 'Please enter a valid email address, such as name@example.com.'
      : 'Please enter a complete URL, such as https://example.com.'
  if (validity.badInput) return 'Please enter a valid number.'
  if (validity.rangeUnderflow) return 'Please enter a value of at least ' + field.min + '.'
  if (validity.rangeOverflow) return 'Please enter a value no greater than ' + field.max + '.'
  if (validity.tooShort) return 'Please enter at least ' + field.minLength + ' characters.'
  if (validity.tooLong) return 'Please enter no more than ' + field.maxLength + ' characters.'
  if (validity.stepMismatch)
    return field.step === '0.01'
      ? 'Please enter an amount with no more than two decimal places.'
      : 'Please enter a valid increment of ' + (field.step || '1') + '.'
  if (validity.patternMismatch) return field.title || 'Please use the requested format.'
  return ''
}
