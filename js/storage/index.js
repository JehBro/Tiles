import { createLocalStorage } from "./local.js";
import { createSupabaseStorage } from "./supabase.js";

// Every backend exposes the same interface:
//   load(): Promise<Map<tileIndex, colorKey>>   colors that differ from the initial image
//   save(tileIndex, colorKey): Promise<void>
//   subscribe(onChange): () => void              onChange receives the full Map
export function createStorage(settings) {
  switch (settings.backend) {
    case "supabase":
      return createSupabaseStorage(settings.supabase);
    case "local":
    default:
      return createLocalStorage(settings.local);
  }
}
