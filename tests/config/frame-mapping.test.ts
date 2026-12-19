import { describe, expect } from "vitest";
import { DEFAULT_SELECTION, OPTION_CATALOG } from "@/config/catalog";
import {
  FRAME_TOP_SHAPE_MAP,
  FRAME_TOP_SIZE_MAP,
  allowedTopShapes,
  allowedTopSizes,
  resolveAllowedOption,
} from "@/config/frame-mapping";
import { validateCatalog } from "@/config/rules";
import { fnTest } from "../fn";

const ALL_SHAPES = OPTION_CATALOG.topShape.map((option) => option.id);
const ALL_SIZES = OPTION_CATALOG.topSize.map((option) => option.id);

describe("M01.F03 桌架→桌板过滤映射（可人工编辑）", () => {
  fnTest(["M01.F03"], "映射表覆盖全部 20 款桌架，列表非空且 id 都在目录内", () => {
    const frameIds = OPTION_CATALOG.frame.map((frame) => frame.id).sort();
    expect(Object.keys(FRAME_TOP_SHAPE_MAP).sort()).toEqual(frameIds);
    expect(Object.keys(FRAME_TOP_SIZE_MAP).sort()).toEqual(frameIds);
    for (const frameId of frameIds) {
      const shapes = allowedTopShapes(frameId);
      const sizes = allowedTopSizes(frameId);
      expect(shapes.length, frameId).toBeGreaterThan(0);
      expect(sizes.length, frameId).toBeGreaterThan(0);
      expect(new Set(shapes).size, frameId).toBe(shapes.length);
      expect(new Set(sizes).size, frameId).toBe(sizes.length);
      for (const shape of shapes) expect(ALL_SHAPES, frameId).toContain(shape);
      for (const size of sizes) expect(ALL_SIZES, frameId).toContain(size);
    }
    expect(() => allowedTopShapes("frame-unknown")).toThrow();
    expect(() => allowedTopSizes("frame-unknown")).toThrow();
  });

  fnTest(
    ["M01.F03"],
    "尺寸映射按官网推荐尺寸：X D 0 1 / X D S Y 0 2 排除 180x80，120° 三腿仅 4 种",
    () => {
      const sixSizes = ["150x80", "150x70", "150x60", "120x80", "120x70", "120x60"];
      for (const frameId of ["xd01", "xdsy02"]) {
        expect(allowedTopSizes(frameId), frameId).toEqual(sixSizes);
      }
      for (const frameId of [
        "xd04-3-3t120",
        "xd05-3-3t120",
        "xd05-2-3t120",
        "xd06-2-3t120",
      ]) {
        expect(allowedTopSizes(frameId), frameId).toEqual([
          "150x70",
          "150x60",
          "120x70",
          "120x60",
        ]);
      }
      // 单腿官网未列推荐尺寸：暂不限制；两腿常规 / 90° 三腿 / 四腿：全 7 种
      for (const frameId of [
        "xdz-05-2",
        "xdz-05-3",
        "xd04-3-2t",
        "xd04-3-3t90",
        "xd04-3-2tt",
      ]) {
        expect(allowedTopSizes(frameId), frameId).toEqual(ALL_SIZES);
      }
    },
  );

  fnTest(["M01.F03"], "形状映射：单腿/双腿 7 种，三腿/四腿排除后凹类保留 5 种", () => {
    const fiveShapes = [
      "slant-front",
      "curved-front",
      "flat",
      "rounded-corner",
      "concave-front",
    ];
    for (const frameId of ["xdz-05-2", "xd04-3-2t", "xd06-3-2t", "xd01", "xdsy02"]) {
      expect(allowedTopShapes(frameId), frameId).toEqual(ALL_SHAPES);
    }
    for (const frameId of [
      "xd04-3-3t90",
      "xd05-3-3t90",
      "xd05-2-3t90",
      "xd06-3-3t90",
      "xd04-3-3t120",
      "xd05-3-3t120",
      "xd05-2-3t120",
      "xd06-2-3t120",
      "xd04-3-2tt",
    ]) {
      expect(allowedTopShapes(frameId), frameId).toEqual(fiveShapes);
    }
  });

  fnTest(["M01.F03"], "不兼容值回退到允许列表首个；允许值保持原样", () => {
    expect(resolveAllowedOption("xd01", "topSize", "180x80")).toBe("150x80");
    expect(resolveAllowedOption("xd01", "topSize", "120x60")).toBe("120x60");
    expect(resolveAllowedOption("xd04-3-3t120", "topSize", "180x80")).toBe("150x70");
    expect(resolveAllowedOption("xd04-3-3t90", "topShape", "concave-double")).toBe(
      "slant-front",
    );
    expect(resolveAllowedOption("xd04-3-2t", "topShape", "slant-concave")).toBe(
      "slant-concave",
    );
  });

  fnTest(
    ["M01.F03"],
    "validateCatalog 自检映射表：缺失桌架、空列表、非法 id、额外桌架与默认不兼容都报错",
    () => {
      expect(validateCatalog()).toEqual([]);
      const badShapes = {
        ...FRAME_TOP_SHAPE_MAP,
        xd01: [],
        "xd04-3-2t": ["slant-front", "not-a-shape"],
      } as Record<string, readonly string[]>;
      delete (badShapes as Record<string, readonly string[]>).xdsy02;
      (badShapes as Record<string, readonly string[]>).ghost = ["flat"];
      const problems = validateCatalog(
        OPTION_CATALOG,
        [],
        DEFAULT_SELECTION,
        badShapes,
        FRAME_TOP_SIZE_MAP,
      );
      expect(problems.some((item) => item.includes("xd01"))).toBe(true);
      expect(problems.some((item) => item.includes("not-a-shape"))).toBe(true);
      expect(problems.some((item) => item.includes("xdsy02"))).toBe(true);
      expect(problems.some((item) => item.includes("ghost"))).toBe(true);

      const incompatibleDefault = validateCatalog(
        OPTION_CATALOG,
        [],
        { ...DEFAULT_SELECTION, frame: "xd01" },
        FRAME_TOP_SHAPE_MAP,
        FRAME_TOP_SIZE_MAP,
      );
      expect(incompatibleDefault.some((item) => item.includes("默认配置"))).toBe(true);
    },
  );
});
