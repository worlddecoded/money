import React from "react";
import { Inbox } from "lucide-react";

type EmptyStateProps = {
  title: string;
  description: string;
  action?: React.ReactNode;
};

export default function EmptyState({
  title,
  description,
  action,
}: EmptyStateProps) {
  return (
    <div className="nocfi-empty-state">
      <div className="nocfi-empty-icon">
        <Inbox size={32} />
      </div>

      <h3>{title}</h3>
      <p>{description}</p>

      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}