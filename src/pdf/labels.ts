import { OPTION_CATALOG, OPTION_CATEGORIES } from "@/config/catalog";
import type { OptionCategory } from "@/config/types";

export type Bilingual = { zh: string; en: string };

export function bilingualText(label: Bilingual, separator = " / "): string {
  return `${label.zh}${separator}${label.en}`;
}

/** 中性占位品牌名（待客户确认后替换）。 */
export const PDF_BRAND = "XR·DESK";

export const PDF_LABELS = {
  specTitle: {
    zh: "升降桌产品规格书",
    en: "Height-Adjustable Desk Product Specification",
  },
  specIntro: {
    zh: "本规格书仅输出本次选配的桌架参数、桌板形状、桌板尺寸、桌板花色、桌脚颜色、控制器与手控板（含官网详细参数）及已选配件，供选型参考；不含价格信息，商务条款请提交询价确认。",
    en: "This spec sheet only includes the current selection: frame specifications, desktop shape, desktop size, desktop finish, leg color, control box and handset (with official product details) and selected accessories, for selection reference. Prices are not included; please submit an RFQ for commercial terms.",
  },
  generatedAt: { zh: "生成日期", en: "Generated" },
  selectionTitle: { zh: "本次选配", en: "Current Selection" },
  selectedBadge: { zh: "已选", en: "Selected" },
  manualElectronics: {
    zh: "手摇款，无需此电子件",
    en: "Manual crank — not applicable",
  },
  noneSelected: { zh: "未选配件", en: "None selected" },
  frameTitle: { zh: "桌架参数", en: "Frame Specifications" },
  topShapeTitle: { zh: "桌板形状", en: "Desktop Shapes" },
  topSizeTitle: { zh: "桌板尺寸", en: "Desktop Sizes" },
  topFinishTitle: { zh: "桌板花色", en: "Desktop Finishes" },
  colorTitle: { zh: "桌脚颜色", en: "Leg Colors" },
  controllerTitle: { zh: "控制器", en: "Control Boxes" },
  handsetTitle: { zh: "手控板", en: "Handsets" },
  accessoryTitle: { zh: "配件", en: "Accessories" },
  specsTitle: { zh: "技术参数", en: "Technical Parameters" },
  descriptionTitle: { zh: "产品描述", en: "Description" },
  noDetail: {
    zh: "官网详情页暂无该型号更多参数",
    en: "No further parameters for this model on the official product page",
  },
  electronicSource: {
    zh: "控制器 / 手控板详细参数来源：Kingaut 官网（中文原文）",
    en: "Control box / handset details source: KINGAUT official website (Chinese original)",
  },
  model: { zh: "型号", en: "Model" },
  heightRange: { zh: "可调高度", en: "Adjustable height" },
  stroke: { zh: "行程", en: "Stroke" },
  speed: { zh: "最大速度", en: "Max speed" },
  frameRange: { zh: "框架可调范围", en: "Frame range" },
  maxLoad: { zh: "最大负荷", en: "Max load" },
  noise: { zh: "噪音", en: "Noise" },
  power: { zh: "输入功率", en: "Input power" },
  topRange: { zh: "推荐桌面尺寸", en: "Recommended desktop" },
  disclaimer: {
    zh: "本文件参数摘录自产品公开资料，仅供选型参考；具体配置与商务条款请提交询价确认。",
    en: "Parameters in this document are excerpted from public product information for selection reference only; please submit an RFQ to confirm the exact configuration and commercial terms.",
  },
} as const satisfies Record<string, Bilingual>;

export const CATEGORY_LABELS: Record<OptionCategory, Bilingual> = {
  frame: { zh: "桌架", en: "Frame" },
  topShape: { zh: "桌板形状", en: "Desktop Shape" },
  topSize: { zh: "桌板尺寸", en: "Desktop Size" },
  topFinish: { zh: "桌板花色", en: "Desktop Finish" },
  color: { zh: "桌脚颜色", en: "Leg Color" },
  controller: { zh: "控制器", en: "Control Box" },
  handset: { zh: "手控板", en: "Handset" },
  accessories: { zh: "配件", en: "Accessory" },
};

