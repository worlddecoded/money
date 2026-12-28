"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
};

export default function Modal({
  open,
  onClose,
  title,
  children,
}: Props) {
  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="nocfi-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="nocfi-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="nocfi-modal-title"
      >
        <div className="nocfi-modal-header">
          <h2 id="nocfi-modal-title">{title}</h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="nocfi-icon-button"
          >
            <X size={20} />
          </button>
        </div>

        <div className="nocfi-modal-content">{children}</div>
      </section>
    </div>
  );
}