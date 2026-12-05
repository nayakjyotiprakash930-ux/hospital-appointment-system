import { AlertCircle } from 'lucide-react'

export default function FormField({
  label,
  name,
  type = 'text',
  value,
  onChange,
  error,
  options,
  placeholder,
  required = true,
  children,
}) {
  const errorId = `${name}-error`
  const commonProps = {
    id: name,
    name,
    value,
    onChange,
    placeholder,
    'aria-invalid': Boolean(error),
    'aria-describedby': error ? errorId : undefined,
  }

  return (
    <div className={`form-field${type === 'textarea' ? ' form-field-full' : ''}`}>
      <label htmlFor={name}>{label}</label>

      {type === 'select' ? (
        <select {...commonProps}>
          <option value="">{placeholder || 'Select...'}</option>
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      ) : type === 'textarea' ? (
        <textarea {...commonProps} rows={3} />
      ) : (
        <input {...commonProps} type={type} />
      )}

      {error && (
        <span className="field-error" id={errorId} role="alert">
          <AlertCircle size={13} />
          {error}
        </span>
      )}
      {!error && !required && (
        <span className="field-error" style={{ color: 'var(--text-muted)' }}>
          Optional
        </span>
      )}
      {children}
    </div>
  )
}
