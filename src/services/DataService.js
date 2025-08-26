import StorageService from "./StorageService";
import {
  inAllowedYear,
  isValidCustomerName,
  normSpaces,
  hasForbiddenInNote,
} from "../utils/validators";
import { MIN_YEAR, MAX_YEAR } from "../utils/constants";

// ==================== DATA SERVICE (domain logic) ====================
const DataService = {
  sortSales(arr) {
    return [...(arr || [])].sort(
      (a, b) =>
        String(b.date).localeCompare(String(a.date)) ||
        Number(b.id || 0) - Number(a.id || 0)
    );
  },

  loadStocks() {
    return StorageService.get("stocks") || { ISI: 0, KOSONG: 0, TITIPAN: 0 };
  },

  loadSales() {
    return this.sortSales(StorageService.get("sales") || []);
  },

  loadLogs() {
    return StorageService.get("stock_logs") || [];
  },

  saveStocks(s) {
    if (s.ISI < 0 || s.KOSONG < 0 || s.TITIPAN < 0) {
      throw new Error("Stok tidak boleh minus");
    }
    StorageService.set("stocks", s);
  },

  saveSales(s) {
    StorageService.set("sales", this.sortSales(s));
  },

  saveLogs(logs) {
    // Simpan maksimal 1000 log terakhir
    const recentLogs = logs.slice(0, 1000);
    StorageService.set("stock_logs", recentLogs);
  },

  addLog({ type, description, changes, previousStocks, newStocks }) {
    const logs = this.loadLogs();
    const log = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      type,
      description,
      changes,
      previousStocks: { ...previousStocks },
      newStocks: { ...newStocks },
    };

    this.saveLogs([log, ...logs]);
    return log;
  },

  createSale({ date, customer, qty, price, method }) {
    if (!inAllowedYear(date))
      throw new Error(`Tanggal harus antara ${MIN_YEAR} dan ${MAX_YEAR}`);
    if (!isValidCustomerName(customer))
      throw new Error("Nama hanya huruf & spasi (tanpa angka/simbol)");
    if (!(qty > 0) || !(price > 0)) throw new Error("Jumlah/Harga tidak valid");

    const stocks = this.loadStocks();
    const totalStokKosong = (stocks.KOSONG || 0) + (stocks.TITIPAN || 0);

    if (stocks.ISI < qty && totalStokKosong < qty) {
      throw new Error("Stok tidak mencukupi untuk penjualan");
    }

    const sale = {
      id: Date.now(),
      date,
      customer: normSpaces(customer),
      qty,
      price,
      total: qty * price,
      method,
      menggunakan_titipan: false,
      jumlah_titipan_terpakai: 0,
      log_id: Date.now(), // ID untuk tracking log
    };

    const namaPelanggan = normSpaces(customer).toLowerCase();
    let newStocks = { ...stocks };
    let logDescription = `Penjualan ${qty} tabung kepada ${normSpaces(
      customer
    )}`;
    const changes = [];

    // LOGIKA: Cari transaksi titipan untuk pelanggan ini
    const salesData = this.loadSales();
    const titipanPelanggan = salesData.filter(
      (s) =>
        s.method === "TITIPAN" &&
        normSpaces(s.customer).toLowerCase() === namaPelanggan
    );

    const totalTitipan = titipanPelanggan.reduce((sum, t) => sum + t.qty, 0);
    const totalTitipanTerpakai = salesData
      .filter(
        (s) =>
          s.menggunakan_titipan &&
          s.pelanggan_titipan &&
          normSpaces(s.pelanggan_titipan).toLowerCase() === namaPelanggan
      )
      .reduce((sum, t) => sum + (t.jumlah_titipan_terpakai || 0), 0);

    const sisaTitipan = Math.max(0, totalTitipan - totalTitipanTerpakai);

    let menggunakanTitipan = false;
    let jumlahTitipanTerpakai = 0;

    // 1. PRIORITAS: Gunakan tabung titipan pelanggan terlebih dahulu
    if (sisaTitipan > 0) {
      jumlahTitipanTerpakai = Math.min(qty, sisaTitipan);

      if (jumlahTitipanTerpakai > 0) {
        menggunakanTitipan = true;

        if ((newStocks.TITIPAN || 0) < jumlahTitipanTerpakai) {
          throw new Error("Stok tabung titipan tidak mencukupi");
        }

        newStocks.TITIPAN -= jumlahTitipanTerpakai;
        changes.push(
          `-${jumlahTitipanTerpakai} titipan (milik ${normSpaces(customer)})`
        );

        sale.menggunakan_titipan = true;
        sale.jumlah_titipan_terpakai = jumlahTitipanTerpakai;
        sale.pelanggan_titipan = normSpaces(customer);

        logDescription += `, ${jumlahTitipanTerpakai} dari tabung titipan`;
      }
    }

    // 2. Sisa yang bukan titipan
    const sisaQty = qty - jumlahTitipanTerpakai;
    if (sisaQty > 0) {
      // 2a. Gunakan stok isi yang tersedia
      const isiTerpakai = Math.min(newStocks.ISI, sisaQty);
      if (isiTerpakai > 0) {
        newStocks.ISI -= isiTerpakai;
        changes.push(`-${isiTerpakai} isi`);
        logDescription += `, ${isiTerpakai} dari stok isi`;
      }

      // 2b. Sisa setelah stok isi, gunakan tabung kosong milik sendiri
      const sisaSetelahIsi = sisaQty - isiTerpakai;
      if (sisaSetelahIsi > 0) {
        if (newStocks.KOSONG < sisaSetelahIsi) {
          throw new Error("Stok tabung kosong tidak mencukupi");
        }

        newStocks.KOSONG -= sisaSetelahIsi;
        changes.push(`-${sisaSetelahIsi} kosong`);
        logDescription += `, ${sisaSetelahIsi} dari tabung kosong`;
      }
    }

    // VALIDASI FINAL
    if (newStocks.ISI < 0 || newStocks.KOSONG < 0 || newStocks.TITIPAN < 0) {
      throw new Error("Stok tidak boleh minus");
    }

    const newSales = [sale, ...salesData];
    this.saveStocks(newStocks);
    this.saveSales(newSales);

    // Simpan log pergerakan stok
    this.addLog({
      type: "PENJUALAN",
      description: logDescription,
      changes,
      previousStocks: stocks,
      newStocks,
    });

    return { sale, stocks: newStocks, sales: newSales };
  },

  addStock({ kind, qty, date, note }) {
    if (!inAllowedYear(date))
      throw new Error(`Tanggal harus antara ${MIN_YEAR} dan ${MAX_YEAR}`);
    if (!(qty > 0)) throw new Error("Jumlah tidak boleh 0");

    const stocks = this.loadStocks();
    const K = String(kind).toUpperCase();
    let newStocks = { ...stocks };
    let logDescription = "";
    const changes = [];

    if (K === "ISI") {
      if ((stocks.KOSONG || 0) < qty)
        throw new Error(
          "Stok tabung kosong milik sendiri tidak cukup untuk pengisian"
        );

      newStocks.ISI += qty;
      newStocks.KOSONG -= qty;
      logDescription = `Pengisian ${qty} tabung dari stok kosong`;
      changes.push(`+${qty} isi`, `-${qty} kosong`);
    } else if (K === "KOSONG") {
      newStocks.KOSONG += qty;
      logDescription = `Penambahan ${qty} tabung kosong milik sendiri`;
      changes.push(`+${qty} kosong`);
      if (note) logDescription += ` - ${note}`;
    } else if (K === "TITIPAN") {
      if (hasForbiddenInNote(note))
        throw new Error("Keterangan tidak boleh berisi angka/kode");

      newStocks.TITIPAN = (newStocks.TITIPAN || 0) + qty;
      logDescription = `Penambahan ${qty} tabung titipan dari ${
        note || "pelanggan"
      }`;
      changes.push(`+${qty} titipan`);
    } else throw new Error("Jenis tidak valid");

    if (newStocks.ISI < 0 || newStocks.KOSONG < 0 || newStocks.TITIPAN < 0) {
      throw new Error("Stok tidak boleh minus");
    }

    this.saveStocks(newStocks);

    // Simpan log pergerakan stok
    this.addLog({
      type: "TAMBAH_STOK",
      description: logDescription,
      changes,
      previousStocks: stocks,
      newStocks,
    });

    return newStocks;
  },

  addTitipan({ customer, qty, date, note }) {
    if (!inAllowedYear(date))
      throw new Error(`Tanggal harus antara ${MIN_YEAR} dan ${MAX_YEAR}`);
    if (!isValidCustomerName(customer))
      throw new Error("Nama hanya huruf & spasi (tanpa angka/simbol)");
    if (!(qty > 0)) throw new Error("Jumlah tidak boleh 0");
    if (hasForbiddenInNote(note))
      throw new Error("Keterangan tidak boleh berisi angka/kode");

    const stocks = this.loadStocks();
    const newStocks = {
      ...stocks,
      TITIPAN: (stocks.TITIPAN || 0) + qty,
    };

    const titipanSale = {
      id: Date.now(),
      date,
      customer: normSpaces(customer),
      qty,
      price: 0,
      total: 0,
      method: "TITIPAN",
      note: note || `Tabung titipan - ${normSpaces(customer)}`,
      log_id: Date.now(),
    };

    const salesData = this.loadSales();
    const newSales = [titipanSale, ...salesData];

    this.saveStocks(newStocks);
    this.saveSales(newSales);

    // Simpan log pergerakan stok
    this.addLog({
      type: "TITIPAN",
      description: `Penerimaan ${qty} tabung titipan dari ${normSpaces(
        customer
      )}`,
      changes: [`+${qty} titipan`],
      previousStocks: stocks,
      newStocks,
    });

    return { sale: titipanSale, stocks: newStocks, sales: newSales };
  },

  useTitipanForIsi({ customer, qty, date, note }) {
    if (!inAllowedYear(date))
      throw new Error(`Tanggal harus antara ${MIN_YEAR} dan ${MAX_YEAR}`);
    if (!isValidCustomerName(customer))
      throw new Error("Nama hanya huruf & spasi (tanpa angka/simbol)");
    if (!(qty > 0)) throw new Error("Jumlah tidak boleh 0");

    const stocks = this.loadStocks();
    const namaPelanggan = normSpaces(customer).toLowerCase();

    // Cek sisa titipan pelanggan
    const salesData = this.loadSales();
    const titipanPelanggan = salesData.filter(
      (s) =>
        s.method === "TITIPAN" &&
        normSpaces(s.customer).toLowerCase() === namaPelanggan
    );

    const totalTitipan = titipanPelanggan.reduce((sum, t) => sum + t.qty, 0);
    const totalTitipanTerpakai = salesData
      .filter(
        (s) =>
          s.menggunakan_titipan &&
          s.pelanggan_titipan &&
          normSpaces(s.pelanggan_titipan).toLowerCase() === namaPelanggan
      )
      .reduce((sum, t) => sum + (t.jumlah_titipan_terpakai || 0), 0);

    const sisaTitipan = Math.max(0, totalTitipan - totalTitipanTerpakai);

    if (sisaTitipan < qty) {
      throw new Error(
        `Sisa tabung titipan ${normSpaces(customer)} hanya ${sisaTitipan} unit`
      );
    }

    if ((stocks.TITIPAN || 0) < qty) {
      throw new Error("Stok tabung titipan tidak mencukupi");
    }

    const newStocks = {
      ...stocks,
      TITIPAN: (stocks.TITIPAN || 0) - qty,
      ISI: stocks.ISI + qty,
    };

    // Simpan log pergerakan stok
    this.addLog({
      type: "PENGISIAN_TITIPAN",
      description: `Pengisian ${qty} tabung dari titipan ${normSpaces(
        customer
      )} menjadi stok isi`,
      changes: [`-${qty} titipan`, `+${qty} isi`],
      previousStocks: stocks,
      newStocks,
    });

    this.saveStocks(newStocks);
    return newStocks;
  },

  getStockLogs({ startDate, endDate, type } = {}) {
    let logs = this.loadLogs();

    if (startDate) {
      logs = logs.filter((log) => log.timestamp >= startDate);
    }

    if (endDate) {
      logs = logs.filter((log) => log.timestamp <= endDate);
    }

    if (type) {
      logs = logs.filter((log) => log.type === type);
    }

    return logs;
  },

  resetAll() {
    try {
      StorageService.clearAll();
      StorageService.set("stocks", { ISI: 0, KOSONG: 0, TITIPAN: 0 });
      StorageService.set("sales", []);
      StorageService.set("stock_logs", []);
    } catch (e) {
      console.error("resetAll error", e);
      throw new Error("Gagal mereset data");
    }
  },
};

export default DataService;
