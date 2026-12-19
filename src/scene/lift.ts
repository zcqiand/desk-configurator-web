import { OPTION_CATALOG } from "@/config/catalog";

export type LiftRange = { minMm: number; maxMm: number };

/** 桌架选项 → 升降行程区间（mm），数据取自 Kingaut 官网每款桌架的「可调高度」。 */
export const LIFT_RANGES: Record<string, LiftRange> = Object.fromEntries(
  OPTION_CATALOG.frame.map((frame) => [
    frame.id,
    { minMm: frame.heightRangeMm.minMm, maxMm: frame.heightRangeMm.maxMm },
  ]),
);

/** 默认/演示高度：落在全部 20 款桌架的可调高度区间内。 */
export const DEFAULT_HEIGHT_MM = 750;
/** 动画逼近速度（演示节奏，不是产品实际速度）。 */
export const LIFT_SPEED_MM_PER_S = 180;

export type LiftState = { currentMm: number; targetMm: number };

export function getLiftRange(frameId: string): LiftRange {
  const range = LIFT_RANGES[frameId];
  if (!range) throw new Error(`未知桌架行程：${frameId}`);
  return range;
}

export function clampHeight(frameId: string, heightMm: number): number {
  const range = getLiftRange(frameId);
  return Math.min(range.maxMm, Math.max(range.minMm, heightMm));
}

/** 画布悬浮高度控件的步进（mm）。 */
export const LIFT_STEP_MM = 10;

export function stepHeight(frameId: string, currentMm: number, deltaMm: number): number {
  return clampHeight(frameId, currentMm + deltaMm);
}

export function createLiftState(frameId: string, initialHeightMm: number): LiftState {
  const currentMm = clampHeight(frameId, initialHeightMm);
  return { currentMm, targetMm: currentMm };
}

export function setLiftTarget(
  state: LiftState,
  targetHeightMm: number,
  frameId: string,
): LiftState {
  return { ...state, targetMm: clampHeight(frameId, targetHeightMm) };
}

/** 纯步进：按 speed × dt 逼近目标，到达即停，不越过。dt ≤ 0 时原样返回。 */
export function stepLift(
  state: LiftState,
  dtSeconds: number,
  speedMmPerSec: number = LIFT_SPEED_MM_PER_S,
): LiftState {
  if (!(dtSeconds > 0)) return state;
  const delta = state.targetMm - state.currentMm;
  const maxStep = Math.max(0, speedMmPerSec) * dtSeconds;
  if (Math.abs(delta) <= maxStep) return { ...state, currentMm: state.targetMm };
  return { ...state, currentMm: state.currentMm + Math.sign(delta) * maxStep };
}
