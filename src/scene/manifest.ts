import { z } from "zod";
import { OPTION_CATALOG, OPTION_CATEGORIES } from "@/config/catalog";
import type { OptionCatalog } from "@/config/catalog";
import type { OptionCategory } from "@/config/types";

const categorySchema = z.enum(["frame", "color", "controller", "handset", "accessories"]);

const manifestSchema = z.object({
  schema: z.literal(1),
  unit: z.literal("mm"),
  assets: z.array(
    z.object({
      id: z.string(),
      file: z.string(),
      category: categorySchema,
      nodes: z.record(z.string(), z.string()),
    }),
  ),
  mountPoints: z.array(
    z.object({
      name: z.string(),
      parent: z.string(),
      category: categorySchema.optional(),
      option: z.string().optional(),
    }),
  ),
});

export type AssetsManifest = z.infer<typeof manifestSchema>;

/** 需要 glb 节点映射的类别（颜色走配色表，不占 glb 节点）。 */
const ASSET_CATEGORIES: OptionCategory[] = [
  "frame",
  "controller",
  "handset",
  "accessories",
];

export function parseManifest(raw: unknown): AssetsManifest {
  return manifestSchema.parse(raw);
}

export function resolveAssetNode(
  manifest: AssetsManifest,
  category: OptionCategory,
  optionId: string,
): string | null {
  const asset = manifest.assets.find((item) => item.category === category);
  if (!asset) return null;
  const node = asset.nodes[optionId];
  return node && node.length > 0 ? node : null;
}

export function validateManifest(
  manifest: AssetsManifest,
  catalog: OptionCatalog = OPTION_CATALOG,
): string[] {
  const problems: string[] = [];

  const assetIds = new Set<string>();
  const nodeNames = new Map<string, string>();
  for (const asset of manifest.assets) {
    if (assetIds.has(asset.id)) {
      problems.push(`资产 id 重复：${asset.id}`);
    }
    assetIds.add(asset.id);
    if (asset.file.trim() === "") {
      problems.push(`资产 ${asset.id} 缺少 glb 文件路径`);
    }
    for (const [optionId, nodeName] of Object.entries(asset.nodes)) {
      if (nodeName.trim() === "") {
        problems.push(`资产 ${asset.id} 的选项 ${optionId} 节点名为空`);
        continue;
      }
      const owner = nodeNames.get(nodeName);
      if (owner !== undefined) {
        problems.push(`节点名重复：${nodeName}（${owner} 与 ${asset.id}）`);
      }
      nodeNames.set(nodeName, asset.id);
    }
  }

  for (const category of ASSET_CATEGORIES) {
    const asset = manifest.assets.find((item) => item.category === category);
    if (!asset) {
      problems.push(`类别 ${category} 缺少资产条目`);
      continue;
    }
    for (const option of catalog[category]) {
      const node = asset.nodes[option.id];
      if (!node || node.trim() === "") {
        problems.push(`选项 ${category}=${option.id} 未在 manifest 中映射 glb 节点`);
      }
    }
  }

  const mountNames = new Set<string>();
  for (const mount of manifest.mountPoints) {
    if (mountNames.has(mount.name)) {
      problems.push(`挂点重名：${mount.name}`);
    }
    mountNames.add(mount.name);
    if (!assetIds.has(mount.parent)) {
      problems.push(`挂点 ${mount.name} 引用了不存在的父级资产：${mount.parent}`);
    }
    if (mount.option !== undefined) {
      const accessoryIds = catalog.accessories.map((item) => item.id);
      if (!accessoryIds.includes(mount.option)) {
        problems.push(`挂点 ${mount.name} 引用了不存在的配件选项：${mount.option}`);
      }
    }
    if (mount.category !== undefined && !OPTION_CATEGORIES.includes(mount.category)) {
      problems.push(`挂点 ${mount.name} 的类别非法：${mount.category}`);
    }
  }

  return problems;
}
