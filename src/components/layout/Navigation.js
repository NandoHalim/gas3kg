import React from "react";
import Button from "../ui/Button";
import { COLORS } from "../../utils/constants"; // Tambahkan import ini

const Navigation = ({
  currentView,
  onNavigate,
  onResetAll,
  onToggleTests,
  resetting,
  isEmptyData,
  showTests,
}) => {
  // ... kode lainnya tetap sama
  return (
    <nav
      style={{
        display: "flex",
        gap: 12,
        marginBottom: 32,
        flexWrap: "wrap",
        background: COLORS.surface,
        padding: 16,
        borderRadius: 12,
        boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
        border: `1px solid ${COLORS.secondary}20`,
      }}
    >
      <Button
        primary={currentView === "dashboard"}
        onClick={() => onNavigate("dashboard")}
        icon="📊"
      >
        Dashboard
      </Button>
      <Button
        primary={currentView === "jual"}
        onClick={() => onNavigate("jual")}
        icon="➕"
      >
        Penjualan
      </Button>
      <Button
        primary={currentView === "stok"}
        onClick={() => onNavigate("stok")}
        icon="📦"
      >
        Stok
      </Button>
      <Button
        primary={currentView === "riwayat"}
        onClick={() => onNavigate("riwayat")}
        icon="📋"
      >
        Riwayat
      </Button>
      <div style={{ flex: 1 }} />
      <Button
        size="sm"
        onClick={onResetAll}
        danger
        disabled={resetting || isEmptyData}
        title={isEmptyData ? "Data sudah kosong" : undefined}
        icon="🗑️"
      >
        {resetting ? "Mereset…" : "Reset Data"}
      </Button>
      <Button onClick={onToggleTests} icon="🧪">
        {showTests ? "Tutup Tes" : "Buka Tes"}
      </Button>
    </nav>
  );
};

export default Navigation;
