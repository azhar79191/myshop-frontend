export const normalizeOptionSearch = (value) =>
  String(value ?? '')
    .normalize('NFKC')
    .toLocaleLowerCase()
    .replace(/[\u064b-\u065f\u0670\u200c\u200d]/g, '')
    .replace(/[يى]/g, 'ی')
    .replace(/ك/g, 'ک')
    .trim()
export const filterSelectOptions = (options, query, translate = (value) => value) => {
  const terms = normalizeOptionSearch(query).split(/\s+/).filter(Boolean)
  return options.filter((option) => {
    const text = normalizeOptionSearch(
      `${option.label} ${translate(option.label)} ${option.searchText || ''}`,
    )
    return terms.every((term) => text.includes(term))
  })
}
export function nextSelectIndex(options, current, direction) {
  if (!options.some((option) => !option.disabled)) return -1
  let index = current < 0 && direction < 0 ? 0 : current
  for (let count = 0; count < options.length; count++) {
    index = (index + direction + options.length) % options.length
    if (!options[index].disabled) return index
  }
  return -1
}
export function selectText(node) {
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(selectText).join('')
  return node && typeof node === 'object' ? selectText(node.props?.children) : ''
}
export function optionsFromChildren(children, inheritedDisabled = false) {
  const rows = []
  for (const node of Array.isArray(children) ? children : [children]) {
    if (!node || typeof node !== 'object') continue
    if (Array.isArray(node)) {
      rows.push(...optionsFromChildren(node, inheritedDisabled))
      continue
    }
    if (node.type === 'option')
      rows.push({
        value: String(node.props.value ?? selectText(node.props.children)),
        label: selectText(node.props.children),
        disabled: inheritedDisabled || Boolean(node.props.disabled),
      })
    else
      rows.push(
        ...optionsFromChildren(
          node.props?.children,
          inheritedDisabled || (node.type === 'optgroup' && Boolean(node.props.disabled)),
        ),
      )
  }
  return rows
}
