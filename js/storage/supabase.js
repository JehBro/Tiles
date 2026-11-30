import { isColorKey } from "../palette.js";

// Shares tile colors between visitors through a Supabase table, using its REST
// API directly (no SDK, so the site stays a plain static bundle).
// Table schema and access policies: supabase/schema.sql.
export function createSupabaseStorage({ url, anonKey, table, pollMs }) {
  if (!url || !anonKey) {
    throw new Error("Supabase storage needs CONFIG.storage.supabase.url and anonKey.");
  }

  const endpoint = `${url.replace(/\/$/, "")}/rest/v1/${table}`;
  const headers = {
    apikey: anonKey,
    Authorization: `Bearer ${anonKey}`,
    "Content-Type": "application/json",
  };

  async function fetchAll() {
    const colors = new Map();
    const pageSize = 1000;
    for (let offset = 0; ; offset += pageSize) {
      const response = await fetch(`${endpoint}?select=tile,color&order=tile`, {
        headers: { ...headers, Range: `${offset}-${offset + pageSize - 1}` },
      });
      if (!response.ok) throw new Error(`Supabase load failed: ${response.status}`);
      const rows = await response.json();
      for (const row of rows) {
        if (isColorKey(row.color)) colors.set(row.tile, row.color);
      }
      if (rows.length < pageSize) break;
    }
    return colors;
  }

  return {
    async load() {
      return fetchAll();
    },

    async save(tile, color) {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { ...headers, Prefer: "resolution=merge-duplicates,return=minimal" },
        body: JSON.stringify({ tile, color }),
      });
      if (!response.ok) throw new Error(`Supabase save failed: ${response.status}`);
    },

    subscribe(onChange) {
      const timer = window.setInterval(async () => {
        try {
          onChange(await fetchAll());
        } catch {
          // Try again on the next tick.
        }
      }, pollMs);
      return () => window.clearInterval(timer);
    },
  };
}
