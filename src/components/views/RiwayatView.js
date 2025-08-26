import React, { useState, useMemo } from "react";
import Card from "../ui/Card";
import Input from "../ui/Input";
import Button from "../ui/Button";
import { todayStr, fmtIDR } from "../../utils/helpers";
import { COLORS } from "../../utils/constants";

const RiwayatView = ({ sales, onCancel }) => {
  const [filter, setFilter] = useState({
    search: "",
    startDate: "",
    endDate: "",
    metode: "SEMUA",
  });
  const itemsPerPage = 10;
  const [page, setPage] = useState(1);

  const data = useMemo(
    () =>
      sales.filter((s) => {
        const byName =
          !filter.search ||
          s.customer.toLowerCase().includes(filter.search.toLowerCase());
        const byFrom = !filter.startDate || s.date >= filter.startDate;
        const byTo = !filter.endDate || s.date <= filter.endDate;
        const byMethod =
          filter.metode === "SEMUA" || s.method === filter.metode;
        return byName && byFrom && byTo && byMethod;
      }),
    [sales, filter]
  );

  const totalPages = Math.max(1, Math.ceil(data.length / itemsPerPage));
  const rows = data.slice((page - 1) * itemsPerPage, page * itemsPerPage);
  const totalAmount = data.reduce((a, s) => a + s.total, 0);
  const totalQty = data.reduce((a, s) => a + s.qty, 0);

  const exportCSV = () => {
    const header = [
      "ID",
      "Tanggal",
      "Pelanggan",
      "Qty",
      "Harga",
      "Total",
      "Metode",
      "Menggunakan_Titipan",
      "Jumlah_Titipan_Terpakai",
    ];
    const csv = [
      header,
      ...data.map((s) => [
        s.id,
        s.date,
        s.customer,
        s.qty,
        s.price,
        s.total,
        s.method,
        s.menggunakan_titipan ? "Ya" : "Tidak",
        s.jumlah_titipan_terpakai || 0,
      ]),
    ]
      .map((r) => r.join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `riwayat-transaksi-${todayStr()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          marginBottom: 24,
        }}
      >
        <Button onClick={onCancel} icon="←">
          Kembali
        </Button>
        <h1 style={{ margin: 0, color: COLORS.text }}>Riwayat Transaksi</h1>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px,1fr))",
          gap: 16,
          marginBottom: 16,
        }}
      >
        <Card>
          <div style={{ textAlign: "center" }}>
            <div
              style={{ fontSize: 14, color: COLORS.secondary, marginBottom: 8 }}
            >
              Total Transaksi
            </div>
            <div
              style={{
                fontSize: 24,
                fontWeight: "bold",
                color: COLORS.primary,
              }}
            >
              {data.length}
            </div>
          </div>
        </Card>
        <Card>
          <div style={{ textAlign: "center" }}>
            <div
              style={{ fontSize: 14, color: COLORS.secondary, marginBottom: 8 }}
            >
              Total Penjualan
            </div>
            <div
              style={{
                fontSize: 20,
                fontWeight: "bold",
                color: COLORS.success,
              }}
            >
              {fmtIDR(totalAmount)}
            </div>
          </div>
        </Card>
        <Card>
          <div style={{ textAlign: "center" }}>
            <div
              style={{ fontSize: 14, color: COLORS.secondary, marginBottom: 8 }}
            >
              Total Qty
            </div>
            <div
              style={{ fontSize: 24, fontWeight: "bold", color: COLORS.danger }}
            >
              {totalQty}
            </div>
          </div>
        </Card>
        <Card>
          <div style={{ textAlign: "center" }}>
            <div
              style={{ fontSize: 14, color: COLORS.secondary, marginBottom: 8 }}
            >
              Pakai Titipan
            </div>
            <div
              style={{
                fontSize: 20,
                fontWeight: "bold",
                color: COLORS.warning,
              }}
            >
              {data.filter((s) => s.menggunakan_titipan).length}
            </div>
          </div>
        </Card>
      </div>

      <Card title="Filter Transaksi">
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px,1fr))",
            gap: 16,
          }}
        >
          <div>
            <label
              style={{
                display: "block",
                marginBottom: 8,
                fontWeight: 500,
                color: COLORS.text,
              }}
            >
              Cari
            </label>
            <Input
              placeholder="Nama pelanggan..."
              value={filter.search}
              onChange={(e) => setFilter({ ...filter, search: e.target.value })}
            />
          </div>
          <div>
            <label
              style={{
                display: "block",
                marginBottom: 8,
                fontWeight: 500,
                color: COLORS.text,
              }}
            >
              Dari
            </label>
            <Input
              type="date"
              value={filter.startDate}
              onChange={(e) =>
                setFilter({ ...filter, startDate: e.target.value })
              }
            />
          </div>
          <div>
            <label
              style={{
                display: "block",
                marginBottom: 8,
                fontWeight: 500,
                color: COLORS.text,
              }}
            >
              Sampai
            </label>
            <Input
              type="date"
              value={filter.endDate}
              onChange={(e) =>
                setFilter({ ...filter, endDate: e.target.value })
              }
            />
          </div>
          <div>
            <label
              style={{
                display: "block",
                marginBottom: 8,
                fontWeight: 500,
                color: COLORS.text,
              }}
            >
              Metode
            </label>
            <select
              value={filter.metode}
              onChange={(e) => setFilter({ ...filter, metode: e.target.value })}
              style={{
                padding: "10px 12px",
                border: `1px solid ${COLORS.secondary}20`,
                borderRadius: 8,
                width: "100%",
                backgroundColor: COLORS.surface,
                color: COLORS.text,
              }}
            >
              <option value="SEMUA">Semua</option>
              <option value="TUNAI">Tunai</option>
              <option value="HUTANG">Hutang</option>
            </select>
          </div>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: 12,
            marginTop: 16,
          }}
        >
          <Button onClick={exportCSV} icon="📄">
            Export CSV
          </Button>
          <Button
            primary
            onClick={() => {
              setFilter({
                search: "",
                startDate: "",
                endDate: "",
                metode: "SEMUA",
              });
              setPage(1);
            }}
            icon="🔄"
          >
            Reset Filter
          </Button>
        </div>
      </Card>

      <Card
        title={`Data Transaksi (${data.length} items)`}
        style={{ marginTop: 16 }}
      >
        {rows.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: 40,
              color: COLORS.secondary,
            }}
          >
            <div style={{ fontSize: 48, marginBottom: 16 }}>📋</div>
            <div>Tidak ada data transaksi</div>
          </div>
        ) : (
          <>
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr
                    style={{ borderBottom: `2px solid ${COLORS.secondary}20` }}
                  >
                    <th
                      style={{
                        padding: "12px 8px",
                        textAlign: "left",
                        color: COLORS.text,
                      }}
                    >
                      Tanggal
                    </th>
                    <th
                      style={{
                        padding: "12px 8px",
                        textAlign: "left",
                        color: COLORS.text,
                      }}
                    >
                      Pelanggan
                    </th>
                    <th
                      style={{
                        padding: "12px 8px",
                        textAlign: "right",
                        color: COLORS.text,
                      }}
                    >
                      Qty
                    </th>
                    <th
                      style={{
                        padding: "12px 8px",
                        textAlign: "right",
                        color: COLORS.text,
                      }}
                    >
                      Harga
                    </th>
                    <th
                      style={{
                        padding: "12px 8px",
                        textAlign: "right",
                        color: COLORS.text,
                      }}
                    >
                      Total
                    </th>
                    <th
                      style={{
                        padding: "12px 8px",
                        textAlign: "center",
                        color: COLORS.text,
                      }}
                    >
                      Metode
                    </th>
                    <th
                      style={{
                        padding: "12px 8px",
                        textAlign: "center",
                        color: COLORS.text,
                      }}
                    >
                      Titipan
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((s) => (
                    <tr
                      key={s.id}
                      style={{
                        borderBottom: `1px solid ${COLORS.secondary}10`,
                      }}
                    >
                      <td style={{ padding: "12px 8px", color: COLORS.text }}>
                        {new Date(s.date).toLocaleDateString("id-ID")}
                      </td>
                      <td
                        style={{
                          padding: "12px 8px",
                          fontWeight: 500,
                          color: COLORS.text,
                        }}
                      >
                        {s.customer}
                      </td>
                      <td
                        style={{
                          padding: "12px 8px",
                          textAlign: "right",
                          color: COLORS.text,
                        }}
                      >
                        {s.qty}
                      </td>
                      <td
                        style={{
                          padding: "12px 8px",
                          textAlign: "right",
                          color: COLORS.text,
                        }}
                      >
                        {fmtIDR(s.price)}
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
                      <td style={{ padding: "12px 8px", textAlign: "center" }}>
                        <span
                          style={{
                            padding: "4px 8px",
                            borderRadius: 6,
                            fontSize: 12,
                            fontWeight: 500,
                            background:
                              s.method === "HUTANG"
                                ? `${COLORS.danger}15`
                                : `${COLORS.success}15`,
                            color:
                              s.method === "HUTANG"
                                ? COLORS.danger
                                : COLORS.success,
                          }}
                        >
                          {s.method}
                        </span>
                      </td>
                      <td style={{ padding: "12px 8px", textAlign: "center" }}>
                        {s.menggunakan_titipan ? (
                          <span
                            style={{
                              padding: "4px 8px",
                              borderRadius: 6,
                              fontSize: 12,
                              fontWeight: 500,
                              background: `${COLORS.warning}15`,
                              color: COLORS.warning,
                              display: "inline-block",
                            }}
                          >
                            📦 {s.jumlah_titipan_terpakai || 0}
                          </span>
                        ) : (
                          <span
                            style={{
                              padding: "4px 8px",
                              borderRadius: 6,
                              fontSize: 12,
                              color: COLORS.secondary,
                              fontStyle: "italic",
                            }}
                          >
                            -
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {totalPages > 1 && (
              <div
                style={{
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                  gap: 8,
                  marginTop: 24,
                }}
              >
                <Button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  icon="←"
                >
                  Prev
                </Button>
                <span style={{ color: COLORS.secondary }}>
                  Halaman {page} dari {totalPages}
                </span>
                <Button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  icon="→"
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  );
};

export default RiwayatView;
