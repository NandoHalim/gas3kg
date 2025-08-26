// ==================== STORAGE SERVICE ====================
const StorageService = {
  memoryStorage: {},
  canUseLocalStorage() {
    try {
      const test = "__test__";
      localStorage.setItem(test, "1");
      localStorage.removeItem(test);
      return true;
    } catch {
      return false;
    }
  },
  get(key) {
    if (this.canUseLocalStorage()) {
      try {
        const v = localStorage.getItem(key);
        return v ? JSON.parse(v) : null;
      } catch (e) {
        console.error("Storage get error", e);
        return null;
      }
    }
    return this.memoryStorage[key] ?? null;
  },
  set(key, value) {
    if (this.canUseLocalStorage()) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch (e) {
        console.error("Storage set error", e);
      }
    } else {
      this.memoryStorage[key] = value;
    }
  },
  remove(key) {
    if (this.canUseLocalStorage()) {
      try {
        localStorage.removeItem(key);
      } catch (e) {
        console.error("Storage remove error", e);
      }
    } else {
      delete this.memoryStorage[key];
    }
  },
  clearAll() {
    try {
      this.remove("stocks");
      this.remove("sales");
      // pastikan memoryStorage juga bersih
      this.memoryStorage = {};
    } catch (e) {
      console.error("Storage clearAll error", e);
    }
  },
};

export default StorageService;
