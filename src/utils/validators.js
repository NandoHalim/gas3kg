import { MIN_YEAR, MAX_YEAR } from "./constants";

export const inAllowedYear = (dateStr) => {
  const y = Number(String(dateStr).slice(0, 4));
  return y >= MIN_YEAR && y <= MAX_YEAR;
};

export const hasForbiddenInNote = (note) => {
  const forbidden = "/#@{}<>$%^&*_=+~`|[]\\";
  return [...String(note || "")].some(
    (ch) => (ch >= "0" && ch <= "9") || forbidden.includes(ch)
  );
};

export const normSpaces = (s) =>
  String(s || "")
    .replace(/\s+/g, " ")
    .trim();

export const isValidCustomerName = (name) => {
  const s = normSpaces(name);
  if (!s) return false;
  return !/[0-9<>\/{}\[\]\|`~^@#$%&*_\+=:;!?]/.test(s);
};

// Fungsi untuk compare nama case insensitive
export const isSameCustomer = (name1, name2) => {
  return normSpaces(name1).toLowerCase() === normSpaces(name2).toLowerCase();
};
