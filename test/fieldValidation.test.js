import test from 'node:test'
import assert from 'node:assert/strict'
import { fieldValidationMessage } from '../src/utils/fieldValidation.js'
const field = (overrides = {}) => ({ value: 'example', validity: {}, ...overrides })
test('required fields reject whitespace without changing the value', () => {
  const input = field({ required: true, value: '   ' })
  assert.equal(fieldValidationMessage(input), 'Please complete this required field.')
  assert.equal(input.value, '   ')
  assert.equal(fieldValidationMessage(field({ value: '', required: false })), '')
})
test('email and URL errors explain the expected format', () => {
  assert.match(
    fieldValidationMessage(field({ type: 'email', validity: { typeMismatch: true } })),
    /name@example.com/,
  )
  assert.match(
    fieldValidationMessage(field({ type: 'url', validity: { typeMismatch: true } })),
    /https:\/\/example.com/,
  )
})
test('numeric errors use the field bounds and precision', () => {
  assert.match(
    fieldValidationMessage(field({ min: '0', validity: { rangeUnderflow: true } })),
    /at least 0/,
  )
  assert.match(
    fieldValidationMessage(field({ max: '50', validity: { rangeOverflow: true } })),
    /no greater than 50/,
  )
  assert.match(
    fieldValidationMessage(field({ step: '0.01', validity: { stepMismatch: true } })),
    /two decimal places/,
  )
  assert.match(fieldValidationMessage(field({ validity: { badInput: true } })), /valid number/)
})
test('password length and custom format hints remain actionable', () => {
  assert.match(
    fieldValidationMessage(field({ minLength: 12, validity: { tooShort: true } })),
    /12 characters/,
  )
  assert.equal(
    fieldValidationMessage(
      field({ title: 'Use letters and numbers.', validity: { patternMismatch: true } }),
    ),
    'Use letters and numbers.',
  )
  assert.equal(fieldValidationMessage(field()), '')
})
