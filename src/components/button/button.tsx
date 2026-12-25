import React from "react";
import "./button.css";

interface ButtonProps {
  /** Button text content */
  children: React.ReactNode;
  /** Optional click handler */
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  /** Disabled state */
  disabled?: boolean;
  /** Button variant — primary, secondary, ghost */
  variant?: "primary" | "secondary" | "ghost";
  /** Additional CSS class */
  className?: string;
  /** Aria label for accessibility */
  "aria-label"?: string;
}

export function Button({
  children,
  onClick,
  disabled = false,
  variant = "primary",
  className,
  "aria-label": ariaLabel,
}: ButtonProps) {
  const baseClasses = "btn focus-visible outline-none transition-colors";

  const variantClasses = {
    primary:
      "bg-primary text-white hover:bg-primary-dark",
    secondary:
      "bg-secondary text-white hover:bg-secondary-dark",
    ghost: "bg-transparent text-primary hover:bg-primary-light",
  };

  return (
    <button
      className={`${baseClasses} ${variantClasses[variant]} ${className}`}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
    >
      {children}
    </button>
  );
}