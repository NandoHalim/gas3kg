import React from "react";
import { COLORS } from "../../utils/constants";

const StockDonut = ({ isi = 0, kosong = 0 }) => {
  const total = Math.max(isi + kosong, 1);
  const r = 54;
  const c = 2 * Math.PI * r;
  const isiLen = c * (isi / total);
  return (
    <div
      style={{
        display: "flex",
        gap: 16,
        alignItems: "center",
        justifyContent: "center",
        padding: 8,
      }}
    >
      <svg width="140" height="140" viewBox="0 0 140 140">
        <circle
          cx="70"
          cy="70"
          r={r}
          stroke="#f1f5f9"
          strokeWidth="14"
          fill="none"
        />
        <circle
          cx="70"
          cy="70"
          r={r}
          stroke={COLORS.primary}
          strokeWidth="14"
          fill="none"
          strokeDasharray={`${isiLen} ${c - isiLen}`}
          strokeLinecap="round"
          transform="rotate(-90 70 70)"
        />
      </svg>
      <div style={{ display: "grid", gap: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span
            style={{
              width: 12,
              height: 12,
              background: COLORS.primary,
              borderRadius: 3,
              display: "inline-block",
            }}
          />
          <span>
            Isi: <b>{isi}</b> ({Math.round((isi / total) * 100)}%)
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span
            style={{
              width: 12,
              height: 12,
              background: COLORS.danger,
              borderRadius: 3,
              display: "inline-block",
            }}
          />
          <span>
            Kosong: <b>{kosong}</b> ({Math.round((kosong / total) * 100)}%)
          </span>
        </div>
        <div style={{ fontSize: 12, color: COLORS.secondary }}>
          Total: {isi + kosong} tabung
        </div>
      </div>
    </div>
  );
};

export default StockDonut;
