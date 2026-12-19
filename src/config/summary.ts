import type { Locale } from "@/i18n/locales";
import { optionLabel } from "@/pdf/labels";
import { activeElectronics } from "./rules";
import type { Selection } from "./types";

/** 当前配置摘要的分隔符（画布上方一行）。 */
export const SUMMARY_SEPARATOR = " · ";

/**
 * 当前配置一行摘要：
 * 桌架 · 桌板形状 · 桌板尺寸 · 桌板花色 · 桌脚颜色 · 控制器 · 手控板 · 已选配件
 * （手摇桌架省略电子件）。
 */
export function describeSelection(selection: Selection, locale: Locale): string {
  const electronics = activeElectronics(selection);
  const parts = [
    optionLabel("frame", selection.frame)[locale],
    optionLabel("topShape", selection.topShape)[locale],
    optionLabel("topSize", selection.topSize)[locale],
    optionLabel("topFinish", selection.topFinish)[locale],
    optionLabel("color", selection.color)[locale],
  ];
  if (electronics.controller !== null) {
    parts.push(optionLabel("controller", electronics.controller)[locale]);
  }
  if (electronics.handset !== null) {
    parts.push(optionLabel("handset", electronics.handset)[locale]);
  }
  parts.push(
    ...selection.accessories.map((id) => optionLabel("accessories", id)[locale]),
  );
  return parts.join(SUMMARY_SEPARATOR);
}

/** 桌脚颜色 → 语义色块类（globals.css 里的 --swatch-* token，禁止裸色）。 */
const COLOR_SWATCH_CLASS: Record<string, string> = {
  white: "bg-swatch-white",
  black: "bg-swatch-black",
  gray: "bg-swatch-gray",
  oem: "bg-swatch-oem",
};

export function colorSwatchClass(colorId: string): string {
  const value = COLOR_SWATCH_CLASS[colorId];
  if (!value) throw new Error(`缺少颜色色块：${colorId}`);
  return value;
}

/** 桌板花色 → 语义色块类（globals.css 里的 --swatch-top-* token，禁止裸色）。 */
const TOP_FINISH_SWATCH_CLASS: Record<string, string> = {
  "classic-walnut": "bg-swatch-top-classic-walnut",
  "european-walnut": "bg-swatch-top-european-walnut",
  "nordic-white-oak": "bg-swatch-top-nordic-white-oak",
  "snow-white-teak": "bg-swatch-top-snow-white-teak",
  "michigan-maple": "bg-swatch-top-michigan-maple",
  "tobacco-oak": "bg-swatch-top-tobacco-oak",
  black: "bg-swatch-top-black",
  white: "bg-swatch-top-white",
  "carbon-fiber": "bg-swatch-top-carbon-fiber",
  "natural-beech": "bg-swatch-top-natural-beech",
  "walnut-beech": "bg-swatch-top-walnut-beech",
};

export function topFinishSwatchClass(finishId: string): string {
  const value = TOP_FINISH_SWATCH_CLASS[finishId];
  if (!value) throw new Error(`缺少桌板花色色块：${finishId}`);
  return value;
}
