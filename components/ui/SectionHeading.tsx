import React from "react";

type Props = {
  title: string;
  description?: string;
  action?: React.ReactNode;
};

export default function SectionHeading({
  title,
  description,
  action,
}: Props) {
  return (
    <div className="nocfi-section-heading">
      <div>
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>

      {action}
    </div>
  );
}