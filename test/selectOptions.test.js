import assert from 'node:assert/strict'
import test from 'node:test'
import React from 'react'
import {
  filterSelectOptions,
  nextSelectIndex,
  optionsFromChildren,
} from '../src/utils/selectOptions.js'
import { translate } from '../src/i18n/translate.js'

test('select search matches translated labels and Arabic/Urdu letter variations', () => {
  const rows = [
    { value: '', label: 'Unassigned' },
    { value: 'person', label: 'Muhammad Zafar' },
    { value: 'wheat', label: 'Wheat' },
    { value: 'urdu', label: 'مکئی' },
  ]
  assert.deepEqual(
    filterSelectOptions(rows, '  ZAFAR muhammad ').map((row) => row.value),
    ['person'],
  )
  assert.deepEqual(
    filterSelectOptions(rows, 'گندم', (value) => translate(value, 'ur')).map((row) => row.value),
    ['wheat'],
  )
  assert.deepEqual(
    filterSelectOptions(rows, 'مكئي').map((row) => row.value),
    ['urdu'],
  )
  assert.equal(filterSelectOptions(rows, 'unknown').length, 0)
  assert.equal(filterSelectOptions(rows, '').length, rows.length)
})

test('keyboard movement wraps, skips disabled options and handles empty results', () => {
  const rows = [{ disabled: true }, { value: 'first' }, { disabled: true }, { value: 'last' }]
  assert.equal(nextSelectIndex(rows, -1, 1), 1)
  assert.equal(nextSelectIndex(rows, -1, -1), 3)
  assert.equal(nextSelectIndex(rows, 1, 1), 3)
  assert.equal(nextSelectIndex(rows, 3, 1), 1)
  assert.equal(nextSelectIndex(rows, 1, -1), 3)
  assert.equal(nextSelectIndex([], -1, 1), -1)
  assert.equal(nextSelectIndex([{ disabled: true }], 0, 1), -1)
})

test('native option conversion retains values, localized wrappers and disabled groups', () => {
  const T = () => null
  const children = [
    React.createElement('option', { value: '' }, React.createElement(T, null, 'Unassigned')),
    React.createElement(React.Fragment, null, [
      React.createElement('option', { key: 'person', value: 'staff-id' }, 'Muhammad Zafar'),
    ]),
    React.createElement(
      'optgroup',
      { disabled: true },
      React.createElement('option', { value: 'inactive' }, 'Inactive staff'),
    ),
  ]
  assert.deepEqual(optionsFromChildren(children), [
    { value: '', label: 'Unassigned', disabled: false },
    { value: 'staff-id', label: 'Muhammad Zafar', disabled: false },
    { value: 'inactive', label: 'Inactive staff', disabled: true },
  ])
})
