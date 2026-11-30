export const TILE_COLORS = [
  { key: "blue", name: "Blue", hex: "#174EA6" },
  { key: "red", name: "Red", hex: "#A50E0E" },
  { key: "orange", name: "Orange", hex: "#E37400" },
  { key: "green", name: "Green", hex: "#0D652D" },
  { key: "mediumBlue", name: "Medium blue", hex: "#4285F4" },
  { key: "mediumRed", name: "Medium red", hex: "#EA4335" },
  { key: "yellow", name: "Yellow", hex: "#FBBC04" },
  { key: "mediumGreen", name: "Medium green", hex: "#34A853" },
  { key: "black", name: "Black", hex: "#202124" },
  { key: "grey", name: "Grey", hex: "#9AA0A6" },
  { key: "lightGrey", name: "Light grey", hex: "#F1F3F4" },
];

const BY_KEY = new Map(TILE_COLORS.map((c) => [c.key, c]));

export function isColorKey(key) {
  return BY_KEY.has(key);
}

export function hexOf(key) {
  return BY_KEY.get(key)?.hex ?? null;
}
