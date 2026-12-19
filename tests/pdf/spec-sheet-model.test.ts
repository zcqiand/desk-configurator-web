import { describe, expect } from "vitest";
import { DEFAULT_SELECTION, OPTION_CATALOG } from "@/config/catalog";
import { buildSpecSheetModel } from "@/pdf/spec-sheet-model";
import { CATEGORY_LABELS, OPTION_LABELS, PDF_LABELS, optionLabel } from "@/pdf/labels";
import type { Selection } from "@/config/types";
import { fnTest } from "../fn";

const NOW = new Date(Date.UTC(2026, 11, 19, 9, 0, 0));

const SELECTION: Selection = {
  frame: "xd04-3-2t",
  topShape: "rounded-corner",
  topSize: "150x70",
  topFinish: "black",
  color: "gray",
  controller: "xc02",
  handset: "xs04a",
  accessories: ["cable-tray", "cpu-holder"],
};

describe("M05.F02 规格书模型（只输出本次选配与电子件详情，不含价格）", () => {
  fnTest(
    ["M05.F02"],
    "只输出选中的桌架参数、桌板三项、桌脚颜色、控制器、手控板与配件，不再列全目录",
    () => {
      const model = buildSpecSheetModel(NOW, SELECTION);

      expect(model.generatedAt).toBe("2026-12-19");
      expect(model.brand).toBe("XR·DESK");
      expect(model.selectedFrameModel).toBe("XD04-3-2T");
      for (const key of [
        "frames",
        "topShapes",
        "topSizes",
        "topFinishes",
        "colors",
        "controllers",
        "handsets",
      ]) {
        expect(model, key).not.toHaveProperty(key);
      }

      expect(model.frame.id).toBe("xd04-3-2t");
      expect(model.frame.model).toBe("XD04-3-2T");
      expect(model.frame.label).toEqual(optionLabel("frame", "xd04-3-2t"));
      expect(model.frame.heightRangeText).toBe("610–1260 mm");
      expect(model.frame.strokeText).toBe("650 mm");
      expect(model.frame.speedText).toBe("32 mm/s");
      expect(model.frame.frameRangeText).toBe("1007–1800");
      expect(model.frame.maxLoadText).toBe("1000 N");
      expect(model.frame.noiseText).toBe("<50");
      expect(model.frame.powerText).toBe("AC100~220V@50~60Hz");
      expect(model.frame.topRangeText).toBe("(1000–1800) × (600–800)");

      expect(model.topShape).toEqual({
        id: "rounded-corner",
        label: optionLabel("topShape", "rounded-corner"),
      });
      expect(model.topSize).toEqual({
        id: "150x70",
        label: optionLabel("topSize", "150x70"),
      });
      expect(model.topFinish).toEqual({
        id: "black",
        label: optionLabel("topFinish", "black"),
      });
      expect(model.color).toEqual({
        id: "gray",
        label: optionLabel("color", "gray"),
      });

      expect(model.controller?.id).toBe("xc02");
      expect(model.controller?.label).toEqual(optionLabel("controller", "xc02"));
      expect(model.controller?.detail?.summary).toEqual(["黑色/控制两个电机"]);
      expect(model.handset?.id).toBe("xs04a");
      expect(model.handset?.label).toEqual(optionLabel("handset", "xs04a"));
      expect(model.handset?.detail?.summary).toEqual(["1个推杆", "黑色"]);

      expect(model.accessories).toEqual([
        { id: "cable-tray", label: optionLabel("accessories", "cable-tray") },
        { id: "cpu-holder", label: optionLabel("accessories", "cpu-holder") },
      ]);
    },
  );

  fnTest(
    ["M05.F02"],
    "本次选配 8 行与 selectedIds 对应：桌架/桌板形状/尺寸/花色/桌脚颜色/控制器/手控板/配件",
    () => {
      const model = buildSpecSheetModel(NOW, SELECTION);
      expect(model.selectionRows.map((row) => row.key)).toEqual([
        "frame",
        "topShape",
        "topSize",
        "topFinish",
        "color",
        "controller",
        "handset",
        "accessories",
      ]);
      const row = (key: string) => {
        const found = model.selectionRows.find((item) => item.key === key);
        if (!found) throw new Error("缺少选配行：" + key);
        return found;
      };
      expect(row("frame").label).toEqual(CATEGORY_LABELS.frame);
      expect(row("frame").value.zh).toBe(
        "XD04-3-2T " + optionLabel("frame", "xd04-3-2t").zh,
      );
      expect(row("frame").value.en).toBe(
        "XD04-3-2T " + optionLabel("frame", "xd04-3-2t").en,
      );
      expect(row("topShape").value).toEqual(optionLabel("topShape", "rounded-corner"));
      expect(row("topSize").value).toEqual(optionLabel("topSize", "150x70"));
      expect(row("topFinish").value).toEqual(optionLabel("topFinish", "black"));
      expect(row("color").label).toEqual(CATEGORY_LABELS.color);
      expect(row("color").value).toEqual(optionLabel("color", "gray"));
      expect(row("controller").value).toEqual(optionLabel("controller", "xc02"));
      expect(row("handset").value).toEqual(optionLabel("handset", "xs04a"));
      expect(row("accessories").value).toEqual({
        zh: "线槽、电脑主机托架",
        en: "Cable tray, CPU holder",
      });
      expect(model.selectedIds).toEqual({
        frame: "xd04-3-2t",
        topShape: "rounded-corner",
        topSize: "150x70",
        topFinish: "black",
        color: "gray",
        controller: "xc02",
        handset: "xs04a",
        accessories: ["cable-tray", "cpu-holder"],
      });
    },
  );

  fnTest(
    ["M05.F02"],
    "控制器/手控板详情入模型：XK 参数表、手控板卖点与尺寸；官网无参数项 detail 为 null",
    () => {
      const xk = buildSpecSheetModel(NOW, {
        ...SELECTION,
        controller: "xk02",
        handset: "xs08c",
        accessories: [],
      });
      expect(xk.controller?.detail?.summary).toContain("可接4个推杆和个操作器");
      expect(xk.controller?.detail?.specs).toEqual(
        expect.arrayContaining([
          { label: "推杆数量", value: "1-4个推杆" },
          { label: "防护等级", value: "IP54" },
        ]),
      );
      expect(xk.handset?.detail?.summary).toEqual(["黑色/两键", "60×30.7×12.5mm"]);
      expect(xk.handset?.detail?.description.length ?? 0).toBeGreaterThan(0);
      expect(xk.accessories).toEqual([]);
      expect(xk.selectionRows.find((item) => item.key === "accessories")?.value).toEqual(
        PDF_LABELS.noneSelected,
      );

      const noDetail = buildSpecSheetModel(NOW, {
        ...SELECTION,
        handset: "xs02-base",
      });
      expect(noDetail.handset?.label).toEqual(optionLabel("handset", "xs02-base"));
      expect(noDetail.handset?.detail).toBeNull();
    },
  );

  fnTest(["M05.F02"], "手摇桌架规格书电子件为空并写明不适用；默认选配随模型输出", () => {
    const manual = buildSpecSheetModel(NOW, {
      ...DEFAULT_SELECTION,
      frame: "xdsy02",
      topShape: "concave-front",
      topSize: "120x60",
      topFinish: "white",
      color: "white",
      controller: "xc01",
      handset: "xs08c",
      accessories: [],
    });
    const manualRow = (key: string) => {
      const found = manual.selectionRows.find((item) => item.key === key);
      if (!found) throw new Error("缺少选配行：" + key);
      return found;
    };
    expect(manualRow("topShape").value).toEqual(optionLabel("topShape", "concave-front"));
    expect(manualRow("topSize").value).toEqual(optionLabel("topSize", "120x60"));
    expect(manualRow("topFinish").value).toEqual(optionLabel("topFinish", "white"));
    expect(manualRow("controller").value).toEqual(PDF_LABELS.manualElectronics);
    expect(manualRow("handset").value).toEqual(PDF_LABELS.manualElectronics);
    expect(manualRow("accessories").value).toEqual(PDF_LABELS.noneSelected);
    expect(manual.controller).toBeNull();
    expect(manual.handset).toBeNull();
    expect(manual.selectedIds.controller).toBeNull();
    expect(manual.selectedIds.handset).toBeNull();
    expect(manual.selectedIds.accessories).toEqual([]);
    expect(manual.frame.speedText).toBe("—");
    expect(manual.frame.noiseText).toBe("—");
    expect(manual.frame.powerText).toBe("—");
    expect(manual.frame.strokeText).toBe("450 mm");

    const fallback = buildSpecSheetModel(NOW);
    expect(fallback.selectedIds.frame).toBe("xd04-3-2t");
    expect(fallback.selectedIds.topShape).toBe("slant-front");
    expect(fallback.selectedIds.topSize).toBe("180x80");
    expect(fallback.selectedIds.topFinish).toBe("classic-walnut");
    expect(fallback.controller?.id).toBe("xc01");
    expect(fallback.handset?.id).toBe("xs08c");
  });

  fnTest(["M05.F02"], "选项双语标签齐全；PDF 详情标题齐全且英文标签不含中文", () => {
    for (const category of [
      "frame",
      "topShape",
      "topSize",
      "topFinish",
      "color",
      "controller",
      "handset",
      "accessories",
    ] as const) {
      expect(CATEGORY_LABELS[category].zh.length).toBeGreaterThan(0);
      expect(CATEGORY_LABELS[category].en.length).toBeGreaterThan(0);
      for (const option of OPTION_CATALOG[category]) {
        const label = optionLabel(category, option.id);
        expect(label.zh.length, `${category}=${option.id}`).toBeGreaterThan(0);
        expect(label.en.length, `${category}=${option.id}`).toBeGreaterThan(0);
        expect(label.en, `${category}=${option.id}`).not.toMatch(/[\u4e00-\u9fff]/);
        expect(OPTION_LABELS[category][option.id]).toEqual(label);
      }
    }
    expect(PDF_LABELS.specsTitle).toEqual({ zh: "技术参数", en: "Technical Parameters" });
    expect(PDF_LABELS.descriptionTitle).toEqual({ zh: "产品描述", en: "Description" });
    expect(PDF_LABELS.specIntro.zh).toContain("仅输出本次选配");
    expect(PDF_LABELS.specIntro.en).toContain("only includes the current selection");
    expect(CATEGORY_LABELS.color.zh).toBe("桌脚颜色");
    expect(CATEGORY_LABELS.topShape.zh).toBe("桌板形状");
    expect(CATEGORY_LABELS.topSize.zh).toBe("桌板尺寸");
    expect(CATEGORY_LABELS.topFinish.zh).toBe("桌板花色");
    expect(() => optionLabel("color", "unknown-id")).toThrow();
    expect(() => optionLabel("topFinish", "unknown-id")).toThrow();
  });

  fnTest(["M05.F02"], "未知选配项直接抛错，不静默回落到目录默认值", () => {
    expect(() =>
      buildSpecSheetModel(NOW, {
        ...DEFAULT_SELECTION,
        frame: "not-a-frame",
      }),
    ).toThrow();
    expect(() =>
      buildSpecSheetModel(NOW, {
        ...DEFAULT_SELECTION,
        accessories: ["not-an-accessory"],
      }),
    ).toThrow();
    expect(() =>
      buildSpecSheetModel(NOW, {
        ...DEFAULT_SELECTION,
        topShape: "not-a-shape",
      }),
    ).toThrow();
    expect(() =>
      buildSpecSheetModel(NOW, {
        ...DEFAULT_SELECTION,
        controller: "not-a-controller",
      }),
    ).toThrow();
  });
});
