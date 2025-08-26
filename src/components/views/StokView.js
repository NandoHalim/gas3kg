import React, { useState, useEffect } from "react";
import Card from "../ui/Card";
import Input from "../ui/Input";
import Button from "../ui/Button";
import StatCard from "../ui/StatCard";
import StockDonut from "../ui/StockDonut";
import { useToast } from "../../context/ToastContext";
import DataService from "../../services/DataService";
import { todayStr, maxAllowedDate } from "../../utils/helpers";
import { hasForbiddenInNote } from "../../utils/validators";
import { COLORS, MIN_DATE } from "../../utils/constants";

const StokView = ({ stocks, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    jenis: "ISI",
    jumlah: "",
    tanggal: todayStr(),
    keterangan: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { push } = useToast();

  useEffect(() => {
    if (formData.jenis === "ISI") {
      setFormData((p) => ({ ...p, keterangan: "Beli dari Agen" }));
    } else if (formData.jenis === "KOSONG") {
      setFormData((p) => ({ ...p, keterangan: "Beli dari Agen" }));
    } else {
      setFormData((p) => ({ ...p, keterangan: "" }));
    }
  }, [formData.jenis]);

  const handleSubmit = async () => {
    setLoading(true);
    setError("");
    try {
      let result;

      if (formData.jenis === "TITIPAN") {
        if (!formData.keterangan.trim()) {
          throw new Error("Harap isi nama pelanggan untuk tabung titipan");
        }
        if (hasForbiddenInNote(formData.keterangan)) {
          throw new Error("Keterangan tidak boleh berisi angka/kode");
        }

        result = await DataService.addTitipan({
          customer: formData.keterangan,
          qty: Number(formData.jumlah),
          date: formData.tanggal,
          note: `Tabung titipan - ${formData.keterangan}`,
        });
      } else {
        result = await DataService.addStock({
          kind: formData.jenis,
          qty: Number(formData.jumlah),
          date: formData.tanggal,
          note: formData.keterangan,
        });
      }

      onSave(result.stocks || result);
      push("Stok berhasil ditambahkan!", "success");
      setFormData({
        jenis: "ISI",
        jumlah: "",
        tanggal: todayStr(),
        keterangan: "",
      });
    } catch (e) {
      setError(e.message);
      push(e.message, "error");
    } finally {
      setLoading(false);
    }
  };

  // Tambahkan di dalam StokView.js setelah fungsi handleSubmit
  const [showTitipanForm, setShowTitipanForm] = useState(false);
  const [titipanForm, setTitipanForm] = useState({
    customer: "",
    jumlah: "",
    tanggal: todayStr(),
  });

  const handleUseTitipanForIsi = async () => {
    setLoading(true);
    setError("");
    try {
      const result = await DataService.useTitipanForIsi({
        customer: titipanForm.customer,
        qty: Number(titipanForm.jumlah),
        date: titipanForm.tanggal,
        note: `Pengisian dari titipan ${titipanForm.customer}`,
      });

      onSave(result);
      push(
        `${titipanForm.jumlah} tabung titipan dari ${titipanForm.customer} berhasil diisi!`,
        "success"
      );
      setTitipanForm({
        customer: "",
        jumlah: "",
        tanggal: todayStr(),
      });
      setShowTitipanForm(false);
    } catch (e) {
      setError(e.message);
      push(e.message, "error");
    } finally {
      setLoading(false);
    }
  };

  // Tambahkan UI untuk form pengisian titipan di dalam return
  {
    showTitipanForm && (
      <Card title="Pengisian dari Tabung Titipan" style={{ marginTop: 16 }}>
        <div style={{ display: "grid", gap: 16 }}>
          <div>
            <label
              style={{ display: "block", marginBottom: 8, fontWeight: 500 }}
            >
              Nama Pelanggan Pemilik Titipan
            </label>
            <Input
              value={titipanForm.customer}
              onChange={(e) =>
                setTitipanForm({ ...titipanForm, customer: e.target.value })
              }
              placeholder="Nama pelanggan pemilik tabung titipan"
            />
          </div>
          <div>
            <label
              style={{ display: "block", marginBottom: 8, fontWeight: 500 }}
            >
              Jumlah yang akan diisi
            </label>
            <Input
              type="number"
              value={titipanForm.jumlah}
              onChange={(e) =>
                setTitipanForm({ ...titipanForm, jumlah: e.target.value })
              }
              min={1}
              placeholder="Jumlah tabung"
            />
          </div>
          <div>
            <label
              style={{ display: "block", marginBottom: 8, fontWeight: 500 }}
            >
              Tanggal Pengisian
            </label>
            <Input
              type="date"
              value={titipanForm.tanggal}
              onChange={(e) =>
                setTitipanForm({ ...titipanForm, tanggal: e.target.value })
              }
              min={MIN_DATE}
              max={maxAllowedDate()}
            />
          </div>
          <div style={{ display: "flex", gap: 12, justifyContent: "flex-end" }}>
            <Button onClick={() => setShowTitipanForm(false)}>Batal</Button>
            <Button
              primary
              onClick={handleUseTitipanForIsi}
              disabled={!titipanForm.customer.trim() || !titipanForm.jumlah}
            >
              Proses Pengisian
            </Button>
          </div>
        </div>
      </Card>
    );
  }

  {
    !showTitipanForm && stocks.TITIPAN > 0 && (
      <div style={{ marginTop: 16, textAlign: "center" }}>
        <Button onClick={() => setShowTitipanForm(true)}>
          🔄 Isi Stok dari Tabung Titipan
        </Button>
      </div>
    );
  }

  const totalStokKosong = (stocks?.KOSONG || 0) + (stocks?.TITIPAN || 0);
  const kosongPct = totalStokKosong
    ? Math.round((stocks.KOSONG / totalStokKosong) * 100)
    : 0;
  const titipanPct = totalStokKosong
    ? Math.round(((stocks.TITIPAN || 0) / totalStokKosong) * 100)
    : 0;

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
        <h1 style={{ margin: 0, color: COLORS.text }}>Manajemen Stok</h1>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px,1fr))",
          gap: 16,
          marginBottom: 16,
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
          title="Tabung Titipan"
          value={stocks.TITIPAN || 0}
          subtitle="Tabung milik pelanggan"
          color={COLORS.warning}
          icon="📦"
        />
        <StatCard
          title="Total Stok Kosong"
          value={totalStokKosong}
          subtitle="Kosong + Titipan"
          color={COLORS.info}
          icon="🧮"
        />
      </div>

      <Card title="Komposisi Stok Kosong" padding="16px">
        <div style={{ textAlign: "center", marginBottom: 16 }}>
          <div
            style={{ fontSize: 14, color: COLORS.secondary, marginBottom: 8 }}
          >
            Distribusi Stok Kosong
          </div>
          <div style={{ display: "flex", justifyContent: "center", gap: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div
                style={{
                  width: 12,
                  height: 12,
                  background: COLORS.danger,
                  borderRadius: 2,
                }}
              ></div>
              <span style={{ fontSize: 12 }}>Milik Sendiri ({kosongPct}%)</span>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div
                style={{
                  width: 12,
                  height: 12,
                  background: COLORS.warning,
                  borderRadius: 2,
                }}
              ></div>
              <span style={{ fontSize: 12 }}>Titipan ({titipanPct}%)</span>
            </div>
          </div>
        </div>
        <div
          style={{
            height: 12,
            background: COLORS.light,
            borderRadius: 999,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${kosongPct}%`,
              height: "100%",
              background: COLORS.danger,
              display: "inline-block",
            }}
          ></div>
          <div
            style={{
              width: `${titipanPct}%`,
              height: "100%",
              background: COLORS.warning,
              display: "inline-block",
            }}
          ></div>
        </div>
      </Card>

      <Card title="Tambah Stok">
        {error && (
          <div
            style={{
              color: COLORS.danger,
              padding: 12,
              background: `${COLORS.danger}15`,
              borderRadius: 8,
              marginBottom: 16,
              border: `1px solid ${COLORS.danger}30`,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            ⚠️ {error}
          </div>
        )}

        <div style={{ display: "grid", gap: 16 }}>
          <div>
            <label
              style={{
                display: "block",
                marginBottom: 8,
                fontWeight: 500,
                color: COLORS.text,
              }}
            >
              Jenis Stok
            </label>
            <select
              value={formData.jenis}
              onChange={(e) =>
                setFormData({ ...formData, jenis: e.target.value })
              }
              style={{
                padding: "10px 12px",
                border: `1px solid ${COLORS.secondary}20`,
                borderRadius: 8,
                width: "100%",
                backgroundColor: COLORS.surface,
                color: COLORS.text,
                cursor: loading ? "not-allowed" : "pointer",
                opacity: loading ? 0.6 : 1,
              }}
              disabled={loading}
            >
              <option value="ISI">Stok Isi</option>
              <option value="KOSONG">Tabung Milik Sendiri (Kosong)</option>
              <option value="TITIPAN">Tabung Titipan Pelanggan</option>
            </select>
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
              Jumlah
            </label>
            <Input
              type="number"
              value={formData.jumlah}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  jumlah:
                    e.target.value === ""
                      ? ""
                      : Math.max(0, parseInt(e.target.value, 10) || 0),
                })
              }
              min={1}
              disabled={loading}
            />
            {formData.jenis === "ISI" && (
              <div
                style={{ fontSize: 12, color: COLORS.secondary, marginTop: 4 }}
              >
                Saat tambah stok ISI: stok KOSONG (milik sendiri) akan berkurang
                sebanyak ini. Stok kosong saat ini: {stocks.KOSONG}
              </div>
            )}
            {formData.jenis === "TITIPAN" && (
              <div
                style={{ fontSize: 12, color: COLORS.warning, marginTop: 4 }}
              >
                Tabung titipan akan ditambahkan ke stok kosong total
              </div>
            )}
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
              Tanggal
            </label>
            <Input
              type="date"
              value={formData.tanggal}
              onChange={(e) =>
                setFormData({ ...formData, tanggal: e.target.value })
              }
              min={MIN_DATE}
              max={maxAllowedDate()}
              disabled={loading}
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
              Keterangan {formData.jenis === "ISI" && "(Otomatis)"}
            </label>
            <Input
              value={formData.keterangan}
              onChange={(e) =>
                setFormData({ ...formData, keterangan: e.target.value })
              }
              readOnly={formData.jenis === "ISI"}
              style={{
                backgroundColor:
                  formData.jenis === "ISI" ? COLORS.light : COLORS.surface,
                cursor: formData.jenis === "ISI" ? "not-allowed" : "text",
                opacity: formData.jenis === "ISI" ? 0.7 : 1,
              }}
              placeholder={
                formData.jenis === "TITIPAN"
                  ? "Nama pelanggan pemilik tabung"
                  : formData.jenis === "KOSONG"
                  ? "Keterangan (opsional)"
                  : ""
              }
              disabled={loading || formData.jenis === "ISI"}
            />
            {formData.jenis === "TITIPAN" && (
              <div
                style={{ fontSize: 12, color: COLORS.secondary, marginTop: 4 }}
              >
                Wajib diisi: Nama pelanggan pemilik tabung
              </div>
            )}
            {formData.jenis === "KOSONG" && (
              <div
                style={{ fontSize: 12, color: COLORS.secondary, marginTop: 4 }}
              >
                Opsional: Bisa dikosongkan atau diisi keterangan
              </div>
            )}
          </div>

          <div
            style={{
              display: "flex",
              gap: 12,
              justifyContent: "flex-end",
              marginTop: 24,
            }}
          >
            <Button onClick={onCancel} disabled={loading}>
              Batal
            </Button>
            <Button
              primary
              onClick={handleSubmit}
              disabled={
                loading ||
                Number(formData.jumlah) < 1 ||
                (formData.jenis === "TITIPAN" && !formData.keterangan.trim())
              }
            >
              {loading ? "Menyimpan..." : "Tambah Stok"}
            </Button>
          </div>
        </div>
      </Card>

      <Card title="Detail Stok" style={{ marginTop: 16 }}>
        <div style={{ display: "grid", gap: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: COLORS.text }}>Stok Isi (Siap Jual):</span>
            <strong style={{ color: COLORS.primary }}>{stocks.ISI} unit</strong>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: COLORS.text }}>
              Tabung Kosong (Milik Sendiri):
            </span>
            <strong style={{ color: COLORS.danger }}>
              {stocks.KOSONG} unit
            </strong>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: COLORS.text }}>
              Tabung Titipan (Milik Pelanggan):
            </span>
            <strong style={{ color: COLORS.warning }}>
              {stocks.TITIPAN || 0} unit
            </strong>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ color: COLORS.text }}>Total Stok Kosong:</span>
            <strong style={{ color: COLORS.info }}>
              {totalStokKosong} unit
            </strong>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default StokView;
