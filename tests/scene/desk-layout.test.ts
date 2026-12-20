import { describe, expect } from "vitest";
import { OPTION_CATALOG } from "@/config/catalog";
import { getFrameOption, resetSelection } from "@/config/rules";
import type { Selection } from "@/config/types";
import {
  COLUMN_STAGES,
  COLUMN_STAGES_2,
  FOOT_HEIGHT_MM,
  FOOT_PAD_HEIGHT_MM,
  TOP_SHAPE_OUTLINES,
  TOP_THICKNESS_MM,
  buildDeskLayout,
  motorCountForFrame,
} from "@/scene/desk-layout";
import type { DeskPart } from "@/scene/desk-layout";
import { COLOR_COLORS, FRAME_COLORS, TOP_FINISH_COLORS } from "@/scene/palette";
import { fnTest } from "../fn";

function base(overrides: Partial<Selection> = {}): Selection {
  return { ...resetSelection(), ...overrides };
}

function part(parts: DeskPart[], id: string): DeskPart {
  const found = parts.find((p) => p.id === id);
  if (!found) throw new Error(`缺少部件 ${id}`);
  return found;
}

function countRole(parts: DeskPart[], role: DeskPart["role"]): number {
  return parts.filter((p) => p.role === role).length;
}

function at<T>(items: T[], index: number): T {
  const value = items[index];
  if (value === undefined) throw new Error(`缺少索引 ${index}`);
  return value;
}

