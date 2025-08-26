import React from "react";
import Card from "../ui/Card";
import Button from "../ui/Button";
import StatCard from "../ui/StatCard";
import StockDonut from "../ui/StockDonut";
import { fmtIDR } from "../../utils/helpers";
import { COLORS } from "../../utils/constants";

const DashboardView = ({ stocks, sales, onNavigate }) => (
  <div>
    {/* HAPUS TOMBOL JUAL BARU DARI HEADER */}
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 24,
      }}
    >
      <h1 style={{ margin: 0, color: COLORS.text }}>Dashboard</h1>
      {/* TOMBOL JUAL BARU DIHAPUS DARI SINI */}
    </div>

    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
        gap: 16,
        marginBottom: 24,
      }}
    >
      <StatCard
        title="Stok Isi"
        value={stocks.ISI}
        subtitle="Gas siap jual"
        color={COLORS.primary}
        icon="🟢"
      />
      <StatCard
        title="Stok Kosong"
        value={stocks.KOSONG}
        subtitle="Tabung milik sendiri"
        color={COLORS.danger}
        icon="⚪"
      />
      <StatCard
        title="Total Penjualan"
        value={sales.length}
        subtitle="Transaksi tercatat"
        color={COLORS.success}
        icon="📊"
      />
      <StatCard
        title="Total Tabung"
        value={stocks.ISI + stocks.KOSONG}
        subtitle="Semua tabung"
        color={COLORS.info}
        icon="🧮"
      />
    </div>

    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
        gap: 16,
        marginBottom: 24,
      }}
    >
      <Card title="Komposisi Stok" padding="16px">
        <StockDonut isi={stocks.ISI} kosong={stocks.KOSONG} />
      </Card>

      <Card title="Aksi Cepat" padding="16px">
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <Button
            onClick={() => onNavigate("jual")}
            icon="➕"
            style={{ justifyContent: "flex-start" }}
          >
            Penjualan Baru
          </Button>
          <Button
            onClick={() => onNavigate("stok")}
            icon="📦"
            style={{ justifyContent: "flex-start" }}
          >
            Kelola Stok
          </Button>
          <Button
            onClick={() => onNavigate("riwayat")}
            icon="📋"
            style={{ justifyContent: "flex-start" }}
          >
            Lihat Riwayat
          </Button>
        </div>
      </Card>
    </div>

    {sales.length > 0 && (
      <Card title="Transaksi Terbaru">
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: `2px solid ${COLORS.secondary}20` }}>
                <th style={{ padding: "12px 8px", textAlign: "left" }}>
                  Tanggal
                </th>
                <th style={{ padding: "12px 8px", textAlign: "left" }}>
                  Pelanggan
                </th>
                <th style={{ padding: "12px 8px", textAlign: "right" }}>Qty</th>
                <th style={{ padding: "12px 8px", textAlign: "right" }}>
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              {sales.slice(0, 5).map((s) => (
                <tr
                  key={s.id}
                  style={{ borderBottom: `1px solid ${COLORS.secondary}10` }}
                >
                  <td style={{ padding: "12px 8px" }}>
                    {new Date(s.date).toLocaleDateString("id-ID")}
                  </td>
                  <td style={{ padding: "12px 8px", fontWeight: 500 }}>
                    {s.customer}
                  </td>
                  <td style={{ padding: "12px 8px", textAlign: "right" }}>
                    {s.qty}
                  </td>
                  <td
                    style={{
                      padding: "12px 8px",
                      textAlign: "right",
                      fontWeight: 600,
                      color: COLORS.success,
                    }}
                  >
                    {fmtIDR(s.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {sales.length > 5 && (
          <div
            style={{
              marginTop: 16,
              textAlign: "center",
              paddingTop: 12,
              borderTop: `1px solid ${COLORS.secondary}20`,
            }}
          >
            <Button onClick={() => onNavigate("riwayat")}>
              Lihat Semua Transaksi
            </Button>
          </div>
        )}
      </Card>
    )}
  </div>
);

export default DashboardView;
