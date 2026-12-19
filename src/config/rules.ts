import {
  COMPATIBILITY_RULES,
  DEFAULT_SELECTION,
  OPTION_CATALOG,
  OPTION_CATEGORIES,
  SINGLE_CATEGORIES,
} from "./catalog";
import type { CompatibilityRule, FrameOption, OptionCatalog, OptionRef } from "./catalog";
import {
  FRAME_TOP_SHAPE_MAP,
  FRAME_TOP_SIZE_MAP,
  allowedTopShapes,
  allowedTopSizes,
  resolveAllowedOption,
} from "./frame-mapping";
import type {
  ConfigWarning,
  Conflict,
  OptionCategory,
  Selection,
  SelectionResult,
  SingleCategory,
} from "./types";

export function cloneSelection(selection: Selection): Selection {
  return { ...selection, accessories: [...selection.accessories] };
}

export function hasOption(
  catalog: OptionCatalog,
  category: OptionCategory,
  optionId: string,
): boolean {
  return catalog[category].some((option) => option.id === optionId);
}

/** 取桌架选项；未知 id 直接抛错（不静默回落）。 */
export function getFrameOption(
  frameId: string,
  catalog: OptionCatalog = OPTION_CATALOG,
): FrameOption {
  const found = catalog.frame.find((option) => option.id === frameId);
  if (!found) throw new Error(`未知桌架选项：${frameId}`);
  return found;
}

/** 手摇桌架不需要控制器/手控板。 */
export function frameNeedsElectronics(frame: FrameOption): boolean {
  return frame.drive !== "manual";
}

/**
 * 当前配置实际生效的电子件：手摇桌架时控制器与手控板视为未选（null）。
 * 摘要、WhatsApp 消息、RFQ 载荷与规格展示统一走这里。
 */
export function activeElectronics(
  selection: Selection,
  catalog: OptionCatalog = OPTION_CATALOG,
): { controller: string | null; handset: string | null } {
  const frame = getFrameOption(selection.frame, catalog);
  if (!frameNeedsElectronics(frame)) {
    return { controller: null, handset: null };
  }
  return { controller: selection.controller, handset: selection.handset };
}

function isRefSelected(selection: Selection, ref: OptionRef): boolean {
  if (ref.category === "accessories") {
    return selection.accessories.includes(ref.id);
  }
  return selection[ref.category] === ref.id;
}

export function findConflicts(
  selection: Selection,
  rules: CompatibilityRule[] = COMPATIBILITY_RULES,
): Conflict[] {
  const conflicts: Conflict[] = [];
  for (const rule of rules) {
    if (isRefSelected(selection, rule.left) && isRefSelected(selection, rule.right)) {
      conflicts.push({
        category: rule.left.category,
        optionId: rule.left.id,
        againstCategory: rule.right.category,
        againstOptionId: rule.right.id,
        reason: rule.reason,
      });
    }
  }
  return conflicts;
}

function unknownOptionWarning(category: string, optionId: string): ConfigWarning {
  const warning: ConfigWarning = {
    code: "unknown-option",
    message: `未知选项：${category}=${optionId}`,
    optionId,
  };
  if (OPTION_CATEGORIES.includes(category as OptionCategory)) {
    warning.category = category as OptionCategory;
  }
  return warning;
}

