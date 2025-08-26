import React from "react";
import { COLORS } from "../../utils/constants";

const Input = ({
  value,
  onChange,
  placeholder,
  type = "text",
  style,
  ...p
}) => (
  <input
    type={type}
    value={value}
    onChange={onChange}
    placeholder={placeholder}
    style={{
      padding: "10px 12px",
      border: `1px solid ${COLORS.secondary}20`,
      borderRadius: 8,
      width: "100%",
      backgroundColor: COLORS.surface,
      color: COLORS.text,
      transition: "all 0.2s ease",
      boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
      ...style,
    }}
    {...p}
  />
);

export default Input;
