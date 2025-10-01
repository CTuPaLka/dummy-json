"use client";

import React from "react";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary";
};

export function Button({ variant = "primary", children, ...props }: ButtonProps) {
  const baseStyle: React.CSSProperties = {
    borderRadius: 8,
    padding: "10px 16px",
    fontSize: 14,
    cursor: "pointer",
    border: "1px solid transparent",
  };

  const variants: Record<string, React.CSSProperties> = {
    primary: {
      background: "var(--foreground)",
      color: "var(--background)",
    },
    secondary: {
      background: "transparent",
      color: "inherit",
      borderColor: "rgba(0,0,0,0.15)",
    },
  };

  return (
    <button
      style={{ ...baseStyle, ...variants[variant] }}
      {...props}>
      {children}
    </button>
  );
}
