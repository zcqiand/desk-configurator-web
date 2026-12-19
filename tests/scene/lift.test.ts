import { describe, expect } from "vitest";
import { OPTION_CATALOG } from "@/config/catalog";
import {
  DEFAULT_HEIGHT_MM,
  LIFT_RANGES,
  LIFT_SPEED_MM_PER_S,
  LIFT_STEP_MM,
  clampHeight,
  createLiftState,
  setLiftTarget,
  stepHeight,
  stepLift,
} from "@/scene/lift";
import { fnTest } from "../fn";

describe("M02.F03 升降纯逻辑", () => {
  fnTest(
    ["M02.F03"],
    "每个桌架都有行程区间（取自官网可调高度），默认高度在区间内",
    () => {
      for (const frame of OPTION_CATALOG.frame) {
        const range = LIFT_RANGES[frame.id];
        expect(range, frame.id).toBeTruthy();
        expect(range).toEqual(frame.heightRangeMm);
        expect(range?.minMm).toBeLessThan(range?.maxMm ?? 0);
        expect(DEFAULT_HEIGHT_MM).toBeGreaterThanOrEqual(range?.minMm ?? 0);
        expect(DEFAULT_HEIGHT_MM).toBeLessThanOrEqual(range?.maxMm ?? 0);
      }
    },
  );

  fnTest(["M02.F03"], "clampHeight 按桌架行程夹取，未知桌架抛错", () => {
    expect(clampHeight("xd04-3-2t", 300)).toBe(610);
    expect(clampHeight("xd04-3-2t", 900)).toBe(900);
    expect(clampHeight("xd04-3-2t", 5000)).toBe(1260);
    expect(clampHeight("xdsy02", 300)).toBe(710);
    expect(clampHeight("xdsy02", 5000)).toBe(1190);
    expect(clampHeight("xd04-3-2tt", 300)).toBe(620);
    expect(clampHeight("xd04-3-2tt", 5000)).toBe(1270);
    expect(() => clampHeight("frame-unknown", 800)).toThrow();
  });

  fnTest(["M02.F03"], "createLiftState 与 setLiftTarget 都做行程夹取", () => {
    const state = createLiftState("xd04-3-2t", 2000);
    expect(state).toEqual({ currentMm: 1260, targetMm: 1260 });
    const retargeted = setLiftTarget(state, 100, "xd04-3-2t");
    expect(retargeted.targetMm).toBe(610);
    expect(retargeted.currentMm).toBe(1260);
  });

  fnTest(["M02.F03"], "stepLift 按速度×dt 逼近目标且不越过", () => {
    const moving = stepLift({ currentMm: 750, targetMm: 1000 }, 1);
    expect(moving.currentMm).toBe(750 + LIFT_SPEED_MM_PER_S);
    expect(moving.targetMm).toBe(1000);
    const settled = stepLift({ currentMm: 995, targetMm: 1000 }, 1);
    expect(settled.currentMm).toBe(1000);
    const down = stepLift({ currentMm: 900, targetMm: 700 }, 0.5);
    expect(down.currentMm).toBe(900 - LIFT_SPEED_MM_PER_S * 0.5);
  });

  fnTest(["M02.F03"], "stepHeight 按步进增减并夹在行程区间内", () => {
    expect(LIFT_STEP_MM).toBe(10);
    expect(stepHeight("xd04-3-2t", 750, LIFT_STEP_MM)).toBe(760);
    expect(stepHeight("xd04-3-2t", 750, -LIFT_STEP_MM)).toBe(740);
    expect(stepHeight("xd04-3-2t", 1260, LIFT_STEP_MM)).toBe(1260);
    expect(stepHeight("xd04-3-2t", 610, -LIFT_STEP_MM)).toBe(610);
    expect(stepHeight("xdsy02", 710, -50)).toBe(710);
    expect(() => stepHeight("frame-unknown", 800, 10)).toThrow();
  });

  fnTest(["M02.F03"], "dt 不大于 0 或已到达目标时状态不动", () => {
    const state = { currentMm: 800, targetMm: 1000 };
    expect(stepLift(state, 0)).toEqual(state);
    expect(stepLift(state, -1)).toEqual(state);
    const atTarget = { currentMm: 1000, targetMm: 1000 };
    expect(stepLift(atTarget, 0.016)).toEqual(atTarget);
  });
});
