import React from "react";
import { COLORS } from "../../utils/constants";

const Button = ({
  children,
  onClick,
  primary = false,
  secondary = false,
  danger = false,
  disabled = false,
  style,
  size = "md",
  icon,
}) => {
  const sizes = {
    sm: { padding: "6px 10px", fontSize: 12, borderRadius: 6 },
    md: { padding: "10px 16px", fontSize: 14, borderRadius: 8 },
    lg: { padding: "12px 18px", fontSize: 16, borderRadius: 10 },
  };

  let bgColor = "white";
  let textColor = COLORS.text;
  let borderColor = "#d1d5db";

  if (primary) {
    bgColor = COLORS.primary;
    textColor = "white";
    borderColor = COLORS.primary;
  } else if (secondary) {
    bgColor = COLORS.secondary;
    textColor = "white";
    borderColor = COLORS.secondary;
  } else if (danger) {
    bgColor = COLORS.danger;
    textColor = "white";
    borderColor = COLORS.danger;
  }

  return (
    <button
      type="button"
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      style={{
        border: `1px solid ${borderColor}`,
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.6 : 1,
        background: bgColor,
        color: textColor,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "6px",
        fontWeight: 500,
        transition: "all 0.2s ease",
        boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
        ...(sizes[size] || sizes.md),
        ...style,
      }}
    >
      {icon && <span>{icon}</span>}
      {children}
    </button>
  );
};

export default Button;
