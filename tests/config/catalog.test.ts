import { describe, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fnTest } from "../fn";
import {
  COMPATIBILITY_RULES,
  DEFAULT_SELECTION,
  FRAME_LEGS_ORDER,
  OPTION_CATALOG,
  framesByLegs,
} from "@/config/catalog";
import { findConflicts, validateCatalog } from "@/config/rules";

describe("M01.F03 选项集（Kingaut 升降桌整桌 + 参考站桌板选配）", () => {
  fnTest(["M01.F03"], "八类选项齐全且 id 在类别内唯一", () => {
    expect(Object.keys(OPTION_CATALOG).sort()).toEqual(
      [
        "accessories",
        "color",
        "controller",
        "frame",
        "handset",
        "topFinish",
        "topShape",
        "topSize",
      ].sort(),
    );
    expect(OPTION_CATALOG.frame).toHaveLength(20);
    expect(OPTION_CATALOG.topShape).toHaveLength(7);
    expect(OPTION_CATALOG.topSize).toHaveLength(7);
    expect(OPTION_CATALOG.topFinish).toHaveLength(11);
    expect(OPTION_CATALOG.color).toHaveLength(4);
    expect(OPTION_CATALOG.controller).toHaveLength(9);
    expect(OPTION_CATALOG.handset).toHaveLength(30);
    expect(OPTION_CATALOG.accessories).toHaveLength(3);
    for (const options of Object.values(OPTION_CATALOG)) {
      expect(options.length).toBeGreaterThan(0);
      const ids = options.map((o) => o.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  fnTest(
    ["M01.F03"],
    "桌板形状 7/尺寸 7/花色 11 按参考站口径落库，尺寸 cm 换算 mm",
    () => {
      expect(OPTION_CATALOG.topShape.map((o) => o.id)).toEqual([
        "slant-front",
        "curved-front",
        "flat",
        "rounded-corner",
        "concave-front",
        "concave-double",
        "slant-concave",
      ]);
      expect(OPTION_CATALOG.topShape.map((o) => o.label)).toEqual([
        "四方前上斜",
        "弧度前上斜",
        "四方全平",
        "四角导圆",
        "前凹",
        "前凹+后凹",
        "四方前上斜+后凹",
      ]);
      expect(OPTION_CATALOG.topSize.map((o) => o.id)).toEqual([
        "180x80",
        "150x80",
        "150x70",
        "150x60",
        "120x80",
        "120x70",
        "120x60",
      ]);
      expect(OPTION_CATALOG.topSize.map((o) => o.label)).toEqual([
        "180 × 80 cm",
        "150 × 80 cm",
        "150 × 70 cm",
        "150 × 60 cm",
        "120 × 80 cm",
        "120 × 70 cm",
        "120 × 60 cm",
      ]);
      for (const size of OPTION_CATALOG.topSize) {
        expect(size.widthMm).toBe(Number(size.id.split("x")[0]) * 10);
        expect(size.depthMm).toBe(Number(size.id.split("x")[1]) * 10);
      }
      expect(OPTION_CATALOG.topFinish.map((o) => o.id)).toEqual([
        "classic-walnut",
        "european-walnut",
        "nordic-white-oak",
        "snow-white-teak",
        "michigan-maple",
        "tobacco-oak",
        "black",
        "white",
        "carbon-fiber",
        "natural-beech",
        "walnut-beech",
      ]);
      expect(OPTION_CATALOG.topFinish.map((o) => o.label)).toEqual([
        "典雅胡桃木",
        "欧风胡桃木",
        "北欧白橡木",
        "雪白柚木",
        "密西根枫木",
        "烟草橡木",
        "黑色",
        "白色",
        "电竞碳纤维纹",
        "原木色栓木",
        "胡桃色栓木",
      ]);
    },
  );

  fnTest(
    ["M01.F03"],
    "每款桌架有官网带尺寸示意图 drawingSrc，public 文件存在且非空",
    () => {
      for (const frame of OPTION_CATALOG.frame) {
        expect(frame.drawingSrc, frame.id).toBe("/frames/drawings/" + frame.id + ".jpg");
        const file = path.join(
          process.cwd(),
          "public",
          frame.drawingSrc.replace(/^\//, ""),
        );
        expect(fs.existsSync(file), file).toBe(true);
        expect(fs.statSync(file).size, file).toBeGreaterThan(10_000);
      }
    },
  );

  fnTest(["M01.F03"], "桌架按腿数分组（单腿/双腿/三腿/四腿）且覆盖全部 20 款", () => {
    expect(FRAME_LEGS_ORDER).toEqual([1, 2, 3, 4]);
    expect(framesByLegs(1).map((frame) => frame.id)).toEqual(["xdz-05-2", "xdz-05-3"]);
    expect(framesByLegs(2)).toHaveLength(9);
    expect(framesByLegs(3)).toHaveLength(8);
    expect(framesByLegs(4).map((frame) => frame.id)).toEqual(["xd04-3-2tt"]);
    const grouped = FRAME_LEGS_ORDER.flatMap((legs) => framesByLegs(legs));
    expect(grouped).toHaveLength(20);
    expect(new Set(grouped.map((frame) => frame.id)).size).toBe(20);
    for (const legs of FRAME_LEGS_ORDER) {
      expect(framesByLegs(legs).every((frame) => frame.legs === legs)).toBe(true);
    }
  });

  fnTest(
    ["M01.F03"],
    "validateCatalog 自检数据自洽；官网未公开互斥矩阵，规则表为空不编造",
    () => {
      expect(validateCatalog()).toEqual([]);
      expect(COMPATIBILITY_RULES).toEqual([]);
    },
  );

  fnTest(["M01.F03"], "默认配置各字段在选项集内、配件为空且通过互斥校验", () => {
    expect(DEFAULT_SELECTION.frame.length).toBeGreaterThan(0);
    expect(DEFAULT_SELECTION.topShape).toBe("slant-front");
    expect(DEFAULT_SELECTION.topSize).toBe("180x80");
    expect(DEFAULT_SELECTION.topFinish).toBe("classic-walnut");
    expect(DEFAULT_SELECTION.color.length).toBeGreaterThan(0);
    expect(DEFAULT_SELECTION.controller.length).toBeGreaterThan(0);
    expect(DEFAULT_SELECTION.handset.length).toBeGreaterThan(0);
    expect(DEFAULT_SELECTION.accessories).toEqual([]);
    expect(findConflicts(DEFAULT_SELECTION)).toEqual([]);
  });

  fnTest(["M01.F03"], "控制器与手控板收录官网详情：卖点、技术参数与产品描述", () => {
    expect(OPTION_CATALOG.controller).toHaveLength(9);
    expect(OPTION_CATALOG.handset).toHaveLength(30);
    for (const option of [...OPTION_CATALOG.controller, ...OPTION_CATALOG.handset]) {
      expect(option.detail, option.id).toBeDefined();
      expect(Array.isArray(option.detail.summary), option.id).toBe(true);
      expect(Array.isArray(option.detail.specs), option.id).toBe(true);
      expect(Array.isArray(option.detail.description), option.id).toBe(true);
    }

    const xc01 = OPTION_CATALOG.controller.find((item) => item.id === "xc01");
    expect(xc01?.detail.summary).toEqual(["黑色/控制一台电机"]);
    expect(xc01?.detail.description.join("")).toContain(
      "控制器+电机是可升降办公桌的核心部分",
    );

    const xk02 = OPTION_CATALOG.controller.find((item) => item.id === "xk02");
    expect(xk02?.detail.summary).toContain("可接4个推杆和个操作器");
    expect(xk02?.detail.specs).toEqual(
      expect.arrayContaining([
        { label: "推杆数量", value: "1-4个推杆" },
        { label: "防护等级", value: "IP54" },
      ]),
    );

    const xk01 = OPTION_CATALOG.controller.find((item) => item.id === "xk01-xk01a");
    expect(xk01?.detail.specs).toEqual(
      expect.arrayContaining([
        { label: "电源插头", value: "可选" },
        { label: "扩展功能", value: "内置电池功能、RF接收器内置" },
        { label: "使用频率", value: "10%，最多2分钟连续工作" },
      ]),
    );

    const xsj = OPTION_CATALOG.handset.find((item) => item.id === "xsj01-xsj02");
    expect(xsj?.detail.summary).toEqual(["脚踏开关控制电动推杆"]);
    expect(xsj?.detail.specs).toEqual(
      expect.arrayContaining([{ label: "防护等级", value: "IP90" }]),
    );

    const xs08c = OPTION_CATALOG.handset.find((item) => item.id === "xs08c");
    expect(xs08c?.detail.summary).toEqual(["黑色/两键", "60×30.7×12.5mm"]);
    expect(xs08c?.detail.description.length).toBeGreaterThan(0);

    const xs04d = OPTION_CATALOG.handset.find((item) => item.id === "xs04d");
    expect(xs04d?.detail).toEqual({
      summary: ["1个推杆", "黑色", "带LED灯"],
      specs: [],
      description: [],
    });

    const base = OPTION_CATALOG.handset.find((item) => item.id === "xs02-base");
    expect(base?.detail).toEqual({ summary: [], specs: [], description: [] });
  });

  fnTest(["M01.F03"], "桌架型号唯一且 id 为型号小写；官网关键参数按原文落库", () => {
    const models = OPTION_CATALOG.frame.map((frame) => frame.model);
    expect(new Set(models).size).toBe(models.length);
    for (const frame of OPTION_CATALOG.frame) {
      expect(frame.id).toBe(frame.model.toLowerCase());
      expect(frame.heightRangeMm.minMm).toBeLessThan(frame.heightRangeMm.maxMm);
      expect(frame.strokeMm).toBeGreaterThan(0);
      expect(frame.maxLoadN).toBeGreaterThan(0);
    }
    const single = OPTION_CATALOG.frame.find((frame) => frame.id === "xdz-05-2");
    expect(single?.drive).toBe("single");
    expect(single?.legs).toBe(1);
    expect(single?.heightRangeMm).toEqual({ minMm: 700, maxMm: 1180 });
    expect(single?.strokeMm).toBe(480);
    expect(single?.frameRangeMm).toBeNull();
    expect(single?.topRangeMm).toBeNull();
    const manual = OPTION_CATALOG.frame.find((frame) => frame.id === "xdsy02");
    expect(manual?.drive).toBe("manual");
    expect(manual?.speedMmPerS).toBeNull();
    expect(manual?.noiseDb).toBeNull();
    expect(manual?.power).toBeNull();
    expect(manual?.strokeMm).toBe(450);
    const quad = OPTION_CATALOG.frame.find((frame) => frame.id === "xd04-3-2tt");
    expect(quad?.legs).toBe(4);
    expect(quad?.shape).toBe("i-beam");
    expect(quad?.frameRangeMm).toBe("尺寸可以定制，自定义后无法收回");
  });
});
