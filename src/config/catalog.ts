import { CONTROLLER_DETAILS, HANDSET_DETAILS } from "./electronic-details";
import type { OptionCategory, Selection, SingleCategory } from "./types";

export type FrameShape = "rectangular" | "square" | "round" | "i-beam";
export type FrameLayout =
  "standard" | "inverted" | "crank" | "angle90" | "angle120" | "quad";
export type FrameDrive = "single" | "dual" | "multi" | "manual";

export type FrameOption = {
  /** 稳定 id（= 型号小写） */
  id: string;
  /** 官网产品型号（如 XD04-3-2T） */
  model: string;
  /** 官网产品名称（中文） */
  label: string;
  legs: 1 | 2 | 3 | 4;
  columns: 2 | 3;
  shape: FrameShape;
  layout: FrameLayout;
  drive: FrameDrive;
  heightRangeMm: { minMm: number; maxMm: number };
  strokeMm: number;
  /** 手摇款无速度数据，为 null */
  speedMmPerS: number | null;
  /** 官网「框架可调范围」原文；单腿款官网未列，为 null */
  frameRangeMm: string | null;
  maxLoadN: number;
  /** 手摇款无噪音数据，为 null（官网未列） */
  noiseDb: string | null;
  /** 手摇款无输入功率，为 null */
  power: string | null;
  /** 官网「推荐的桌面尺寸」原文；单腿款官网未列，为 null */
  topRangeMm: string | null;
  /** 官网详情页「推荐的桌面尺寸」下方的带尺寸示意图（public 相对路径） */
  drawingSrc: string;
};

export type SimpleOption = {
  id: string;
  label: string;
};

export type ElectronicSpec = {
  /** 官网技术参数名（中文原文） */
  label: string;
  /** 官网技术参数值（中文原文） */
  value: string;
};

export type ElectronicDetail = {
  /** 官网卖点 / 摘要（中文原文） */
  summary: string[];
  /** 官网「技术参数」表（中文原文，按官网顺序） */
  specs: ElectronicSpec[];
  /** 官网产品描述（中文原文） */
  description: string[];
};

export type ElectronicOption = SimpleOption & {
  /** 官网详情（见 electronic-details.ts）；官网无参数时三类数组均为空 */
  detail: ElectronicDetail;
};

export type TopSizeOption = {
  id: string;
  label: string;
  widthMm: number;
  depthMm: number;
};

export type OptionCatalog = {
  frame: FrameOption[];
  topShape: SimpleOption[];
  topSize: TopSizeOption[];
  topFinish: SimpleOption[];
  color: SimpleOption[];
  controller: ElectronicOption[];
  handset: ElectronicOption[];
  accessories: SimpleOption[];
};

export type OptionRef = {
  category: OptionCategory;
  id: string;
};

export type CompatibilityRule = {
  left: OptionRef;
  right: OptionRef;
  reason: string;
};

export const SINGLE_CATEGORIES: SingleCategory[] = [
  "frame",
  "topShape",
  "topSize",
  "topFinish",
  "color",
  "controller",
  "handset",
];

export const OPTION_CATEGORIES: OptionCategory[] = [...SINGLE_CATEGORIES, "accessories"];

/**
 * 选配目录数据来源：余姚兴欧特传动设备有限公司（KINGAUT）官网产品页
 * http://gb.kingaut.com/products_list/967345262288629760.html（2026-12-19 抓取）。
 * 仅收录升降桌整桌产品线：20 款桌架 + 颜色 + 控制器 + 手控板 + 配件；
 * 参数保持官网原文口径，未列项置 null（不编造）。
 * 控制器/手控板的官网详情（卖点、技术参数表、产品描述）来自 Kingaut 官网对应产品详情页
 * （2026-12-20 抓取），集中在 src/config/electronic-details.ts，文本保持官网中文原文。
 * 桌板形状/尺寸/花色（topShape/topSize/topFinish）参考 https://3d.funtetw.com/ 选配项
 * （REQ-2026-008），非 Kingaut 官网参数；3D 花色色值为占位配色（palette.ts）。
 * 桌架与桌板形状/尺寸的允许映射见 src/config/frame-mapping.ts（可人工编辑）。
 */
