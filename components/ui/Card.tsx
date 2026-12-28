import React from "react";

type CardProps = {
  children: React.ReactNode;
  title?: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
};

export default function Card({
  children,
  title,
  description,
  action,
  className = "",
}: CardProps) {
  return (
    <section className={`nocfi-card ${className}`}>
      {(title || description || action) && (
        <div className="nocfi-card-header">
          <div>
            {title && <h2>{title}</h2>}
            {description && <p>{description}</p>}
          </div>
          {action}
        </div>
      )}

      {children}
    </section>
  );
}