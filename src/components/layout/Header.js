import React from "react";
import Button from "../ui/Button";
import { COLORS } from "../../utils/constants"; // Tambahkan import ini

const Header = ({ user, onLogout }) => {
  // ... kode lainnya tetap sama
  return (
    <header
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 32,
        padding: 20,
        background: COLORS.surface,
        borderRadius: 12,
        boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
        border: `1px solid ${COLORS.secondary}20`,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <h1 style={{ margin: 0, color: COLORS.text }}>Gas 3KG Manager</h1>
        <span
          style={{
            padding: "4px 8px",
            background: COLORS.primary,
            color: "white",
            borderRadius: 6,
            fontSize: 12,
            fontWeight: 500,
          }}
        >
          v1.0
        </span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <span style={{ color: COLORS.text }}>
          Selamat datang, <strong>{user.name}</strong>
        </span>
        <Button onClick={onLogout}>Logout</Button>
      </div>
    </header>
  );
};

export default Header;