export const OPTION_CATALOG: OptionCatalog = {
  frame: [
    {
      id: "xdz-05-2",
      model: "XDZ-05-2",
      label: "单腿两节矩形桌架",
      drawingSrc: "/frames/drawings/xdz-05-2.jpg",
      legs: 1,
      columns: 2,
      shape: "rectangular",
      layout: "standard",
      drive: "single",
      heightRangeMm: { minMm: 700, maxMm: 1180 },
      strokeMm: 480,
      speedMmPerS: 20,
      frameRangeMm: null,
      maxLoadN: 800,
      noiseDb: "<50",
      power: "AC110~240V@50~60Hz",
      topRangeMm: null,
    },
    {
      id: "xdz-05-3",
      model: "XDZ-05-3",
      label: "单腿三节矩形桌架",
      drawingSrc: "/frames/drawings/xdz-05-3.jpg",
      legs: 1,
      columns: 3,
      shape: "rectangular",
      layout: "standard",
      drive: "single",
      heightRangeMm: { minMm: 610, maxMm: 1260 },
      strokeMm: 650,
      speedMmPerS: 32,
      frameRangeMm: null,
      maxLoadN: 800,
      noiseDb: "<50",
      power: "AC110~240V@50~60Hz",
      topRangeMm: null,
    },
    {
      id: "xd04-3-2t",
      model: "XD04-3-2T",
      label: "两腿三节双电机矩形桌架",
      drawingSrc: "/frames/drawings/xd04-3-2t.jpg",
      legs: 2,
      columns: 3,
      shape: "rectangular",
      layout: "standard",
      drive: "dual",
      heightRangeMm: { minMm: 610, maxMm: 1260 },
      strokeMm: 650,
      speedMmPerS: 32,
      frameRangeMm: "1007–1800",
      maxLoadN: 1000,
      noiseDb: "<50",
      power: "AC100~220V@50~60Hz",
      topRangeMm: "(1000–1800) × (600–800)",
    },
    {
      id: "xd04s-3-2t",
      model: "XD04S-3-2T",
      label: "两腿三节双电机倒装矩形桌架",
      drawingSrc: "/frames/drawings/xd04s-3-2t.jpg",
      legs: 2,
      columns: 3,
      shape: "rectangular",
      layout: "inverted",
      drive: "dual",
      heightRangeMm: { minMm: 610, maxMm: 1260 },
      strokeMm: 650,
      speedMmPerS: 32,
      frameRangeMm: "1007–1800",
      maxLoadN: 1000,
      noiseDb: "<50",
      power: "AC100~220V@50~60Hz",
      topRangeMm: "(1000–1800) × (600–800)",
    },
    {
      id: "xd04-2-2t",
      model: "XD04-2-2T",
      label: "两腿两节双电机矩形桌架",
      drawingSrc: "/frames/drawings/xd04-2-2t.jpg",
      legs: 2,
      columns: 2,
      shape: "rectangular",
      layout: "standard",
      drive: "dual",
      heightRangeMm: { minMm: 710, maxMm: 1190 },
      strokeMm: 480,
      speedMmPerS: 20,
      frameRangeMm: "1007–1800",
      maxLoadN: 1000,
      noiseDb: "<50",
      power: "AC100~220V@50~60Hz",
      topRangeMm: "(1000–1800) × (600–800)",
    },
    {
      id: "xd04s-2-2t",
      model: "XD04S-2-2T",
      label: "两腿两节倒装双电机矩形桌架",
      drawingSrc: "/frames/drawings/xd04s-2-2t.jpg",
      legs: 2,
      columns: 2,
      shape: "rectangular",
      layout: "inverted",
      drive: "dual",
      heightRangeMm: { minMm: 710, maxMm: 1190 },
      strokeMm: 480,
      speedMmPerS: 20,
      frameRangeMm: "1007–1800",
      maxLoadN: 1000,
      noiseDb: "<50",
      power: "AC100~220V@50~60Hz",
      topRangeMm: "(1000–1800) × (600–800)",
    },
    {
      id: "xd05-2-2t",
      model: "XD05-2-2T",
      label: "两腿两节双电机方形桌架",
      drawingSrc: "/frames/drawings/xd05-2-2t.jpg",
      legs: 2,
      columns: 2,
      shape: "square",
      layout: "standard",
      drive: "dual",
      heightRangeMm: { minMm: 710, maxMm: 1190 },
      strokeMm: 480,
      speedMmPerS: 20,
      frameRangeMm: "1007–1800",
      maxLoadN: 1000,
      noiseDb: "<50",
      power: "AC100~220V@50~60Hz",
      topRangeMm: "(1000–1800) × (600–800)",
    },
    {
      id: "xd05-3-2t",
      model: "XD05-3-2T",
      label: "两腿三节双电机方形桌架",
      drawingSrc: "/frames/drawings/xd05-3-2t.jpg",
      legs: 2,
      columns: 3,
      shape: "square",
      layout: "standard",
      drive: "dual",
      heightRangeMm: { minMm: 610, maxMm: 1260 },
      strokeMm: 650,
      speedMmPerS: 32,
      frameRangeMm: "1007–1800",
      maxLoadN: 1000,
      noiseDb: "<50",
      power: "AC100~220V@50~60Hz",
      topRangeMm: "(1000–1800) × (600–800)",
    },
    {
      id: "xd06-3-2t",
      model: "XD06-3-2T",
      label: "两腿三节双电机圆形桌架",
      drawingSrc: "/frames/drawings/xd06-3-2t.jpg",
      legs: 2,
      columns: 3,
      shape: "round",
      layout: "standard",
      drive: "dual",
      heightRangeMm: { minMm: 610, maxMm: 1260 },
      strokeMm: 650,
      speedMmPerS: 32,
      frameRangeMm: "1007–1800",
      maxLoadN: 1000,
      noiseDb: "<50",
      power: "AC100~220V@50~60Hz",
      topRangeMm: "(1000–1800) × (600–800)",
    },
    {
      id: "xd01",
      model: "XD01",
      label: "两腿两节单电机矩形桌架",
      drawingSrc: "/frames/drawings/xd01.jpg",
      legs: 2,
      columns: 2,
      shape: "rectangular",
      layout: "standard",
      drive: "single",
      heightRangeMm: { minMm: 720, maxMm: 1200 },
      strokeMm: 480,
      speedMmPerS: 20,
      frameRangeMm: "1000–1600",
      maxLoadN: 800,
      noiseDb: "<50",
      power: "AC100~220V@50~60Hz",
      topRangeMm: "(1000–1600) × (600–800)",
    },
    {
      id: "xdsy02",
      model: "XDSY02",
      label: "两腿两节手摇矩形桌架",
      drawingSrc: "/frames/drawings/xdsy02.jpg",
      legs: 2,
      columns: 2,
      shape: "rectangular",
      layout: "crank",
      drive: "manual",
      heightRangeMm: { minMm: 710, maxMm: 1190 },
      strokeMm: 450,
      speedMmPerS: null,
      frameRangeMm: "1097–1600",
      maxLoadN: 1000,
      noiseDb: null,
      power: null,
      topRangeMm: "(1097–1600) × (600–800)",
    },
    {
      id: "xd04-3-3t90",
      model: "XD04-3-3T90",
      label: "三腿三节90度矩形桌架",
      drawingSrc: "/frames/drawings/xd04-3-3t90.jpg",
      legs: 3,
      columns: 3,
      shape: "rectangular",
      layout: "angle90",
      drive: "multi",
      heightRangeMm: { minMm: 610, maxMm: 1260 },
      strokeMm: 650,
      speedMmPerS: 32,
      frameRangeMm: "(1004–1794) + (555–950)",
      maxLoadN: 1500,
      noiseDb: "<50",
      power: "AC100~220V@50~60Hz",
      topRangeMm: "[(1000–1800) + (555–1000)] × (600–800)",
    },
    {
      id: "xd05-3-3t90",
      model: "XD05-3-3T90",
      label: "三腿三节90度方形桌架",
      drawingSrc: "/frames/drawings/xd05-3-3t90.jpg",
      legs: 3,
      columns: 3,
      shape: "square",
      layout: "angle90",
      drive: "multi",
      heightRangeMm: { minMm: 610, maxMm: 1260 },
      strokeMm: 650,
      speedMmPerS: 32,
      frameRangeMm: "(1004–1794) + (555–950)",
      maxLoadN: 1500,
      noiseDb: "<50",
      power: "AC100~220V@50~60Hz",
      topRangeMm: "[(1000–1800) + (555–1000)] × (600–800)",
    },
    {
      id: "xd05-2-3t90",
      model: "XD05-2-3T90",
      label: "三腿两节90度方形桌架",
      drawingSrc: "/frames/drawings/xd05-2-3t90.jpg",
      legs: 3,
      columns: 2,
      shape: "square",
      layout: "angle90",
      drive: "multi",
      heightRangeMm: { minMm: 710, maxMm: 1190 },
      strokeMm: 480,
      speedMmPerS: 20,
      frameRangeMm: "(1004–1794) + (555–950)",
      maxLoadN: 1500,
      noiseDb: "<50",
      power: "AC100~220V@50~60Hz",
      topRangeMm: "[(1000–1800) + (555–1000)] × (600–800)",
    },
    {
      id: "xd06-3-3t90",
      model: "XD06-3-3T90",
      label: "三腿三节90度圆形桌架",
      drawingSrc: "/frames/drawings/xd06-3-3t90.jpg",
      legs: 3,
      columns: 3,
      shape: "round",
      layout: "angle90",
      drive: "multi",
      heightRangeMm: { minMm: 610, maxMm: 1260 },
      strokeMm: 650,
      speedMmPerS: 32,
      frameRangeMm: "(1004–1794) + (555–950)",
      maxLoadN: 1500,
      noiseDb: "<50",
      power: "AC100~220V@50~60Hz",
      topRangeMm: "[(1000–1800) + (555–1000)] × (600–800)",
    },
    {
      id: "xd04-3-3t120",
      model: "XD04-3-3T120",
      label: "三腿三节120度矩形桌架",
      drawingSrc: "/frames/drawings/xd04-3-3t120.jpg",
      legs: 3,
      columns: 3,
      shape: "rectangular",
      layout: "angle120",
      drive: "multi",
      heightRangeMm: { minMm: 610, maxMm: 1260 },
      strokeMm: 650,
      speedMmPerS: 32,
      frameRangeMm: "(1100–1600) + (1100–1400)",
      maxLoadN: 1500,
      noiseDb: "<50",
      power: "AC100~220V@50~60Hz",
      topRangeMm: "[(1200–1700) + (1200–1500)] × (600–700)",
    },
    {
      id: "xd05-3-3t120",
      model: "XD05-3-3T120",
      label: "三腿三节120度方形桌架",
      drawingSrc: "/frames/drawings/xd05-3-3t120.jpg",
      legs: 3,
      columns: 3,
      shape: "square",
      layout: "angle120",
      drive: "multi",
      heightRangeMm: { minMm: 610, maxMm: 1260 },
      strokeMm: 650,
      speedMmPerS: 32,
      frameRangeMm: "(1100–1600) + (1100–1400)",
      maxLoadN: 1500,
      noiseDb: "<50",
      power: "AC100~220V@50~60Hz",
      topRangeMm: "[(1200–1700) + (1200–1500)] × (600–700)",
    },
    {
      id: "xd05-2-3t120",
      model: "XD05-2-3T120",
      label: "三腿两节120度方形桌架",
      drawingSrc: "/frames/drawings/xd05-2-3t120.jpg",
      legs: 3,
      columns: 2,
      shape: "square",
      layout: "angle120",
      drive: "multi",
      heightRangeMm: { minMm: 710, maxMm: 1190 },
      strokeMm: 480,
      speedMmPerS: 20,
      frameRangeMm: "(1100–1600) + (1100–1400)",
      maxLoadN: 1500,
      noiseDb: "<50",
      power: "AC100~220V@50~60Hz",
      topRangeMm: "[(1200–1700) + (1200–1500)] × (600–700)",
    },
    {
      id: "xd06-2-3t120",
      model: "XD06-2-3T120",
      label: "三腿两节120度圆形桌架",
      drawingSrc: "/frames/drawings/xd06-2-3t120.jpg",
      legs: 3,
      columns: 2,
      shape: "round",
      layout: "angle120",
      drive: "multi",
      heightRangeMm: { minMm: 610, maxMm: 1260 },
      strokeMm: 650,
      speedMmPerS: 32,
      frameRangeMm: "(1100–1600) + (1100–1400)",
      maxLoadN: 1500,
      noiseDb: "<50",
      power: "AC100~220V@50~60Hz",
      topRangeMm: "[(1200–1700) + (1200–1500)] × (600–700)",
    },
    {
      id: "xd04-3-2tt",
      model: "XD04-3-2TT",
      label: "四腿三节工字型矩形桌架",
      drawingSrc: "/frames/drawings/xd04-3-2tt.jpg",
      legs: 4,
      columns: 3,
      shape: "i-beam",
      layout: "quad",
      drive: "multi",
      heightRangeMm: { minMm: 620, maxMm: 1270 },
      strokeMm: 650,
      speedMmPerS: 32,
      frameRangeMm: "尺寸可以定制，自定义后无法收回",
      maxLoadN: 1000,
      noiseDb: "<50",
      power: "AC100~220V@50~60Hz",
      topRangeMm: "(1000–1800) × (600–800) × 2",
    },
  ],
  topShape: [
    { id: "slant-front", label: "四方前上斜" },
    { id: "curved-front", label: "弧度前上斜" },
    { id: "flat", label: "四方全平" },
    { id: "rounded-corner", label: "四角导圆" },
    { id: "concave-front", label: "前凹" },
    { id: "concave-double", label: "前凹+后凹" },
    { id: "slant-concave", label: "四方前上斜+后凹" },
  ],
  topSize: [
    { id: "180x80", label: "180 × 80 cm", widthMm: 1800, depthMm: 800 },
    { id: "150x80", label: "150 × 80 cm", widthMm: 1500, depthMm: 800 },
    { id: "150x70", label: "150 × 70 cm", widthMm: 1500, depthMm: 700 },
    { id: "150x60", label: "150 × 60 cm", widthMm: 1500, depthMm: 600 },
    { id: "120x80", label: "120 × 80 cm", widthMm: 1200, depthMm: 800 },
    { id: "120x70", label: "120 × 70 cm", widthMm: 1200, depthMm: 700 },
    { id: "120x60", label: "120 × 60 cm", widthMm: 1200, depthMm: 600 },
  ],
  topFinish: [
    { id: "classic-walnut", label: "典雅胡桃木" },
    { id: "european-walnut", label: "欧风胡桃木" },
    { id: "nordic-white-oak", label: "北欧白橡木" },
    { id: "snow-white-teak", label: "雪白柚木" },
    { id: "michigan-maple", label: "密西根枫木" },
    { id: "tobacco-oak", label: "烟草橡木" },
    { id: "black", label: "黑色" },
    { id: "white", label: "白色" },
    { id: "carbon-fiber", label: "电竞碳纤维纹" },
    { id: "natural-beech", label: "原木色栓木" },
    { id: "walnut-beech", label: "胡桃色栓木" },
  ],
  color: [
    { id: "white", label: "白色" },
    { id: "black", label: "黑色" },
    { id: "gray", label: "灰色" },
    { id: "oem", label: "OEM 定制色" },
  ],
  controller: [
    { id: "xc01", label: "XC01", detail: CONTROLLER_DETAILS["xc01"] },
    { id: "xc02", label: "XC02", detail: CONTROLLER_DETAILS["xc02"] },
    { id: "xc03", label: "XC03", detail: CONTROLLER_DETAILS["xc03"] },
    { id: "xc04", label: "XC04", detail: CONTROLLER_DETAILS["xc04"] },
    { id: "xk01-xk01a", label: "XK01/XK01A", detail: CONTROLLER_DETAILS["xk01-xk01a"] },
    { id: "xk02", label: "XK02", detail: CONTROLLER_DETAILS["xk02"] },
    { id: "xk03", label: "XK03", detail: CONTROLLER_DETAILS["xk03"] },
    { id: "xk04-xk04a", label: "XK04/XK04A", detail: CONTROLLER_DETAILS["xk04-xk04a"] },
    { id: "xk05-xk06", label: "XK05/XK06", detail: CONTROLLER_DETAILS["xk05-xk06"] },
  ],
  handset: [
    { id: "xs08c", label: "XS08C", detail: HANDSET_DETAILS["xs08c"] },
    { id: "xs08a", label: "XS08A", detail: HANDSET_DETAILS["xs08a"] },
    { id: "wn18h32-w2", label: "WN18H32-W2", detail: HANDSET_DETAILS["wn18h32-w2"] },
    { id: "wn18h45-w2", label: "WN18H45-W2", detail: HANDSET_DETAILS["wn18h45-w2"] },
    { id: "xs01", label: "XS01", detail: HANDSET_DETAILS["xs01"] },
    { id: "xs02", label: "XS02", detail: HANDSET_DETAILS["xs02"] },
    { id: "xs02a", label: "XS02A", detail: HANDSET_DETAILS["xs02a"] },
    { id: "xs02a-2", label: "XS02A-2", detail: HANDSET_DETAILS["xs02a-2"] },
    { id: "xs02u", label: "XS02U", detail: HANDSET_DETAILS["xs02u"] },
    { id: "xs02-base", label: "XS02 base", detail: HANDSET_DETAILS["xs02-base"] },
    { id: "xs03", label: "XS03", detail: HANDSET_DETAILS["xs03"] },
    { id: "xs04a", label: "XS04A", detail: HANDSET_DETAILS["xs04a"] },
    { id: "xs04b", label: "XS04B", detail: HANDSET_DETAILS["xs04b"] },
    { id: "xs04c", label: "XS04C", detail: HANDSET_DETAILS["xs04c"] },
    { id: "xs04d", label: "XS04D", detail: HANDSET_DETAILS["xs04d"] },
    { id: "xs04u", label: "XS04U", detail: HANDSET_DETAILS["xs04u"] },
    { id: "xs05a", label: "XS05A", detail: HANDSET_DETAILS["xs05a"] },
    { id: "xs05b", label: "XS05B", detail: HANDSET_DETAILS["xs05b"] },
    { id: "xs06a", label: "XS06A", detail: HANDSET_DETAILS["xs06a"] },
    { id: "xs06b", label: "XS06B", detail: HANDSET_DETAILS["xs06b"] },
    { id: "xs06c", label: "XS06C", detail: HANDSET_DETAILS["xs06c"] },
    { id: "xs06d", label: "XS06D", detail: HANDSET_DETAILS["xs06d"] },
    { id: "xs07a", label: "XS07A", detail: HANDSET_DETAILS["xs07a"] },
    { id: "xs07b", label: "XS07B", detail: HANDSET_DETAILS["xs07b"] },
    { id: "xs07c", label: "XS07C", detail: HANDSET_DETAILS["xs07c"] },
    { id: "xs07d", label: "XS07D", detail: HANDSET_DETAILS["xs07d"] },
    { id: "xs08", label: "XS08", detail: HANDSET_DETAILS["xs08"] },
    { id: "xs09a", label: "XS09A", detail: HANDSET_DETAILS["xs09a"] },
    { id: "xs09b", label: "XS09B", detail: HANDSET_DETAILS["xs09b"] },
    { id: "xsj01-xsj02", label: "XSJ01/XSJ02", detail: HANDSET_DETAILS["xsj01-xsj02"] },
  ],
  accessories: [
    { id: "cable-tray", label: "线槽" },
    { id: "cpu-holder", label: "电脑主机托架" },
    { id: "cable-snake", label: "蛇形管" },
  ],
};

export const DEFAULT_SELECTION: Selection = {
  frame: "xd04-3-2t",
  topShape: "slant-front",
  topSize: "180x80",
  topFinish: "classic-walnut",
  color: "black",
  controller: "xc01",
  handset: "xs08c",
  accessories: [],
};

/**
 * 官网未公开桌架 × 控制器 × 手控板的兼容/互斥矩阵，这里不编造规则。
 * 保留规则引擎（可注入规则测试）；手摇桌架（XDSY02）不配电子件的约束走
 * frameNeedsElectronics 判定，不放进互斥表。
 */
export const COMPATIBILITY_RULES: CompatibilityRule[] = [];

/** 桌架腿数分组（展示顺序）：单腿 → 双腿 → 三腿 → 四腿。 */
export const FRAME_LEGS_ORDER: FrameOption["legs"][] = [1, 2, 3, 4];

/** 取某腿数组的桌架（保持目录顺序，返回新数组）。 */
export function framesByLegs(
  legs: FrameOption["legs"],
  frames: FrameOption[] = OPTION_CATALOG.frame,
): FrameOption[] {
  return frames.filter((frame) => frame.legs === legs);
}