describe("M02.F01 占位装配布局（按 Kingaut 桌架腿数/布局/驱动 + 桌板选配）", () => {
  fnTest(
    ["M02.F01"],
    "默认配置：桌面/双腿三节伸缩柱/脚座脚垫/横梁顶轨/双电机/控制盒/手控板且无配件",
    () => {
      const parts = buildDeskLayout(resetSelection(), 750);
      expect(countRole(parts, "top")).toBe(1);
      expect(countRole(parts, "column")).toBe(2 * COLUMN_STAGES.length);
      expect(countRole(parts, "foot")).toBe(2);
      expect(countRole(parts, "pad")).toBe(4);
      expect(countRole(parts, "rail")).toBe(3);
      expect(countRole(parts, "motor")).toBe(2);
      expect(countRole(parts, "controller")).toBe(1);
      expect(countRole(parts, "handset")).toBe(1);
      expect(countRole(parts, "crank")).toBe(0);
      expect(countRole(parts, "accessory")).toBe(0);
      const handset = part(parts, "handset");
      expect(handset.position[0]).toBeGreaterThan(0);
      expect(handset.position[2]).toBeGreaterThan(0);
      expect(handset.position[1]).toBeLessThan(750 - TOP_THICKNESS_MM);
    },
  );

  fnTest(["M02.F01"], "三节伸缩柱下粗上细，脚座带脚垫且立柱顶面贴合桌面底部", () => {
    const parts = buildDeskLayout(resetSelection(), 750);
    const stages = COLUMN_STAGES.map((stage) => part(parts, `column-1-${stage.suffix}`));
    for (let i = 1; i < stages.length; i += 1) {
      const current = at(stages, i);
      const previous = at(stages, i - 1);
      expect(current.size[0]).toBeLessThan(previous.size[0]);
      expect(current.position[1]).toBeGreaterThan(previous.position[1]);
      expect(current.position[1] - current.size[1] / 2).toBeCloseTo(
        previous.position[1] + previous.size[1] / 2,
        5,
      );
    }
    const upper = at(stages, stages.length - 1);
    expect(upper.position[1] + upper.size[1] / 2).toBeCloseTo(750 - TOP_THICKNESS_MM, 5);
    const lower = at(stages, 0);
    expect(lower.position[1] - lower.size[1] / 2).toBeCloseTo(
      FOOT_HEIGHT_MM + FOOT_PAD_HEIGHT_MM,
      5,
    );
    const foot = part(parts, "foot-1");
    expect(foot.position[1] - foot.size[1] / 2).toBeCloseTo(FOOT_PAD_HEIGHT_MM, 5);
    const pad = parts.find((p) => p.role === "pad");
    if (!pad) throw new Error("缺少脚垫部件");
    expect(pad.position[1] - pad.size[1] / 2).toBeCloseTo(0, 5);
  });

  fnTest(
    ["M02.F01"],
    "桌架类型决定腿/电机/控制器几何：单腿 1、单电机 1、三腿 L 形、四腿工字、手摇无电机",
    () => {
      const single = buildDeskLayout(base({ frame: "xdz-05-2" }), 750);
      expect(countRole(single, "column")).toBe(COLUMN_STAGES_2.length);
      expect(countRole(single, "foot")).toBe(1);
      expect(countRole(single, "rail")).toBe(1);
      expect(countRole(single, "motor")).toBe(1);
      expect(countRole(single, "handset")).toBe(1);

      const singleMotor = buildDeskLayout(base({ frame: "xd01" }), 750);
      expect(countRole(singleMotor, "motor")).toBe(1);

      const manual = buildDeskLayout(base({ frame: "xdsy02" }), 750);
      expect(countRole(manual, "motor")).toBe(0);
      expect(countRole(manual, "controller")).toBe(0);
      expect(countRole(manual, "handset")).toBe(0);
      expect(countRole(manual, "crank")).toBe(1);

      const threeLeg = buildDeskLayout(base({ frame: "xd04-3-3t90" }), 750);
      expect(countRole(threeLeg, "column")).toBe(3 * COLUMN_STAGES.length);
      expect(countRole(threeLeg, "motor")).toBe(3);
      expect(countRole(threeLeg, "rail")).toBe(4);
      expect(threeLeg.filter((p) => p.role === "top")).toHaveLength(1);
      expect(threeLeg.some((p) => p.id === "top-return")).toBe(false);
      expect(part(threeLeg, "top").footprint).toBeDefined();

      const threeLeg120 = buildDeskLayout(base({ frame: "xd05-2-3t120" }), 750);
      expect(countRole(threeLeg120, "column")).toBe(3 * COLUMN_STAGES_2.length);
      expect(threeLeg120.some((p) => p.id === "top-return")).toBe(false);
      expect(part(threeLeg120, "top").footprint).toBeDefined();

      const quad = buildDeskLayout(base({ frame: "xd04-3-2tt" }), 750);
      expect(countRole(quad, "column")).toBe(4 * COLUMN_STAGES.length);
      expect(countRole(quad, "foot")).toBe(2);
      expect(countRole(quad, "rail")).toBe(5);
      expect(countRole(quad, "motor")).toBe(4);

      for (const frame of OPTION_CATALOG.frame) {
        const expected =
          frame.drive === "manual"
            ? 0
            : frame.drive === "single"
              ? 1
              : frame.drive === "dual"
                ? 2
                : frame.legs;
        expect(motorCountForFrame(frame), frame.id).toBe(expected);
      }
    },
  );

  fnTest(
    ["M02.F01"],
    "桌板尺寸驱动桌面宽深与腿位；三腿主桌随尺寸、侧翼保持固定占位",
    () => {
      const defaultTop = part(buildDeskLayout(resetSelection(), 750), "top");
      expect(defaultTop.size[1]).toBe(TOP_THICKNESS_MM);
      expect(defaultTop.size[0]).toBe(1800);
      expect(defaultTop.size[2]).toBe(800);

      const small = buildDeskLayout(base({ topSize: "120x60" }), 750);
      const smallTop = part(small, "top");
      expect(smallTop.size[0]).toBe(1200);
      expect(smallTop.size[2]).toBe(600);
      expect(part(small, "column-1-lower").position[0]).toBe(-(1200 / 2 - 100));

      const threeLeg = buildDeskLayout(
        base({ frame: "xd04-3-3t90", topSize: "150x70" }),
        750,
      );
      // 三腿为统一 L 形桌面：包围盒宽 1500、深 700+1000（主桌 + 侧翼）
      expect(part(threeLeg, "top").size[0]).toBe(1500);
      expect(part(threeLeg, "top").size[2]).toBe(1700);
      expect(threeLeg.filter((p) => p.role === "top")).toHaveLength(1);
      expect(threeLeg.some((p) => p.id === "top-return")).toBe(false);

      const quad = buildDeskLayout(base({ frame: "xd04-3-2tt", topSize: "150x70" }), 750);
      expect(part(quad, "top").size[0]).toBe(1500);
      expect(part(quad, "top").size[2]).toBe(700);
      expect(part(quad, "column-1-lower").position[0]).toBe(-(1500 / 2 - 120));

      for (const size of OPTION_CATALOG.topSize) {
        const top = part(buildDeskLayout(base({ topSize: size.id }), 750), "top");
        expect(top.size[0], size.id).toBe(size.widthMm);
        expect(top.size[2], size.id).toBe(size.depthMm);
      }
    },
  );

  fnTest(
    ["M02.F02"],
    "桌板形状驱动桌面轮廓（7 种形状各有可辨识轮廓），未知桌板选项抛错",
    () => {
      const outlines = new Set<string>();
      for (const shape of OPTION_CATALOG.topShape) {
        const top = part(buildDeskLayout(base({ topShape: shape.id }), 750), "top");
        expect(top.outline, shape.id).toBe(TOP_SHAPE_OUTLINES[shape.id]);
        if (top.outline) outlines.add(top.outline);
      }
      expect(outlines.size).toBe(7);
      expect(part(buildDeskLayout(resetSelection(), 750), "top").outline).toBe(
        "slant-front",
      );
      expect(() => buildDeskLayout(base({ topShape: "bogus" }), 750)).toThrow();
      expect(() => buildDeskLayout(base({ topSize: "999x999" }), 750)).toThrow();
      expect(() => buildDeskLayout(base({ topFinish: "gold" }), 750)).toThrow();
    },
  );
});

