import { useMemo } from 'react'
import AdminSelect from './AdminSelect'
import { optionsFromChildren } from '../../utils/selectOptions'
export default function SearchableSelect({ children, onChange, name, className = '', ...props }) {
  const options = useMemo(() => optionsFromChildren(children), [children])
  const layout = className
    .split(/\s+/)
    .filter((token) => /^(?:[a-z]+:)?(?:col-span-|w-|min-w-|max-w-|hidden$)/.test(token))
    .join(' ')
  return (
    <AdminSelect
      {...props}
      className={`w-full ${layout}`}
      name={name}
      options={options}
      onChange={(value) =>
        onChange?.({
          target: { name, value: String(value), type: 'select-one' },
          currentTarget: { name, value: String(value), type: 'select-one' },
        })
      }
    />
  )
}
