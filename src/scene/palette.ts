/**
 * 3D 材质配色表（数据驱动，非 CSS token）。
 * 桌脚颜色随「桌脚颜色」选项切换；桌板花色随「桌板花色」选项切换；
 * 电机/控制器/配件用固定占位配色。桌板花色色值为占位渲染口径（REQ-2026-008）。
 */

/** 桌脚颜色选项 → 立柱/脚座/横梁颜色（OEM 为占位色，官网未给具体色值）。 */
export const COLOR_COLORS: Record<string, string> = {
  white: "#eef0f2",
  black: "#23262b",
  gray: "#b6bbc2",
  oem: "#4f6b7a",
};

/** 桌板花色选项 → 桌面颜色（参考站花色名，色值为占位渲染配色）。 */
export const TOP_FINISH_COLORS: Record<string, string> = {
  "classic-walnut": "#6b4a35",
  "european-walnut": "#7a5741",
  "nordic-white-oak": "#cbb794",
  "snow-white-teak": "#e7dfcc",
  "michigan-maple": "#d9b982",
  "tobacco-oak": "#9c7a52",
  black: "#1f2226",
  white: "#f0f0ee",
  "carbon-fiber": "#2b2e33",
  "natural-beech": "#d8b98b",
  "walnut-beech": "#8a6243",
};

export const FRAME_COLORS = {
  motor: "#2f3338",
  controller: "#24282d",
  handset: "#24282d",
  pad: "#17191c",
  crank: "#8d949e",
  cableTray: "#555b63",
  cpuHolder: "#3b3f45",
  cableSnake: "#2b2e33",
} as const;