export function selectOption(
  selection: Selection,
  category: SingleCategory,
  optionId: string,
  rules: CompatibilityRule[] = COMPATIBILITY_RULES,
): SelectionResult {
  const current = cloneSelection(selection);
  if (
    !SINGLE_CATEGORIES.includes(category) ||
    !hasOption(OPTION_CATALOG, category, optionId)
  ) {
    return { selection: current, warnings: [unknownOptionWarning(category, optionId)] };
  }
  if (selection[category] === optionId) {
    return { selection: current, warnings: [] };
  }
  if (category === "topShape" || category === "topSize") {
    const allowed =
      category === "topShape"
        ? allowedTopShapes(selection.frame)
        : allowedTopSizes(selection.frame);
    if (!allowed.includes(optionId)) {
      const frame = getFrameOption(selection.frame);
      const reason =
        category === "topShape"
          ? `当前桌架（${frame.model}）不支持所选桌板形状：${optionId}`
          : `当前桌架（${frame.model}）不支持所选桌板尺寸：${optionId}`;
      return {
        selection: current,
        warnings: [
          {
            code: "conflict",
            message: reason,
            category,
            optionId,
            conflicts: [
              {
                category,
                optionId,
                againstCategory: "frame",
                againstOptionId: frame.id,
                reason,
              },
            ],
          },
        ],
      };
    }
  }
  const candidate = cloneSelection(selection);
  candidate[category] = optionId;
  if (category === "frame") {
    candidate.topShape = resolveAllowedOption(optionId, "topShape", candidate.topShape);
    candidate.topSize = resolveAllowedOption(optionId, "topSize", candidate.topSize);
  }
  const conflicts = findConflicts(candidate, rules);
  if (conflicts.length > 0) {
    return {
      selection: current,
      warnings: [
        {
          code: "conflict",
          message: conflicts.map((c) => c.reason).join("；"),
          category,
          optionId,
          conflicts,
        },
      ],
    };
  }
  return { selection: candidate, warnings: [] };
}

export function toggleAccessory(
  selection: Selection,
  accessoryId: string,
  rules: CompatibilityRule[] = COMPATIBILITY_RULES,
): SelectionResult {
  const current = cloneSelection(selection);
  if (!hasOption(OPTION_CATALOG, "accessories", accessoryId)) {
    return {
      selection: current,
      warnings: [unknownOptionWarning("accessories", accessoryId)],
    };
  }
  if (selection.accessories.includes(accessoryId)) {
    const candidate = cloneSelection(selection);
    candidate.accessories = candidate.accessories.filter((id) => id !== accessoryId);
    return { selection: candidate, warnings: [] };
  }
  const candidate = cloneSelection(selection);
  candidate.accessories = [...candidate.accessories, accessoryId];
  const conflicts = findConflicts(candidate, rules);
  if (conflicts.length > 0) {
    return {
      selection: current,
      warnings: [
        {
          code: "conflict",
          message: conflicts.map((c) => c.reason).join("；"),
          category: "accessories",
          optionId: accessoryId,
          conflicts,
        },
      ],
    };
  }
  return { selection: candidate, warnings: [] };
}

export function resetSelection(): Selection {
  return cloneSelection(DEFAULT_SELECTION);
}

