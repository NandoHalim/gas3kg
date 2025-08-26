import React, { useState, useEffect, useMemo } from "react";
import Header from "./components/layout/Header";
import Navigation from "./components/layout/Navigation";
import LoginView from "./components/views/LoginView";
import DashboardView from "./components/views/DashboardView";
import PenjualanView from "./components/views/PenjualanView";
import StokView from "./components/views/StokView";
import RiwayatView from "./components/views/RiwayatView";
import DevTests from "./components/DevTests";
import ConfirmDialog from "./components/ui/ConfirmDialog";
import DataService from "./services/DataService";
import { useToast } from "./context/ToastContext";
import { isDatasetEmpty } from "./utils/helpers";
import { COLORS } from "./utils/constants"; // Pastikan import COLORS

function MainApp() {
  // ... kode lainnya tetap sama
  const [user, setUser] = useState(null);
  const [stocks, setStocks] = useState({ ISI: 0, KOSONG: 0 });
  const [sales, setSales] = useState([]);
  const [currentView, setCurrentView] = useState("dashboard");
  const [loading, setLoading] = useState(true);
  const [showTests, setShowTests] = useState(false);
  const { push } = useToast();
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    try {
      setStocks(DataService.loadStocks());
      setSales(DataService.loadSales());
    } finally {
      setLoading(false);
    }
  }, []);

  const isEmptyData = useMemo(
    () => isDatasetEmpty(stocks, sales),
    [stocks, sales]
  );

  const navigateTo = (v) => setCurrentView(v);

  const refreshData = () => {
    setStocks(DataService.loadStocks());
    setSales(DataService.loadSales());
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentView("dashboard");
  };

  const handleResetAll = () => {
    if (isEmptyData) {
      push("Data sudah kosong — tidak ada yang direset");
      return;
    }
    setConfirmReset(true);
  };

  const proceedResetAll = () => {
    setResetting(true);
    try {
      DataService.resetAll();
      setStocks(DataService.loadStocks());
      setSales(DataService.loadSales());
      setCurrentView("dashboard");
      push("Semua data berhasil dihapus", "success");
    } finally {
      setResetting(false);
      setConfirmReset(false);
    }
  };

  if (!user) return <LoginView onLogin={setUser} />;

  if (loading)
    return (
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
          background: COLORS.background,
        }}
      >
        <div
          style={{
            padding: 24,
            background: COLORS.surface,
            borderRadius: 12,
            boxShadow: "0 4px 6px rgba(0,0,0,0.05)",
            color: COLORS.text,
          }}
        >
          Loading...
        </div>
      </div>
    );

  const view = (() => {
    switch (currentView) {
      case "dashboard":
        return (
          <DashboardView
            stocks={stocks}
            sales={sales}
            onNavigate={navigateTo}
          />
        );
      case "jual":
        return (
          <PenjualanView
            stocks={stocks}
            onSave={refreshData}
            onCancel={() => navigateTo("dashboard")}
          />
        );
      case "stok":
        return (
          <StokView
            stocks={stocks}
            onSave={(ns) => {
              setStocks(ns);
            }}
            onCancel={() => navigateTo("dashboard")}
          />
        );
      case "riwayat":
        return (
          <RiwayatView sales={sales} onCancel={() => navigateTo("dashboard")} />
        );
      default:
        return (
          <div style={{ padding: 20, color: COLORS.text }}>
            Halaman tidak ditemukan
          </div>
        );
    }
  })();

  return (
    <div
      style={{
        maxWidth: 1200,
        margin: "0 auto",
        padding: 20,
        minHeight: "100vh",
        backgroundColor: COLORS.background,
      }}
    >
      <Header user={user} onLogout={handleLogout} />

      <Navigation
        currentView={currentView}
        onNavigate={navigateTo}
        onResetAll={handleResetAll}
        onToggleTests={() => setShowTests((s) => !s)}
        resetting={resetting}
        isEmptyData={isEmptyData}
        showTests={showTests}
      />

      {showTests && <DevTests />}
      <main>{view}</main>

      <ConfirmDialog
        open={confirmReset}
        title="Konfirmasi Reset Data"
        message="Yakin ingin menghapus SEMUA data (stok & transaksi)? Tindakan ini tidak bisa dibatalkan."
        onConfirm={proceedResetAll}
        onCancel={() => setConfirmReset(false)}
        loading={resetting}
      />
    </div>
  );
}

export default MainApp;
