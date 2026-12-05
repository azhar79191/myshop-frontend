import assert from 'node:assert/strict'
import test from 'node:test'
import { buildCropEnquiry } from '../src/utils/cropEnquiry.js'

test('crop enquiries retain field observations and omit an empty location', () => {
  const message = buildCropEnquiry({
    crop: 'Cotton',
    concern: 'Weeds in the field',
    location: '  ',
  })
  assert.match(message, /Crop: Cotton/)
  assert.match(message, /Enquiry topic: Weeds in the field/)
  assert.doesNotMatch(message, /Location:/)
  assert.doesNotMatch(message, /undefined/)
})

test('Urdu enquiry copy translates chosen values while preserving the customer location', () => {
  const message = buildCropEnquiry(
    { crop: 'Cotton', concern: 'Crop nutrition', location: '  Chak 12  ' },
    'ur',
  )
  assert.match(message, /فصل: کپاس/)
  assert.match(message, /فصل کی غذائی ضروریات/)
  assert.match(message, /علاقہ: Chak 12/)
  assert.doesNotMatch(message, /Crop nutrition/)
  assert.match(
    buildCropEnquiry({ crop: 'Custom crop' }, 'ur', [
      { original: 'Custom crop', translation: 'مخصوص فصل' },
    ]),
    /مخصوص فصل/,
  )
})