describe("M02.F02 颜色与材质切换", () => {
  fnTest(["M02.F02"], "桌脚颜色切换改变桌架颜色，且每个桌脚颜色都有配色", () => {
    const white = buildDeskLayout(base({ color: "white" }), 750);
    const black = buildDeskLayout(base({ color: "black" }), 750);
    expect(part(white, "column-1-lower").color).toBe(COLOR_COLORS.white);
    expect(part(black, "column-1-lower").color).toBe(COLOR_COLORS.black);
    expect(part(white, "column-1-lower").color).not.toBe(
      part(black, "column-1-lower").color,
    );
    expect(part(white, "crossbar").color).toBe(COLOR_COLORS.white);
    for (const color of OPTION_CATALOG.color) {
      expect(COLOR_COLORS[color.id], color.id).toBeTruthy();
    }
    expect(part(buildDeskLayout(resetSelection(), 750), "controller").color).toBe(
      FRAME_COLORS.controller,
    );
    expect(part(buildDeskLayout(resetSelection(), 750), "handset").color).toBe(
      FRAME_COLORS.handset,
    );
  });

  fnTest(
    ["M02.F02"],
    "桌板花色切换只改变桌面颜色，不影响桌脚颜色；11 种花色均有占位配色",
    () => {
      const defaultTop = part(buildDeskLayout(resetSelection(), 750), "top");
      expect(defaultTop.color).toBe(TOP_FINISH_COLORS["classic-walnut"]);
      const whiteFinish = buildDeskLayout(
        base({ color: "white", topFinish: "white" }),
        750,
      );
      const classicFinish = buildDeskLayout(
        base({ color: "white", topFinish: "classic-walnut" }),
        750,
      );
      expect(part(whiteFinish, "top").color).toBe(TOP_FINISH_COLORS.white);
      expect(part(classicFinish, "top").color).toBe(TOP_FINISH_COLORS["classic-walnut"]);
      expect(part(whiteFinish, "column-1-lower").color).toBe(COLOR_COLORS.white);
      expect(part(classicFinish, "column-1-lower").color).toBe(COLOR_COLORS.white);
      expect(part(whiteFinish, "top").color).not.toBe(part(classicFinish, "top").color);
      for (const finish of OPTION_CATALOG.topFinish) {
        expect(TOP_FINISH_COLORS[finish.id], finish.id).toBeTruthy();
      }
    },
  );
});

describe("M02.F03 升降几何联动", () => {
  fnTest(["M02.F03"], "高度变化时桌面 y 与三节伸缩柱各节高度同步变化", () => {
    const low = buildDeskLayout(resetSelection(), 750);
    const high = buildDeskLayout(resetSelection(), 900);
    const delta = 150;
    expect(part(high, "top").position[1] - part(low, "top").position[1]).toBeCloseTo(
      delta,
      5,
    );
    for (const stage of COLUMN_STAGES) {
      const id = `column-1-${stage.suffix}`;
      expect(part(high, id).size[1] - part(low, id).size[1]).toBeCloseTo(
        delta * stage.heightRatio,
        5,
      );
    }
    const lowUpper = part(low, "column-1-upper");
    const highUpper = part(high, "column-1-upper");
    expect(lowUpper.position[1] + lowUpper.size[1] / 2).toBeCloseTo(
      750 - TOP_THICKNESS_MM,
      5,
    );
    expect(highUpper.position[1] + highUpper.size[1] / 2).toBeCloseTo(
      900 - TOP_THICKNESS_MM,
      5,
    );
  });
});

describe("M02.F01/F02 配件装配", () => {
  fnTest(["M02.F01"], "勾选配件生成对应几何：线槽、电脑主机托架、蛇形管各 1 件", () => {
    const result = buildDeskLayout(
      base({ accessories: ["cable-tray", "cpu-holder", "cable-snake"] }),
      750,
    );
    expect(result.filter((p) => p.id === "accessory-cable-tray")).toHaveLength(1);
    expect(result.filter((p) => p.id === "accessory-cpu-holder")).toHaveLength(1);
    expect(result.filter((p) => p.id === "accessory-cable-snake")).toHaveLength(1);
    expect(countRole(result, "accessory")).toBe(3);
  });

  fnTest(
    ["M02.F01"],
    "未知桌架/桌脚颜色/桌板形状/尺寸/花色直接抛错（不静默回落）",
    () => {
      expect(() => buildDeskLayout(base({ frame: "frame-9999" }), 750)).toThrow();
      expect(() => buildDeskLayout(base({ color: "gold" }), 750)).toThrow();
      expect(() => buildDeskLayout(base({ topShape: "unknown-shape" }), 750)).toThrow();
      expect(() => buildDeskLayout(base({ topSize: "999x999" }), 750)).toThrow();
      expect(() => buildDeskLayout(base({ topFinish: "unknown-finish" }), 750)).toThrow();
      expect(getFrameOption("xd04-3-2t").model).toBe("XD04-3-2T");
    },
  );
});
