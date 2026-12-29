import type { InputHTMLAttributes } from "react";

type Props = InputHTMLAttributes<HTMLInputElement> & { label: string; id: string; error?: string };

export default function TextField({ label, id, error, ...props }: Props) {
  return (
    <div className="nocfi-field">
      <label htmlFor={id}>{label}</label>
      <input
        {...props}
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
      />
      {error && <small id={`${id}-error`} className="nocfi-field-error" role="alert">{error}</small>}
    </div>
  );
}
