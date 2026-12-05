import { T } from '../../i18n/Language'
import { serviceIcons } from '../../data/serviceIcons'

const ServiceIconPicker = ({ value, onChange, label }) => {
  const selected = serviceIcons.find((option) => option.value === value)
  const SelectedIcon = selected?.icon
  return (
    <details className="min-w-0 rounded-xl border border-primary-700 bg-cream p-4 sm:col-span-3">
      <summary className="cursor-pointer text-sm font-medium text-primary">
        {SelectedIcon && <SelectedIcon size={20} className="mr-2 inline" aria-hidden="true" />}
        <T>{selected?.label || 'Choose an icon'}</T>{' '}
        <span className="ml-2 text-xs text-primary-300">
          <T>Change icon</T>
        </span>
      </summary>
      <fieldset className="mt-4 space-y-3">
        <legend className="px-1 text-sm font-semibold text-primary">
          <T>{label}</T>
        </legend>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {serviceIcons.map(({ value: option, label: name, icon: Icon }) => (
            <label key={option} className="relative cursor-pointer">
              <input
                type="radio"
                name={label}
                value={option}
                checked={value === option}
                onChange={() => onChange(option)}
                className="peer sr-only"
              />
              <span className="flex h-full flex-col items-center gap-2 rounded-xl border border-primary-700 bg-white p-3 text-center text-xs text-primary transition peer-checked:border-gold peer-checked:bg-gold/10 peer-checked:ring-1 peer-checked:ring-gold peer-focus-visible:ring-2 peer-focus-visible:ring-primary">
                <Icon size={22} aria-hidden="true" />
                <T>{name}</T>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
    </details>
  )
}

export default ServiceIconPicker
