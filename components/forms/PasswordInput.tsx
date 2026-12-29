"use client";

import { useState, type InputHTMLAttributes } from "react";
import { Eye, EyeOff } from "lucide-react";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "type"> & {
  label: string;
  id: string;
  error?: string;
  hint?: string;
};

export default function PasswordInput({ label, id, error, hint, ...props }: Props) {
  const [visible, setVisible] = useState(false);
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;

  return (
    <div className="nocfi-field">
      <label htmlFor={id}>{label}</label>
      <div className="nocfi-password">
        <input
          {...props}
          id={id}
          type={visible ? "text" : "password"}
          autoCapitalize="none"
          spellCheck={false}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`}
          aria-pressed={visible}
          aria-controls={id}
        >
          {visible ? <EyeOff size={20} aria-hidden="true" /> : <Eye size={20} aria-hidden="true" />}
        </button>
      </div>
      {hint && <small id={`${id}-hint`} className="nocfi-hint">{hint}</small>}
      {error && <small id={`${id}-error`} className="nocfi-field-error" role="alert">{error}</small>}
    </div>
  );
}
