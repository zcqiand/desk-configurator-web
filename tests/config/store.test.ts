import { describe, expect } from "vitest";
import { fnTest } from "../fn";
import { DEFAULT_SELECTION } from "@/config/catalog";
import type { CompatibilityRule } from "@/config/catalog";
import { resetSelection } from "@/config/rules";
import { createConfigStore } from "@/config/store";

const SYNTHETIC_RULES: CompatibilityRule[] = [
  {
    left: { category: "frame", id: "xdsy02" },
    right: { category: "accessories", id: "cable-snake" },
    reason: "测试规则",
  },
];

describe("M01.F01 配置 store", () => {
  fnTest(["M01.F01"], "select 更新配置（桌脚颜色与桌板三项）并清空告警", () => {
    const store = createConfigStore();
    expect(store.getState().selection).toEqual(DEFAULT_SELECTION);
    store.getState().select("color", "white");
    expect(store.getState().selection.color).toBe("white");
    store.getState().select("topShape", "rounded-corner");
    store.getState().select("topSize", "150x60");
    store.getState().select("topFinish", "carbon-fiber");
    expect(store.getState().selection.topShape).toBe("rounded-corner");
    expect(store.getState().selection.topSize).toBe("150x60");
    expect(store.getState().selection.topFinish).toBe("carbon-fiber");
    expect(store.getState().warnings).toEqual([]);
  });

  fnTest(["M01.F01"], "冲突选择不改变配置并把告警写入 state.warnings", () => {
    const store = createConfigStore(resetSelection(), SYNTHETIC_RULES);
    store.getState().select("frame", "xdsy02");
    store.getState().toggleAccessory("cable-snake");
    expect(store.getState().selection.frame).toBe("xdsy02");
    expect(store.getState().selection.accessories).toEqual([]);
    expect(store.getState().warnings[0]?.code).toBe("conflict");
  });

  fnTest(["M01.F01"], "toggleAccessory / hydrate / reset 同步更新 store 状态", () => {
    const store = createConfigStore();
    store.getState().toggleAccessory("cable-tray");
    expect(store.getState().selection.accessories).toEqual(["cable-tray"]);
    store
      .getState()
      .hydrate(
        "v=1&color=gray&frame=xd01&handset=xs02u&topShape=concave-front&topSize=150x70&topFinish=black",
      );
    expect(store.getState().selection.color).toBe("gray");
    expect(store.getState().selection.frame).toBe("xd01");
    expect(store.getState().selection.handset).toBe("xs02u");
    expect(store.getState().selection.topShape).toBe("concave-front");
    expect(store.getState().selection.topSize).toBe("150x70");
    expect(store.getState().selection.topFinish).toBe("black");
    expect(store.getState().warnings).toEqual([]);
    store.getState().reset();
    expect(store.getState().selection).toEqual(DEFAULT_SELECTION);
    expect(store.getState().warnings).toEqual([]);
  });

  fnTest(["M01.F01"], "select 桌架时自动纠正不兼容的桌板形状与尺寸", () => {
    const store = createConfigStore();
    store.getState().select("topShape", "concave-double");
    store.getState().select("frame", "xd04-3-3t90");
    expect(store.getState().selection.frame).toBe("xd04-3-3t90");
    expect(store.getState().selection.topShape).toBe("slant-front");
    expect(store.getState().selection.topSize).toBe("180x80");
    expect(store.getState().warnings).toEqual([]);

    store.getState().select("frame", "xd04-3-3t120");
    expect(store.getState().selection.topSize).toBe("150x70");

    store.getState().select("frame", "xd01");
    expect(store.getState().selection.topSize).toBe("150x70");
  });

  fnTest(["M01.F01"], "hydrate 非法 query 回退默认并保留告警", () => {
    const store = createConfigStore({ ...resetSelection(), color: "white" });
    expect(store.getState().selection.color).toBe("white");
    store.getState().hydrate("v=9&color=gray");
    expect(store.getState().selection).toEqual(DEFAULT_SELECTION);
    expect(store.getState().warnings.map((w) => w.code)).toEqual(["unsupported-version"]);
  });
});