const EN_OPTION_LABELS: Record<OptionCategory, Record<string, string>> = {
  frame: {
    "xdz-05-2": "Single-leg 2-stage rectangular frame",
    "xdz-05-3": "Single-leg 3-stage rectangular frame",
    "xd04-3-2t": "Dual-motor 3-stage 2-leg rectangular frame",
    "xd04s-3-2t": "Dual-motor 3-stage inverted 2-leg rectangular frame",
    "xd04-2-2t": "Dual-motor 2-stage 2-leg rectangular frame",
    "xd04s-2-2t": "Dual-motor 2-stage inverted 2-leg rectangular frame",
    "xd05-2-2t": "Dual-motor 2-stage 2-leg square frame",
    "xd05-3-2t": "Dual-motor 3-stage 2-leg square frame",
    "xd06-3-2t": "Dual-motor 3-stage 2-leg round frame",
    xd01: "Single-motor 2-stage 2-leg rectangular frame",
    xdsy02: "Manual crank 2-stage 2-leg rectangular frame",
    "xd04-3-3t90": "3-leg 3-stage 90° rectangular frame",
    "xd05-3-3t90": "3-leg 3-stage 90° square frame",
    "xd05-2-3t90": "3-leg 2-stage 90° square frame",
    "xd06-3-3t90": "3-leg 3-stage 90° round frame",
    "xd04-3-3t120": "3-leg 3-stage 120° rectangular frame",
    "xd05-3-3t120": "3-leg 3-stage 120° square frame",
    "xd05-2-3t120": "3-leg 2-stage 120° square frame",
    "xd06-2-3t120": "3-leg 2-stage 120° round frame",
    "xd04-3-2tt": "4-leg 3-stage I-beam rectangular frame",
  },
  topShape: {
    "slant-front": "Beveled front",
    "curved-front": "Curved beveled front",
    flat: "Flat rectangular",
    "rounded-corner": "Rounded corners",
    "concave-front": "Front recess",
    "concave-double": "Front and back recess",
    "slant-concave": "Beveled front + back recess",
  },
  topSize: {
    "180x80": "180 × 80 cm",
    "150x80": "150 × 80 cm",
    "150x70": "150 × 70 cm",
    "150x60": "150 × 60 cm",
    "120x80": "120 × 80 cm",
    "120x70": "120 × 70 cm",
    "120x60": "120 × 60 cm",
  },
  topFinish: {
    "classic-walnut": "Classic Walnut",
    "european-walnut": "European Walnut",
    "nordic-white-oak": "Nordic White Oak",
    "snow-white-teak": "Snow White Teak",
    "michigan-maple": "Michigan Maple",
    "tobacco-oak": "Tobacco Oak",
    black: "Black",
    white: "White",
    "carbon-fiber": "Carbon Fiber",
    "natural-beech": "Natural Beech",
    "walnut-beech": "Walnut Beech",
  },
  color: {
    white: "White",
    black: "Black",
    gray: "Gray",
    oem: "OEM custom color",
  },
  controller: {
    xc01: "XC01",
    xc02: "XC02",
    xc03: "XC03",
    xc04: "XC04",
    "xk01-xk01a": "XK01/XK01A",
    xk02: "XK02",
    xk03: "XK03",
    "xk04-xk04a": "XK04/XK04A",
    "xk05-xk06": "XK05/XK06",
  },
  handset: {
    xs08c: "XS08C",
    xs08a: "XS08A",
    "wn18h32-w2": "WN18H32-W2",
    "wn18h45-w2": "WN18H45-W2",
    xs01: "XS01",
    xs02: "XS02",
    xs02a: "XS02A",
    "xs02a-2": "XS02A-2",
    xs02u: "XS02U",
    "xs02-base": "XS02 base",
    xs03: "XS03",
    xs04a: "XS04A",
    xs04b: "XS04B",
    xs04c: "XS04C",
    xs04d: "XS04D",
    xs04u: "XS04U",
    xs05a: "XS05A",
    xs05b: "XS05B",
    xs06a: "XS06A",
    xs06b: "XS06B",
    xs06c: "XS06C",
    xs06d: "XS06D",
    xs07a: "XS07A",
    xs07b: "XS07B",
    xs07c: "XS07C",
    xs07d: "XS07D",
    xs08: "XS08",
    xs09a: "XS09A",
    xs09b: "XS09B",
    "xsj01-xsj02": "XSJ01/XSJ02",
  },
  accessories: {
    "cable-tray": "Cable tray",
    "cpu-holder": "CPU holder",
    "cable-snake": "Cable snake",
  },
};

function buildOptionLabels(): Record<OptionCategory, Record<string, Bilingual>> {
  const result: Record<OptionCategory, Record<string, Bilingual>> = {
    frame: {},
    topShape: {},
    topSize: {},
    topFinish: {},
    color: {},
    controller: {},
    handset: {},
    accessories: {},
  };
  for (const category of OPTION_CATEGORIES) {
    const enMap = EN_OPTION_LABELS[category];
    for (const option of OPTION_CATALOG[category]) {
      const en = enMap[option.id];
      if (!en) throw new Error(`缺少英文标签：${category}=${option.id}`);
      result[category][option.id] = { zh: option.label, en };
    }
  }
  return result;
}

export const OPTION_LABELS: Record<
  OptionCategory,
  Record<string, Bilingual>
> = buildOptionLabels();

export function optionLabel(category: OptionCategory, id: string): Bilingual {
  const label = OPTION_LABELS[category][id];
  if (!label) throw new Error(`未知选项标签：${category}=${id}`);
  return label;
}

function flattenBilingual(map: Record<string, Bilingual>): string[] {
  return Object.values(map).flatMap((label) => [label.zh, label.en]);
}

/** PDF 模板里所有静态文案的并集（字体子集覆盖测试用）。 */
export const PDF_STATIC_TEXTS: string[] = [
  PDF_BRAND,
  ...flattenBilingual(PDF_LABELS),
  ...flattenBilingual(CATEGORY_LABELS),
  ...Object.values(OPTION_LABELS).flatMap(flattenBilingual),
];
