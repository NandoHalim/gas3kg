import React from "react";
import Card from "./ui/Card";
import StorageService from "../services/StorageService";
import DataService from "../services/DataService";
import {
  normSpaces,
  isValidCustomerName,
  hasForbiddenInNote,
  inAllowedYear,
} from "../utils/validators";
import { COLORS } from "../utils/constants"; // Tambahkan import ini

const DevTests = () => {
  // ... kode lainnya tetap sama
  const tests = [
    {
      name: "normSpaces merapikan spasi",
      run: () => normSpaces("  Ibu   Siti   ") === "Ibu Siti",
      expect: true,
    },
    {
      name: "isValidCustomerName tolak angka",
      run: () => isValidCustomerName("Budi1") === false,
      expect: true,
    },
    {
      name: "isValidCustomerName valid",
      run: () => isValidCustomerName("Ibu Siti") === true,
      expect: true,
    },
    {
      name: "hasForbiddenInNote tolak angka/simbol",
      run: () => hasForbiddenInNote("retur 2#") === true,
      expect: true,
    },
    {
      name: "inAllowedYear 2024 -> false",
      run: () => inAllowedYear("2024-12-31") === false,
      expect: true,
    },
    {
      name: "inAllowedYear 2025 -> true",
      run: () => inAllowedYear("2025-01-01") === true,
      expect: true,
    },
    {
      name: "createSale update stok",
      run: () => {
        StorageService.set("stocks", { ISI: 5, KOSONG: 0 });
        const r = DataService.createSale({
          date: "2025-08-24",
          customer: "Ibu Siti",
          qty: 2,
          price: 20000,
          method: "TUNAI",
        });
        const s = DataService.loadStocks();
        return s.ISI === 3 && s.KOSONG === 2 && r.sale.total === 40000;
      },
      expect: true,
    },
  ];

  const extraTests = [
    {
      name: "addStock ISI kurangi KOSONG",
      run: () => {
        StorageService.set("stocks", { ISI: 0, KOSONG: 5 });
        const s = DataService.addStock({
          kind: "ISI",
          qty: 3,
          date: "2025-08-24",
          note: "",
        });
        return s.ISI === 3 && s.KOSONG === 2;
      },
      expect: true,
    },
    {
      name: "addStock ISI gagal jika KOSONG kurang",
      run: () => {
        StorageService.set("stocks", { ISI: 0, KOSONG: 1 });
        try {
          DataService.addStock({
            kind: "ISI",
            qty: 2,
            date: "2025-08-24",
            note: "",
          });
          return false;
        } catch {
          return true;
        }
      },
      expect: true,
    },
  ];

  const allTests = [...tests, ...extraTests];

  return (
    <Card
      title={
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <h3 style={{ margin: 0, color: COLORS.text }}>Dev Tests</h3>
          <span
            style={{
              padding: "2px 8px",
              border: `1px solid ${COLORS.secondary}20`,
              borderRadius: 999,
              fontSize: 12,
              color: COLORS.secondary,
            }}
          >
            Smoke
          </span>
        </div>
      }
    >
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={{ textAlign: "left", padding: 8, color: COLORS.text }}>
              #
            </th>
            <th style={{ textAlign: "left", padding: 8, color: COLORS.text }}>
              Test
            </th>
            <th style={{ textAlign: "left", padding: 8, color: COLORS.text }}>
              Hasil
            </th>
          </tr>
        </thead>
        <tbody>
          {allTests.map((t, i) => {
            let pass = false;
            try {
              pass = t.run() === t.expect;
            } catch {
              pass = false;
            }
            return (
              <tr
                key={i}
                style={{ borderTop: `1px solid ${COLORS.secondary}10` }}
              >
                <td style={{ padding: 8, color: COLORS.text }}>{i + 1}</td>
                <td style={{ padding: 8, color: COLORS.text }}>{t.name}</td>
                <td style={{ padding: 8 }}>
                  <span
                    style={{
                      padding: "2px 8px",
                      border: `1px solid ${COLORS.secondary}20`,
                      borderRadius: 999,
                      fontSize: 12,
                      color: pass ? COLORS.success : COLORS.danger,
                      background: pass
                        ? `${COLORS.success}15`
                        : `${COLORS.danger}15`,
                    }}
                  >
                    {pass ? "PASS" : "FAIL"}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </Card>
  );
};

export default DevTests;
