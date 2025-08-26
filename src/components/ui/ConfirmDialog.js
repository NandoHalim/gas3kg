import React from "react";
import { COLORS } from "../../utils/constants";
import Button from "./Button";

const ConfirmDialog = ({
  open,
  title = "Konfirmasi",
  message,
  onConfirm,
  onCancel,
  loading,
}) => {
  if (!open) return null;
  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 10000,
        backdropFilter: "blur(4px)",
      }}
    >
      <div
        style={{
          background: COLORS.surface,
          borderRadius: 12,
          width: 420,
          maxWidth: "92%",
          boxShadow:
            "0 20px 25px -5px rgba(0,0,0,0.1),0 10px 10px -5px rgba(0,0,0,0.04)",
          border: `1px solid ${COLORS.secondary}20`,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            padding: "16px 20px",
            borderBottom: `1px solid ${COLORS.secondary}20`,
            fontWeight: 600,
            fontSize: 16,
            color: COLORS.text,
            background: COLORS.light,
          }}
        >
          {title}
        </div>
        <div style={{ padding: 20, color: COLORS.text }}>{message}</div>
        <div
          style={{
            padding: 20,
            display: "flex",
            gap: 12,
            justifyContent: "flex-end",
            borderTop: `1px solid ${COLORS.secondary}20`,
          }}
        >
          <Button onClick={onCancel} disabled={loading}>
            Batal
          </Button>
          <Button danger onClick={onConfirm} disabled={loading}>
            {loading ? "Memproses…" : "Ya, Hapus"}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDialog;
