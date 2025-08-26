import React from "react";
import { COLORS } from "../../utils/constants";

const Card = ({ title, children, style = {}, padding = "20px" }) => {
  const cardStyle = {
    border: `1px solid ${COLORS.secondary}20`,
    borderRadius: 12,
    background: COLORS.surface,
    marginBottom: 16,
    boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
    overflow: "hidden",
    transition: "all 0.2s ease",
    ...style,
  };
  const headerStyle = {
    padding: "16px 20px",
    borderBottom: `1px solid ${COLORS.secondary}20`,
    fontWeight: 600,
    fontSize: 16,
    color: COLORS.text,
    background: COLORS.light,
  };
  const bodyStyle = { padding };
  return (
    <div style={cardStyle}>
      {title && <div style={headerStyle}>{title}</div>}
      <div style={bodyStyle}>{children}</div>
    </div>
  );
};

export default Card;
