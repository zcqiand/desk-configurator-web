import { describe, expect } from "vitest";
import { fnTest } from "../fn";
import { DEFAULT_SELECTION } from "@/config/catalog";
import type { CompatibilityRule } from "@/config/catalog";
import { resetSelection } from "@/config/rules";
import { SCHEMA_VERSION, deserializeSelection, serializeSelection } from "@/config/url";
import type { Selection } from "@/config/types";

const SYNTHETIC_RULES: CompatibilityRule[] = [
  {
    left: { category: "frame", id: "xdsy02" },
    right: { category: "accessories", id: "cable-snake" },
    reason: "测试规则",
  },
];

describe("M01.F02 URL 序列化与还原", () => {
  fnTest(["M01.F02"], "序列化再还原保持配置深度相等且无告警（含桌板三类字段）", () => {
    const selection: Selection = {
      ...resetSelection(),
      frame: "xd01",
      topShape: "rounded-corner",
      topSize: "120x60",
      topFinish: "black",
      color: "white",
      controller: "xc02",
      handset: "xs02a",
      accessories: ["cable-tray", "cpu-holder"],
    };
    const query = serializeSelection(selection);
    expect(query).toContain(`v=${SCHEMA_VERSION}`);
    expect(query).toContain("frame=xd01");
    expect(query).toContain("topShape=rounded-corner");
    expect(query).toContain("topSize=120x60");
    expect(query).toContain("topFinish=black");
    expect(query).toContain("color=white");
    expect(query).toContain("controller=xc02");
    expect(query).toContain("handset=xs02a");
    const decoded = deserializeSelection(query);
    expect(decoded.warnings).toEqual([]);
    expect(decoded.selection).toEqual(selection);
    const withQuestion = deserializeSelection(`?${query}`);
    expect(withQuestion.warnings).toEqual([]);
    expect(withQuestion.selection).toEqual(selection);
  });

  fnTest(["M01.F02"], "空 query 回退默认配置且无告警", () => {
    expect(deserializeSelection("")).toEqual({
      selection: DEFAULT_SELECTION,
      warnings: [],
    });
    expect(deserializeSelection("?")).toEqual({
      selection: DEFAULT_SELECTION,
      warnings: [],
    });
  });

  fnTest(["M01.F02"], "旧链接缺新字段回退兼容默认且无告警", () => {
    const legacy = deserializeSelection("v=1&frame=xd01&color=white");
    expect(legacy.warnings).toEqual([]);
    expect(legacy.selection.frame).toBe("xd01");
    expect(legacy.selection.color).toBe("white");
    expect(legacy.selection.topShape).toBe(DEFAULT_SELECTION.topShape);
    expect(legacy.selection.topSize).toBe("150x80");
    expect(legacy.selection.topFinish).toBe(DEFAULT_SELECTION.topFinish);
    const defaultFrame = deserializeSelection("v=1&frame=xd04-3-2t&color=white");
    expect(defaultFrame.selection.topSize).toBe(DEFAULT_SELECTION.topSize);
    expect(defaultFrame.warnings).toEqual([]);
  });

  fnTest(["M01.F02"], "显式不兼容的桌板尺寸/形状按冲突回退并告警", () => {
    const size = deserializeSelection(
      "v=1&frame=xd01&topShape=flat&topSize=180x80&topFinish=white",
    );
    expect(size.selection.frame).toBe("xd01");
    expect(size.selection.topShape).toBe("flat");
    expect(size.selection.topSize).toBe("150x80");
    expect(size.selection.topFinish).toBe("white");
    expect(size.warnings.map((w) => w.code)).toEqual(["conflict-fallback"]);
    expect(size.warnings[0]?.category).toBe("topSize");

    const shape = deserializeSelection(
      "v=1&frame=xd04-3-3t90&topShape=concave-double&topSize=180x80",
    );
    expect(shape.selection.frame).toBe("xd04-3-3t90");
    expect(shape.selection.topShape).toBe("slant-front");
    expect(shape.selection.topSize).toBe("180x80");
    expect(shape.warnings.map((w) => w.code)).toEqual(["conflict-fallback"]);
    expect(shape.warnings[0]?.category).toBe("topShape");
  });

  fnTest(["M01.F02"], "v 缺失或版本不符回退默认并报 unsupported-version", () => {
    const missing = deserializeSelection("frame=xd01&color=white");
    expect(missing.selection).toEqual(DEFAULT_SELECTION);
    expect(missing.warnings.map((w) => w.code)).toEqual(["unsupported-version"]);
    const wrong = deserializeSelection("v=0&frame=xd01");
    expect(wrong.selection).toEqual(DEFAULT_SELECTION);
    expect(wrong.warnings.map((w) => w.code)).toEqual(["unsupported-version"]);
  });

  fnTest(["M01.F02"], "未知选项回退该类默认值并报 invalid-option，其余保留", () => {
    const decoded = deserializeSelection("v=1&frame=frame-9999&color=white");
    expect(decoded.selection.frame).toBe(DEFAULT_SELECTION.frame);
    expect(decoded.selection.color).toBe("white");
    expect(decoded.warnings.map((w) => w.code)).toEqual(["invalid-option"]);
    expect(decoded.warnings[0]?.category).toBe("frame");

    const badTop = deserializeSelection(
      "v=1&frame=xd01&topShape=bogus&topSize=150x60&topFinish=white",
    );
    expect(badTop.selection.frame).toBe("xd01");
    expect(badTop.selection.topSize).toBe("150x60");
    expect(badTop.selection.topFinish).toBe("white");
    expect(badTop.selection.topShape).toBe(DEFAULT_SELECTION.topShape);
    expect(badTop.warnings.map((w) => w.code)).toEqual(["invalid-option"]);
    expect(badTop.warnings[0]?.category).toBe("topShape");
  });

  fnTest(["M01.F02"], "配件列表中的未知项被丢弃并告警，合法项保留", () => {
    const decoded = deserializeSelection("v=1&acc=cable-tray,bogus-caster,cpu-holder");
    expect(decoded.selection.accessories).toEqual(["cable-tray", "cpu-holder"]);
    expect(decoded.warnings.map((w) => w.code)).toEqual(["invalid-option"]);
    expect(decoded.warnings[0]?.optionId).toBe("bogus-caster");
  });

  fnTest(["M01.F02"], "互斥组合按固定顺序保留先合法项，冲突项回退默认并告警", () => {
    const decoded = deserializeSelection(
      "v=1&frame=xdsy02&acc=cable-snake,cable-tray",
      SYNTHETIC_RULES,
    );
    expect(decoded.selection.frame).toBe("xdsy02");
    expect(decoded.selection.accessories).toEqual(["cable-tray"]);
    expect(decoded.warnings.map((w) => w.code)).toEqual(["conflict-fallback"]);
    expect(decoded.warnings[0]?.conflicts?.length ?? 0).toBeGreaterThan(0);
  });

  fnTest(["M01.F02"], "附加的未知 query 参数被忽略且不产生告警", () => {
    const decoded = deserializeSelection("v=1&color=gray&utm_source=whatsapp");
    expect(decoded.selection.color).toBe("gray");
    expect(decoded.warnings).toEqual([]);
  });
});
