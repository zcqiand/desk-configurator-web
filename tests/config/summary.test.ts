import { describe, expect } from "vitest";
import { DEFAULT_SELECTION, OPTION_CATALOG } from "@/config/catalog";
import { resetSelection } from "@/config/rules";
import {
  SUMMARY_SEPARATOR,
  describeSelection,
  colorSwatchClass,
  topFinishSwatchClass,
} from "@/config/summary";
import { fnTest } from "../fn";

describe("M01.F03 配置摘要与颜色色块", () => {
  fnTest(
    ["M01.F03"],
    "配置摘要按 桌架·桌板形状·桌板尺寸·桌板花色·桌脚颜色·控制器·手控板 顺序拼接",
    () => {
      const zh = describeSelection(DEFAULT_SELECTION, "zh");
      const en = describeSelection(DEFAULT_SELECTION, "en");
      expect(zh).toBe(
        "两腿三节双电机矩形桌架 · 四方前上斜 · 180 × 80 cm · 典雅胡桃木 · 黑色 · XC01 · XS08C",
      );
      expect(en).toBe(
        "Dual-motor 3-stage 2-leg rectangular frame · Beveled front · 180 × 80 cm · Classic Walnut · Black · XC01 · XS08C",
      );
      expect(zh.split(SUMMARY_SEPARATOR)).toHaveLength(7);
    },
  );

  fnTest(["M01.F03"], "配置摘要追加已选配件；手摇桌架省略控制器与手控板", () => {
    const withAccessories = describeSelection(
      { ...DEFAULT_SELECTION, accessories: ["cable-tray", "cpu-holder"] },
      "zh",
    );
    expect(withAccessories).toBe(
      "两腿三节双电机矩形桌架 · 四方前上斜 · 180 × 80 cm · 典雅胡桃木 · 黑色 · XC01 · XS08C · 线槽 · 电脑主机托架",
    );
    expect(withAccessories.endsWith(SUMMARY_SEPARATOR)).toBe(false);
    const en = describeSelection(
      { ...DEFAULT_SELECTION, accessories: ["cable-snake"] },
      "en",
    );
    expect(en.endsWith("Cable snake")).toBe(true);
    const manual = describeSelection({ ...DEFAULT_SELECTION, frame: "xdsy02" }, "zh");
    expect(manual).toBe(
      "两腿两节手摇矩形桌架 · 四方前上斜 · 180 × 80 cm · 典雅胡桃木 · 黑色",
    );
  });

  fnTest(["M01.F03"], "修改桌板形状/尺寸/花色后摘要随之变化", () => {
    const changed = describeSelection(
      {
        ...resetSelection(),
        topShape: "rounded-corner",
        topSize: "120x60",
        topFinish: "black",
      },
      "zh",
    );
    expect(changed).toContain("四角导圆");
    expect(changed).toContain("120 × 60 cm");
    expect(changed).toContain("黑色");
    const en = describeSelection(
      { ...resetSelection(), topFinish: "carbon-fiber" },
      "en",
    );
    expect(en).toContain("Carbon Fiber");
  });

  fnTest(["M01.F03"], "未知选项在摘要里抛错；桌脚颜色/桌板花色色块只走语义 token", () => {
    expect(() =>
      describeSelection({ ...DEFAULT_SELECTION, color: "gold" }, "zh"),
    ).toThrow();
    expect(() =>
      describeSelection({ ...DEFAULT_SELECTION, topFinish: "gold" }, "zh"),
    ).toThrow();
    for (const option of OPTION_CATALOG.color) {
      const cls = colorSwatchClass(option.id);
      expect(cls).toMatch(/^bg-swatch-[a-z-]+$/);
      expect(cls).not.toContain("#");
    }
    for (const option of OPTION_CATALOG.topFinish) {
      const cls = topFinishSwatchClass(option.id);
      expect(cls).toMatch(/^bg-swatch-top-[a-z-]+$/);
      expect(cls).not.toContain("#");
    }
    expect(() => colorSwatchClass("gold")).toThrow();
    expect(() => topFinishSwatchClass("gold")).toThrow();
  });
});