export function validateCatalog(
  catalog: OptionCatalog = OPTION_CATALOG,
  rules: CompatibilityRule[] = COMPATIBILITY_RULES,
  defaultSelection: Selection = DEFAULT_SELECTION,
  shapeMap: Record<string, readonly string[]> = FRAME_TOP_SHAPE_MAP,
  sizeMap: Record<string, readonly string[]> = FRAME_TOP_SIZE_MAP,
): string[] {
  const problems: string[] = [];
  for (const category of OPTION_CATEGORIES) {
    const options = catalog[category];
    if (options.length === 0) {
      problems.push(`类别 ${category} 没有任何选项`);
      continue;
    }
    const seen = new Set<string>();
    for (const option of options) {
      if (seen.has(option.id)) {
        problems.push(`类别 ${category} 存在重复选项 id：${option.id}`);
      }
      seen.add(option.id);
    }
  }
  const seenModels = new Set<string>();
  for (const frame of catalog.frame) {
    if (seenModels.has(frame.model)) {
      problems.push(`桌架型号重复：${frame.model}`);
    }
    seenModels.add(frame.model);
    if (frame.heightRangeMm.minMm >= frame.heightRangeMm.maxMm) {
      problems.push(`桌架 ${frame.id} 的可调高度区间非法`);
    }
    if (frame.strokeMm <= 0) {
      problems.push(`桌架 ${frame.id} 的行程必须为正数`);
    }
    if (frame.maxLoadN <= 0) {
      problems.push(`桌架 ${frame.id} 的最大负荷必须为正数`);
    }
    if (!frame.drawingSrc) {
      problems.push(`桌架 ${frame.id} 缺少官网尺寸示意图`);
    }
  }
  for (const size of catalog.topSize) {
    if (size.widthMm <= 0 || size.depthMm <= 0) {
      problems.push(`桌板尺寸 ${size.id} 的宽深必须为正数`);
    }
  }
  const frameIds = new Set(catalog.frame.map((frame) => frame.id));
  const shapeIds = new Set(catalog.topShape.map((option) => option.id));
  const sizeIds = new Set(catalog.topSize.map((option) => option.id));
  const mapChecks: {
    label: string;
    map: Record<string, readonly string[]>;
    validIds: Set<string>;
  }[] = [
    { label: "桌板形状", map: shapeMap, validIds: shapeIds },
    { label: "桌板尺寸", map: sizeMap, validIds: sizeIds },
  ];
  for (const check of mapChecks) {
    for (const frame of catalog.frame) {
      const allowed = check.map[frame.id];
      if (!allowed) {
        problems.push(`桌架 ${frame.id} 缺少${check.label}映射`);
        continue;
      }
      if (allowed.length === 0) {
        problems.push(`桌架 ${frame.id} 的${check.label}映射为空`);
      }
      const seen = new Set<string>();
      for (const optionId of allowed) {
        if (seen.has(optionId)) {
          problems.push(`桌架 ${frame.id} 的${check.label}映射存在重复项：${optionId}`);
        }
        seen.add(optionId);
        if (!check.validIds.has(optionId)) {
          problems.push(
            `桌架 ${frame.id} 的${check.label}映射引用了不存在的选项：${optionId}`,
          );
        }
      }
    }
    for (const key of Object.keys(check.map)) {
      if (!frameIds.has(key)) {
        problems.push(`${check.label}映射包含未知桌架：${key}`);
      }
    }
  }
  const defaultShapes = shapeMap[defaultSelection.frame];
  if (defaultShapes && !defaultShapes.includes(defaultSelection.topShape)) {
    problems.push(`默认配置的桌板形状不被默认桌架允许：${defaultSelection.topShape}`);
  }
  const defaultSizes = sizeMap[defaultSelection.frame];
  if (defaultSizes && !defaultSizes.includes(defaultSelection.topSize)) {
    problems.push(`默认配置的桌板尺寸不被默认桌架允许：${defaultSelection.topSize}`);
  }
  for (const category of ["controller", "handset"] as const) {
    for (const option of catalog[category]) {
      const detail = option.detail;
      if (
        !detail ||
        !Array.isArray(detail.summary) ||
        !Array.isArray(detail.specs) ||
        !Array.isArray(detail.description)
      ) {
        problems.push(`类别 ${category} 的选项 ${option.id} 缺少官网详情数据`);
      }
    }
  }
  for (const rule of rules) {
    for (const ref of [rule.left, rule.right]) {
      if (!hasOption(catalog, ref.category, ref.id)) {
        problems.push(
          `兼容规则引用了不存在的选项：${ref.category}=${ref.id}（${rule.reason}）`,
        );
      }
    }
  }
  for (const category of SINGLE_CATEGORIES) {
    if (!hasOption(catalog, category, defaultSelection[category])) {
      problems.push(`默认配置的 ${category} 不在选项集中：${defaultSelection[category]}`);
    }
  }
  for (const accessoryId of defaultSelection.accessories) {
    if (!hasOption(catalog, "accessories", accessoryId)) {
      problems.push(`默认配置的配件不在选项集中：${accessoryId}`);
    }
  }
  if (findConflicts(defaultSelection, rules).length > 0) {
    problems.push("默认配置存在互斥冲突");
  }
  return problems;
}
