import { z } from "zod";
import { OPTION_CATALOG, SINGLE_CATEGORIES } from "./catalog";
import type { CompatibilityRule } from "./catalog";
import { COMPATIBILITY_RULES } from "./catalog";
import { isTopOptionAllowed, resolveAllowedOption } from "./frame-mapping";
import { cloneSelection, findConflicts, hasOption, resetSelection } from "./rules";
import type { ConfigWarning, OptionCategory, Selection, SelectionResult } from "./types";

export const SCHEMA_VERSION = 1;

const querySchema = z.object({
  v: z.string().optional(),
  frame: z.string().optional(),
  topShape: z.string().optional(),
  topSize: z.string().optional(),
  topFinish: z.string().optional(),
  color: z.string().optional(),
  controller: z.string().optional(),
  handset: z.string().optional(),
  acc: z.string().optional(),
});

export function serializeSelection(selection: Selection): string {
  const params = new URLSearchParams();
  params.set("v", String(SCHEMA_VERSION));
  for (const category of SINGLE_CATEGORIES) {
    params.set(category, selection[category]);
  }
  if (selection.accessories.length > 0) {
    params.set("acc", selection.accessories.join(","));
  }
  return params.toString();
}

function invalidOptionWarning(category: OptionCategory, optionId: string): ConfigWarning {
  return {
    code: "invalid-option",
    message: `链接中的选项无效，已回退默认值：${category}=${optionId}`,
    category,
    optionId,
  };
}

function fallbackWarning(
  category: OptionCategory,
  optionId: string,
  conflicts: ReturnType<typeof findConflicts>,
): ConfigWarning {
  return {
    code: "conflict-fallback",
    message: `链接中的选项与已选配置互斥，已回退默认值：${optionId}`,
    category,
    optionId,
    conflicts,
  };
}

export function deserializeSelection(
  query: string,
  rules: CompatibilityRule[] = COMPATIBILITY_RULES,
): SelectionResult {
  const trimmed = query.startsWith("?") ? query.slice(1) : query;
  if (trimmed.trim() === "") {
    return { selection: resetSelection(), warnings: [] };
  }
  const raw: Record<string, string> = {};
  for (const [key, value] of new URLSearchParams(trimmed)) {
    raw[key] = value;
  }
  const parsed = querySchema.safeParse(raw);
  if (!parsed.success || parsed.data.v !== String(SCHEMA_VERSION)) {
    return {
      selection: resetSelection(),
      warnings: [
        {
          code: "unsupported-version",
          message: `不支持的配置链接版本，已回退默认配置（需要 v=${SCHEMA_VERSION}）`,
        },
      ],
    };
  }

  const warnings: ConfigWarning[] = [];
  let selection = resetSelection();

  for (const category of SINGLE_CATEGORIES) {
    const value = parsed.data[category];
    if (value === undefined) continue;
    if (!hasOption(OPTION_CATALOG, category, value)) {
      warnings.push(invalidOptionWarning(category, value));
      continue;
    }
    if (
      (category === "topShape" || category === "topSize") &&
      !isTopOptionAllowed(selection.frame, category, value)
    ) {
      const conflicts: ReturnType<typeof findConflicts> = [
        {
          category,
          optionId: value,
          againstCategory: "frame",
          againstOptionId: selection.frame,
          reason: `当前桌架不允许所选桌板${category === "topShape" ? "形状" : "尺寸"}：${value}`,
        },
      ];
      warnings.push(fallbackWarning(category, value, conflicts));
      continue;
    }
    const candidate = cloneSelection(selection);
    candidate[category] = value;
    if (category === "frame") {
      candidate.topShape = resolveAllowedOption(value, "topShape", candidate.topShape);
      candidate.topSize = resolveAllowedOption(value, "topSize", candidate.topSize);
    }
    const conflicts = findConflicts(candidate, rules);
    if (conflicts.length > 0) {
      warnings.push(fallbackWarning(category, value, conflicts));
      continue;
    }
    selection = candidate;
  }

  const acc = parsed.data.acc;
  if (acc !== undefined) {
    const seen = new Set<string>();
    for (const rawId of acc.split(",")) {
      const accessoryId = rawId.trim();
      if (accessoryId === "" || seen.has(accessoryId)) continue;
      seen.add(accessoryId);
      if (!hasOption(OPTION_CATALOG, "accessories", accessoryId)) {
        warnings.push(invalidOptionWarning("accessories", accessoryId));
        continue;
      }
      const candidate = cloneSelection(selection);
      candidate.accessories = [...candidate.accessories, accessoryId];
      const conflicts = findConflicts(candidate, rules);
      if (conflicts.length > 0) {
        warnings.push(fallbackWarning("accessories", accessoryId, conflicts));
        continue;
      }
      selection = candidate;
    }
  }

  return { selection, warnings };
}
