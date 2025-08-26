import React from "react";
import { COLORS } from "../../utils/constants";

const StatCard = ({ title, value, subtitle, color = COLORS.primary, icon }) => (
  <div
    style={{
      border: `1px solid ${COLORS.secondary}20`,
      borderRadius: 12,
      background: "linear-gradient(180deg,#ffffff,#f9fafb)",
      padding: 20,
      boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
      transition: "all 0.2s ease",
    }}
  >
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 8,
      }}
    >
      <span style={{ fontSize: 14, color: COLORS.secondary }}>{title}</span>
      {icon && <span style={{ fontSize: 18 }}>{icon}</span>}
    </div>
    <div style={{ fontSize: 32, fontWeight: 700, color, marginBottom: 4 }}>
      {value}
    </div>
    {subtitle && (
      <div style={{ fontSize: 12, color: COLORS.secondary }}>{subtitle}</div>
    )}
  </div>
);

export default StatCard;
