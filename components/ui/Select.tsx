import React from "react";

type SelectProps = React.SelectHTMLAttributes<HTMLSelectElement> & {
  label?: string;
  error?: string;
  options: { label: string; value: string }[];
};

export default function Select({
  label,
  error,
  options,
  id,
  className = "",
  ...props
}: SelectProps) {
  const selectId = id || props.name;

  return (
    <div className="nocfi-field">
      {label && <label htmlFor={selectId}>{label}</label>}

      <select
        {...props}
        id={selectId}
        className={`nocfi-input ${className}`}
        aria-invalid={Boolean(error)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>

      {error && <small className="nocfi-error">{error}</small>}
    </div>
  );
}