import { describe, expect } from "vitest";
import { fnTest } from "../fn";
import { DEFAULT_SELECTION } from "@/config/catalog";
import type { CompatibilityRule } from "@/config/catalog";
import {
  activeElectronics,
  findConflicts,
  frameNeedsElectronics,
  getFrameOption,
  resetSelection,
  selectOption,
  toggleAccessory,
} from "@/config/rules";
import type { Selection } from "@/config/types";

const SYNTHETIC_RULES: CompatibilityRule[] = [
  {
    left: { category: "frame", id: "xdsy02" },
    right: { category: "accessories", id: "cable-snake" },
    reason: "测试规则：手摇桌架不配蛇形管",
  },
];

function base(overrides: Partial<Selection> = {}): Selection {
  return { ...resetSelection(), ...overrides };
}

describe("M01.F01 配置状态与互斥规则", () => {
  fnTest(["M01.F01"], "默认配置无冲突", () => {
    expect(findConflicts(DEFAULT_SELECTION)).toEqual([]);
    expect(findConflicts(DEFAULT_SELECTION, SYNTHETIC_RULES)).toEqual([]);
  });

  fnTest(["M01.F01"], "切换合法选项返回新配置且不修改原配置（纯函数）", () => {
    const original = resetSelection();
    const result = selectOption(original, "color", "white");
    expect(result.warnings).toEqual([]);
    expect(result.selection.color).toBe("white");
    expect(original.color).toBe("black");
    expect(result.selection).not.toBe(original);
    expect(result.selection.accessories).not.toBe(original.accessories);
  });

  fnTest(["M01.F01"], "选择当前同值返回相等配置且无告警", () => {
    const original = resetSelection();
    const result = selectOption(original, "color", DEFAULT_SELECTION.color);
    expect(result.warnings).toEqual([]);
    expect(result.selection).toEqual(original);
  });

  fnTest(["M01.F01"], "未知选项 id 返回 unknown-option 告警且配置不变", () => {
    const original = resetSelection();
    const result = selectOption(original, "frame", "frame-9999");
    expect(result.warnings).toHaveLength(1);
    expect(result.warnings[0]?.code).toBe("unknown-option");
    expect(result.selection).toEqual(original);
  });

  fnTest(
    ["M01.F01"],
    "注入的互斥规则拦截选择与配件勾选（真实互斥表为空，不编造）",
    () => {
      const manual = base({ frame: "xdsy02" });
      const accessoryResult = toggleAccessory(manual, "cable-snake", SYNTHETIC_RULES);
      expect(accessoryResult.selection.accessories).toEqual([]);
      expect(accessoryResult.warnings[0]?.code).toBe("conflict");
      expect(accessoryResult.warnings[0]?.conflicts?.length ?? 0).toBeGreaterThan(0);
      const frameResult = selectOption(
        base({ accessories: ["cable-snake"] }),
        "frame",
        "xdsy02",
        SYNTHETIC_RULES,
      );
      expect(frameResult.selection.frame).toBe(DEFAULT_SELECTION.frame);
      expect(frameResult.warnings[0]?.code).toBe("conflict");
    },
  );

  fnTest(["M01.F01"], "toggleAccessory 选中再取消同一配件均无告警", () => {
    const on = toggleAccessory(resetSelection(), "cable-tray");
    expect(on.warnings).toEqual([]);
    expect(on.selection.accessories).toEqual(["cable-tray"]);
    const off = toggleAccessory(on.selection, "cable-tray");
    expect(off.warnings).toEqual([]);
    expect(off.selection.accessories).toEqual([]);
  });

  fnTest(["M01.F01"], "未知配件 id 返回 unknown-option 告警且配置不变", () => {
    const original = resetSelection();
    const result = toggleAccessory(original, "bogus-accessory");
    expect(result.warnings[0]?.code).toBe("unknown-option");
    expect(result.selection).toEqual(original);
  });

  fnTest(["M01.F01"], "手摇桌架不生效控制器与手控板；电动桌架照常返回", () => {
    expect(frameNeedsElectronics(getFrameOption("xdsy02"))).toBe(false);
    expect(frameNeedsElectronics(getFrameOption("xd04-3-2t"))).toBe(true);
    expect(activeElectronics(resetSelection())).toEqual({
      controller: DEFAULT_SELECTION.controller,
      handset: DEFAULT_SELECTION.handset,
    });
    expect(activeElectronics(base({ frame: "xdsy02" }))).toEqual({
      controller: null,
      handset: null,
    });
    expect(() => getFrameOption("frame-unknown")).toThrow();
  });

  fnTest(["M01.F01"], "选桌架按映射自动纠正不兼容的桌板形状与尺寸", () => {
    const resized = selectOption(
      base({ frame: "xd04-3-2t", topSize: "180x80", topShape: "concave-double" }),
      "frame",
      "xd01",
    );
    expect(resized.warnings).toEqual([]);
    expect(resized.selection.frame).toBe("xd01");
    expect(resized.selection.topSize).toBe("150x80");
    expect(resized.selection.topShape).toBe("concave-double");

    const angle120 = selectOption(resetSelection(), "frame", "xd04-3-3t120");
    expect(angle120.warnings).toEqual([]);
    expect(angle120.selection.frame).toBe("xd04-3-3t120");
    expect(angle120.selection.topSize).toBe("150x70");

    const reshaped = selectOption(
      base({ frame: "xd04-3-2t", topShape: "concave-double", topSize: "180x80" }),
      "frame",
      "xd04-3-3t90",
    );
    expect(reshaped.warnings).toEqual([]);
    expect(reshaped.selection.topShape).toBe("slant-front");
    expect(reshaped.selection.topSize).toBe("180x80");
  });

  fnTest(["M01.F01"], "直接选择当前桌架不允许的桌板形状/尺寸被拒并报 conflict", () => {
    const shapeResult = selectOption(
      base({ frame: "xd04-3-3t90", topShape: "flat" }),
      "topShape",
      "concave-double",
    );
    expect(shapeResult.selection.topShape).toBe("flat");
    expect(shapeResult.warnings[0]?.code).toBe("conflict");
    expect(shapeResult.warnings[0]?.category).toBe("topShape");

    const sizeResult = selectOption(
      base({ frame: "xd01", topSize: "150x80" }),
      "topSize",
      "180x80",
    );
    expect(sizeResult.selection.topSize).toBe("150x80");
    expect(sizeResult.warnings[0]?.code).toBe("conflict");
    expect(sizeResult.warnings[0]?.category).toBe("topSize");
  });

  fnTest(["M01.F01"], "resetSelection 返回独立副本，改它不影响默认配置", () => {
    const copy = resetSelection();
    copy.accessories.push("cable-tray");
    expect(DEFAULT_SELECTION.accessories).toEqual([]);
  });
});
