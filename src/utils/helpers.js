// ==================== UTILITY FUNCTIONS ====================
import { HARD_MAX_DATE } from "./constants"; // Tambahkan import ini

export const todayStr = () => {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
};

export const maxAllowedDate = () => {
  const t = todayStr();
  return t > HARD_MAX_DATE ? HARD_MAX_DATE : t;
};

export const fmtIDR = (n) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(n || 0));

// Util: cek apakah dataset kosong (stok 0/0 dan tidak ada transaksi)
// Util: cek apakah dataset kosong (stok 0/0 dan tidak ada transaksi)
export const isDatasetEmpty = (stocks, sales) => {
  const s = stocks || { ISI: 0, KOSONG: 0, TITIPAN: 0 };
  const arr = Array.isArray(sales) ? sales : [];
  return (
    (Number(s.ISI) || 0) === 0 &&
    (Number(s.KOSONG) || 0) === 0 &&
    (Number(s.TITIPAN) || 0) === 0 &&
    arr.length === 0
  );
};
