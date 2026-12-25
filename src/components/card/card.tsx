import React from "react";
import "./card.css";

interface CardProps {
  /** Card content */
  children: React.ReactNode;
  /** Optional header title */
  title?: string;
  /** Optional footer action */
  action?: React.ReactNode;
  /** Subtle elevation */
  elevated?: boolean;
  /** Additional CSS class */
  className?: string;
}

export function Card({
  children,
  title,
  action,
  elevated = false,
  className,
}: CardProps) {
  return (
    <div className={`card ${elevated ? "elevated" : ""} ${className}`}>
      {title && <div className="card-header">{title}</div>}
      <div className="card-body">{children}</div>
      {action && <div className="card-footer">{action}</div>}
    </div>
  );
}