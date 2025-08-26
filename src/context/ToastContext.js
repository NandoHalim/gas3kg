import React, { createContext, useContext, useState } from "react";
import { COLORS } from "../utils/constants";

const ToastContext = createContext({ push: () => {} });

export const useToast = () => useContext(ToastContext);

function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const push = (message, type = "info") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2400);
  };

  const itemStyle = (type) => ({
    padding: "12px 16px",
    borderRadius: 8,
    border: `1px solid ${COLORS.secondary}20`,
    background:
      type === "success"
        ? `${COLORS.success}15`
        : type === "error"
        ? `${COLORS.danger}15`
        : `${COLORS.info}15`,
    color:
      type === "success"
        ? COLORS.success
        : type === "error"
        ? COLORS.danger
        : COLORS.info,
    boxShadow: "0 4px 6px -1px rgba(0,0,0,0.1),0 2px 4px -1px rgba(0,0,0,0.06)",
    minWidth: 220,
    display: "flex",
    alignItems: "center",
    gap: 8,
  });

  return (
    <ToastContext.Provider value={{ push }}>
      {children}
      <div
        style={{
          position: "fixed",
          top: 16,
          right: 16,
          display: "flex",
          flexDirection: "column",
          gap: 8,
          zIndex: 9999,
        }}
      >
        {toasts.map((t) => (
          <div key={t.id} style={itemStyle(t.type)}>
            {t.type === "success" && "✅"}
            {t.type === "error" && "❌"}
            {t.type === "info" && "ℹ️"}
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export default ToastProvider;
