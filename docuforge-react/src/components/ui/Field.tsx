import type { ChangeEvent, ReactNode } from 'react';

interface Props {
  label?: string;
  hint?: string;
  value?: string;
  onChange?: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => void;
  placeholder?: string;
  type?: string;
  multiline?: boolean;
  rows?: number;
  prefix?: ReactNode;
  suffix?: ReactNode;
  className?: string;
  id?: string;
  disabled?: boolean;
}

export function Field({
  label,
  hint,
  value,
  onChange,
  placeholder,
  type = 'text',
  multiline = false,
  rows = 3,
  prefix,
  suffix,
  className = '',
  id,
  disabled = false,
}: Props) {
  const control = multiline ? (
    <textarea
      id={id}
      className={`ui-field ${prefix ? 'ui-field-with-prefix' : ''} ${suffix ? 'ui-field-with-suffix' : ''}`}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      rows={rows}
      disabled={disabled}
    />
  ) : (
    <input
      id={id}
      type={type}
      className={`ui-field ${prefix ? 'ui-field-with-prefix' : ''} ${suffix ? 'ui-field-with-suffix' : ''}`}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      disabled={disabled}
    />
  );

  return (
    <label className={`ui-field-wrap ${className}`}>
      {label && <span className="ui-field-label">{label}</span>}
      <span className="ui-field-control">
        {prefix && <span className="ui-field-prefix">{prefix}</span>}
        {control}
        {suffix && <span className="ui-field-suffix">{suffix}</span>}
      </span>
      {hint && <span className="ui-field-hint">{hint}</span>}
    </label>
  );
}
