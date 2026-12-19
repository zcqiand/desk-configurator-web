import { describe, expect } from "vitest";
import rawManifest from "../../assets/manifest.json";
import { OPTION_CATALOG } from "@/config/catalog";
import type { AssetsManifest } from "@/scene/manifest";
import { parseManifest, resolveAssetNode, validateManifest } from "@/scene/manifest";
import { fnTest } from "../fn";

const ASSET_CATEGORIES = ["frame", "controller", "handset", "accessories"] as const;

describe("M02.F01 挂点命名契约 manifest", () => {
  fnTest(["M02.F01"], "parseManifest 解析成功且 validateManifest 自检无问题", () => {
    const manifest = parseManifest(rawManifest);
    expect(manifest.schema).toBe(1);
    expect(manifest.unit).toBe("mm");
    expect(validateManifest(manifest, OPTION_CATALOG)).toEqual([]);
  });

  fnTest(["M02.F01"], "选项集每个可装配选项都能解析出 glb 节点名", () => {
    const manifest = parseManifest(rawManifest);
    for (const category of ASSET_CATEGORIES) {
      const options = OPTION_CATALOG[category];
      expect(options.length).toBeGreaterThan(0);
      for (const option of options) {
        const node = resolveAssetNode(manifest, category, option.id);
        expect(node, `${category}=${option.id}`).toBeTruthy();
      }
    }
    expect(resolveAssetNode(manifest, "frame", "frame-unknown")).toBeNull();
  });

  fnTest(["M02.F01"], "非法 manifest 解析抛错", () => {
    expect(() => parseManifest({ schema: 2 })).toThrow();
    expect(() => parseManifest(null)).toThrow();
  });

  fnTest(["M02.F01"], "选项覆盖缺失被 validateManifest 报出", () => {
    const base = parseManifest(rawManifest);
    const missing: AssetsManifest = {
      ...base,
      assets: base.assets.map((asset) => {
        if (asset.id !== "handset") return asset;
        const nodes = Object.fromEntries(
          Object.entries(asset.nodes).filter(([key]) => key !== "xs08c"),
        );
        return { ...asset, nodes };
      }),
    };
    const problems = validateManifest(missing, OPTION_CATALOG);
    expect(problems.some((p) => p.includes("xs08c"))).toBe(true);
  });

  fnTest(["M02.F01"], "节点重名被 validateManifest 报出", () => {
    const base = parseManifest(rawManifest);
    const duplicated: AssetsManifest = {
      ...base,
      assets: base.assets.map((asset) =>
        asset.id === "frame"
          ? { ...asset, nodes: { ...asset.nodes, xd01: "Frame_XDZ_05_2" } }
          : asset,
      ),
    };
    const problems = validateManifest(duplicated, OPTION_CATALOG);
    expect(problems.some((p) => p.includes("重复"))).toBe(true);
  });

  fnTest(["M02.F01"], "未知父级与未知挂点选项被 validateManifest 报出", () => {
    const base = parseManifest(rawManifest);
    const broken: AssetsManifest = {
      ...base,
      mountPoints: [
        ...base.mountPoints,
        { name: "mount_bogus", parent: "no-such-asset", option: "cable-tray" },
      ],
    };
    expect(
      validateManifest(broken, OPTION_CATALOG).some((p) => p.includes("no-such-asset")),
    ).toBe(true);
    const badOption: AssetsManifest = {
      ...base,
      mountPoints: [
        ...base.mountPoints,
        { name: "mount_bogus_option", parent: "frame", option: "no-such-option" },
      ],
    };
    expect(
      validateManifest(badOption, OPTION_CATALOG).some((p) =>
        p.includes("no-such-option"),
      ),
    ).toBe(true);
  });
});
