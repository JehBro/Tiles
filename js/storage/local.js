import { isColorKey } from "../palette.js";

// Keeps tile colors in this browser only. Other tabs of the same browser are
// kept in sync through the "storage" event.
export function createLocalStorage({ key }) {
  function read() {
    try {
      const raw = window.localStorage.getItem(key);
      const data = raw ? JSON.parse(raw) : {};
      const colors = new Map();
      for (const [tile, color] of Object.entries(data)) {
        if (isColorKey(color)) colors.set(Number(tile), color);
      }
      return colors;
    } catch {
      return new Map();
    }
  }

  function write(colors) {
    try {
      window.localStorage.setItem(key, JSON.stringify(Object.fromEntries(colors)));
    } catch {
      // Storage may be full or disabled; the color stays visible for this session.
    }
  }

  return {
    async load() {
      return read();
    },

    async save(tile, color) {
      const colors = read();
      colors.set(tile, color);
      write(colors);
    },

    subscribe(onChange) {
      const handler = (event) => {
        if (event.key === key) onChange(read());
      };
      window.addEventListener("storage", handler);
      return () => window.removeEventListener("storage", handler);
    },
  };
}
