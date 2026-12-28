import React from "react";

type BadgeProps = {
  children: React.ReactNode;
  variant?: "success" | "warning" | "danger" | "neutral" | "info";
};

export default function Badge({
  children,
  variant = "neutral",
}: BadgeProps) {
  return (
    <span className={`nocfi-badge ${variant}`}>
      {children}
    </span>
  );
}