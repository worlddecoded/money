import React from "react";

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & {
  label?: string;
  error?: string;
};

export default function Input({
  label,
  error,
  id,
  className = "",
  ...props
}: InputProps) {
  const inputId = id || props.name;

  return (
    <div className="nocfi-field">
      {label && <label htmlFor={inputId}>{label}</label>}

      <input
        {...props}
        id={inputId}
        className={`nocfi-input ${className}`}
        aria-invalid={Boolean(error)}
      />

      {error && <small className="nocfi-error">{error}</small>}
    </div>
  );
}