export const CONFIG = {
  grid: {
    cols: 140,
    rows: 80,
    viewportFill: 0.9,
  },

  timing: {
    thinkMinMs: 600,
    thinkMaxMs: 1400,
    flashCount: 12,
    flashIntervalMs: 125,
    winLineMs: 700,
    fadeMs: 400,
  },

  ai: {
    // Probability that the site plays a random move instead of an optimal one.
    // Calibrated with tools/calibrate.mjs to give a typical visitor about 2/3 wins
    // (draws count as losses).
    errorRate: 0.75,
  },

  storage: {
    // "local": colors are kept in each visitor's browser (localStorage).
    // "supabase": colors are shared between visitors through a Supabase table.
    backend: "local",

    local: {
      key: "tiles.v1.colors",
    },

    supabase: {
      url: "",
      anonKey: "",
      table: "tiles",
      pollMs: 15000,
    },
  },
};
