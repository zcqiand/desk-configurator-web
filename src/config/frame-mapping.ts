import { OPTION_CATALOG } from "./catalog";

/**
 * 桌架 → 桌板形状 / 尺寸允许映射表（人工可直接编辑本文件调整过滤关系）。
 *
 * 键 = 桌架 id（与 catalog.ts 中 OPTION_CATALOG.frame 的 id 一致），值为该桌架允许选配的
 * 桌板形状（topShape id）/ 桌板尺寸（topSize id）列表；列表顺序也决定自动纠正时的回退首选。
 * 口径说明：
 * - 桌板尺寸：按 Kingaut 官网各桌架详情页「推荐的桌面尺寸」推导——XD01/XDSY02 仅支持
 *   1000–1600 × 600–800（排除 180×80），120° 三腿款推荐 [(1200–1700)+(1200–1500)] ×
 *   (600–700)（仅 150×70 / 150×60 / 120×70 / 120×60），其余款按目录 7 种尺寸全量保留；
 *   单腿款官网未列推荐桌面尺寸，暂不限制（目录 7 种全量保留）。
 * - 桌板形状：为模型分析建立的可编辑口径（非 Kingaut 官网数据，官网未提及桌板形状）——
 *   单腿 / 双腿款允许全部 7 种；三腿 8 款与四腿工字型款排除后凹类（concave-double /
 *   slant-concave），保留前 5 种。
 * 修改后 validateCatalog 自检会校验覆盖完整性、非空与 id 合法性。
 */

const ALL_SHAPES: readonly string[] = OPTION_CATALOG.topShape.map((option) => option.id);
const FIVE_SHAPES: readonly string[] = [
  "slant-front",
  "curved-front",
  "flat",
  "rounded-corner",
  "concave-front",
];
const ALL_SIZES: readonly string[] = OPTION_CATALOG.topSize.map((option) => option.id);
const SIX_SIZES: readonly string[] = [
  "150x80",
  "150x70",
  "150x60",
  "120x80",
  "120x70",
  "120x60",
];
const FOUR_SIZES_120: readonly string[] = ["150x70", "150x60", "120x70", "120x60"];

export const FRAME_TOP_SHAPE_MAP: Record<string, readonly string[]> = {
  // 单腿（2 款）
  "xdz-05-2": ALL_SHAPES,
  "xdz-05-3": ALL_SHAPES,
  // 两腿（9 款）
  "xd04-3-2t": ALL_SHAPES,
  "xd04s-3-2t": ALL_SHAPES,
  "xd04-2-2t": ALL_SHAPES,
  "xd04s-2-2t": ALL_SHAPES,
  "xd05-2-2t": ALL_SHAPES,
  "xd05-3-2t": ALL_SHAPES,
  "xd06-3-2t": ALL_SHAPES,
  xd01: ALL_SHAPES,
  xdsy02: ALL_SHAPES,
  // 三腿 90°（4 款）
  "xd04-3-3t90": FIVE_SHAPES,
  "xd05-3-3t90": FIVE_SHAPES,
  "xd05-2-3t90": FIVE_SHAPES,
  "xd06-3-3t90": FIVE_SHAPES,
  // 三腿 120°（4 款）
  "xd04-3-3t120": FIVE_SHAPES,
  "xd05-3-3t120": FIVE_SHAPES,
  "xd05-2-3t120": FIVE_SHAPES,
  "xd06-2-3t120": FIVE_SHAPES,
  // 四腿（1 款）
  "xd04-3-2tt": FIVE_SHAPES,
};

export const FRAME_TOP_SIZE_MAP: Record<string, readonly string[]> = {
  // 单腿（2 款，官网未列推荐尺寸：暂不限制）
  "xdz-05-2": ALL_SIZES,
  "xdz-05-3": ALL_SIZES,
  // 两腿：推荐 (1000–1800) × (600–800)
  "xd04-3-2t": ALL_SIZES,
  "xd04s-3-2t": ALL_SIZES,
  "xd04-2-2t": ALL_SIZES,
  "xd04s-2-2t": ALL_SIZES,
  "xd05-2-2t": ALL_SIZES,
  "xd05-3-2t": ALL_SIZES,
  "xd06-3-2t": ALL_SIZES,
  // 两腿单电机 / 手摇：推荐宽度上限 1600（排除 180×80）
  xd01: SIX_SIZES,
  xdsy02: SIX_SIZES,
  // 三腿 90°：[(1000–1800) + (555–1000)] × (600–800)
  "xd04-3-3t90": ALL_SIZES,
  "xd05-3-3t90": ALL_SIZES,
  "xd05-2-3t90": ALL_SIZES,
  "xd06-3-3t90": ALL_SIZES,
  // 三腿 120°：[(1200–1700) + (1200–1500)] × (600–700)
  "xd04-3-3t120": FOUR_SIZES_120,
  "xd05-3-3t120": FOUR_SIZES_120,
  "xd05-2-3t120": FOUR_SIZES_120,
  "xd06-2-3t120": FOUR_SIZES_120,
  // 四腿：推荐 (1000–1800) × (600–800) × 2
  "xd04-3-2tt": ALL_SIZES,
};

export type TopConstraintCategory = "topShape" | "topSize";

type ConstraintMap = Record<string, readonly string[]>;

function allowedByMap(
  frameId: string,
  map: ConstraintMap,
  category: TopConstraintCategory,
): readonly string[] {
  const allowed = map[frameId];
  if (!allowed) {
    throw new Error(
      `桌架 ${frameId} 缺少桌板${category === "topShape" ? "形状" : "尺寸"}映射`,
    );
  }
  return allowed;
}

/** 某桌架允许的桌板形状 id 列表；未知桌架直接抛错（不静默回落）。 */
export function allowedTopShapes(
  frameId: string,
  map: ConstraintMap = FRAME_TOP_SHAPE_MAP,
): readonly string[] {
  return allowedByMap(frameId, map, "topShape");
}

/** 某桌架允许的桌板尺寸 id 列表；未知桌架直接抛错（不静默回落）。 */
export function allowedTopSizes(
  frameId: string,
  map: ConstraintMap = FRAME_TOP_SIZE_MAP,
): readonly string[] {
  return allowedByMap(frameId, map, "topSize");
}

/** 选项是否被该桌架允许。 */
export function isTopOptionAllowed(
  frameId: string,
  category: TopConstraintCategory,
  optionId: string,
): boolean {
  const allowed =
    category === "topShape" ? allowedTopShapes(frameId) : allowedTopSizes(frameId);
  return allowed.includes(optionId);
}

/**
 * 解析桌架下的合法桌板形状/尺寸：preferredId 被允许则保留，否则回退到允许列表首个。
 * 允许列表为空时抛错（由 validateCatalog 保证非空）。
 */
export function resolveAllowedOption(
  frameId: string,
  category: TopConstraintCategory,
  preferredId: string,
  shapeMap: ConstraintMap = FRAME_TOP_SHAPE_MAP,
  sizeMap: ConstraintMap = FRAME_TOP_SIZE_MAP,
): string {
  const allowed =
    category === "topShape"
      ? allowedTopShapes(frameId, shapeMap)
      : allowedTopSizes(frameId, sizeMap);
  if (allowed.length === 0) {
    throw new Error(`桌架 ${frameId} 的${category}允许列表为空`);
  }
  if (allowed.includes(preferredId)) return preferredId;
  const first = allowed[0];
  if (first === undefined) {
    throw new Error(`桌架 ${frameId} 的${category}允许列表为空`);
  }
  return first;
}
