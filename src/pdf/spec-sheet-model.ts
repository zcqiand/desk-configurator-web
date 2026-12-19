import { DEFAULT_SELECTION, OPTION_CATALOG } from "@/config/catalog";
import type { ElectronicDetail } from "@/config/catalog";
import { activeElectronics, getFrameOption } from "@/config/rules";
import type { Selection } from "@/config/types";
import {
  CATEGORY_LABELS,
  PDF_BRAND,
  PDF_LABELS,
  optionLabel,
  type Bilingual,
} from "./labels";

export type SpecSheetFrame = {
  id: string;
  model: string;
  label: Bilingual;
  heightRangeText: string;
  strokeText: string;
  speedText: string;
  frameRangeText: string;
  maxLoadText: string;
  noiseText: string;
  powerText: string;
  topRangeText: string;
};

export type SpecSheetOption = { id: string; label: Bilingual };

export type SpecSheetElectronic = {
  id: string;
  label: Bilingual;
  /** 官网详情；官网无任何参数（detail 全空）时为 null */
  detail: ElectronicDetail | null;
};

export type SpecSheetSelectionKey =
  | "frame"
  | "topShape"
  | "topSize"
  | "topFinish"
  | "color"
  | "controller"
  | "handset"
  | "accessories";

export type SpecSheetSelectionRow = {
  key: SpecSheetSelectionKey;
  label: Bilingual;
  value: Bilingual;
};

export type SpecSheetSelectedIds = {
  frame: string;
  topShape: string;
  topSize: string;
  topFinish: string;
  color: string;
  controller: string | null;
  handset: string | null;
  accessories: string[];
};

/** 规格书只输出本次选配的选项与参数（不再列全目录）。 */
export type SpecSheetModel = {
  brand: string;
  title: Bilingual;
  intro: Bilingual;
  generatedAt: string;
  selectedFrameModel: string;
  selectionRows: SpecSheetSelectionRow[];
  selectedIds: SpecSheetSelectedIds;
  frame: SpecSheetFrame;
  topShape: SpecSheetOption;
  topSize: SpecSheetOption;
  topFinish: SpecSheetOption;
  color: SpecSheetOption;
  controller: SpecSheetElectronic | null;
  handset: SpecSheetElectronic | null;
  accessories: SpecSheetOption[];
  disclaimer: Bilingual;
};

const EMPTY_VALUE = "—";

/** 统一用 UTC 日期（YYYY-MM-DD），避免时区导致日期跨天。 */
export function formatIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function hasElectronicDetail(detail: ElectronicDetail): boolean {
  return (
    detail.summary.length > 0 || detail.specs.length > 0 || detail.description.length > 0
  );
}

function electronicOption(
  category: "controller" | "handset",
  optionId: string,
): SpecSheetElectronic {
  const found = OPTION_CATALOG[category].find((option) => option.id === optionId);
  if (!found) throw new Error(`未知选项：${category}=${optionId}`);
  return {
    id: found.id,
    label: optionLabel(category, found.id),
    detail: hasElectronicDetail(found.detail) ? found.detail : null,
  };
}

function simpleOption(
  category: "topShape" | "topSize" | "topFinish" | "color",
  optionId: string,
): SpecSheetOption {
  return { id: optionId, label: optionLabel(category, optionId) };
}

function buildSelectionRows(selection: Selection): SpecSheetSelectionRow[] {
  const frame = getFrameOption(selection.frame);
  const frameLabel = optionLabel("frame", selection.frame);
  const electronics = activeElectronics(selection);
  const accessoryLabels = selection.accessories.map((id) =>
    optionLabel("accessories", id),
  );
  const accessoryValue: Bilingual =
    accessoryLabels.length === 0
      ? PDF_LABELS.noneSelected
      : {
          zh: accessoryLabels.map((label) => label.zh).join("、"),
          en: accessoryLabels.map((label) => label.en).join(", "),
        };

  return [
    {
      key: "frame",
      label: CATEGORY_LABELS.frame,
      value: {
        zh: `${frame.model} ${frameLabel.zh}`,
        en: `${frame.model} ${frameLabel.en}`,
      },
    },
    {
      key: "topShape",
      label: CATEGORY_LABELS.topShape,
      value: optionLabel("topShape", selection.topShape),
    },
    {
      key: "topSize",
      label: CATEGORY_LABELS.topSize,
      value: optionLabel("topSize", selection.topSize),
    },
    {
      key: "topFinish",
      label: CATEGORY_LABELS.topFinish,
      value: optionLabel("topFinish", selection.topFinish),
    },
    {
      key: "color",
      label: CATEGORY_LABELS.color,
      value: optionLabel("color", selection.color),
    },
    {
      key: "controller",
      label: CATEGORY_LABELS.controller,
      value:
        electronics.controller === null
          ? PDF_LABELS.manualElectronics
          : optionLabel("controller", electronics.controller),
    },
    {
      key: "handset",
      label: CATEGORY_LABELS.handset,
      value:
        electronics.handset === null
          ? PDF_LABELS.manualElectronics
          : optionLabel("handset", electronics.handset),
    },
    {
      key: "accessories",
      label: CATEGORY_LABELS.accessories,
      value: accessoryValue,
    },
  ];
}

export function buildSpecSheetModel(
  now: Date = new Date(),
  selection: Selection = DEFAULT_SELECTION,
): SpecSheetModel {
  const selectedFrame = getFrameOption(selection.frame);
  const electronics = activeElectronics(selection);
  const frame: SpecSheetFrame = {
    id: selectedFrame.id,
    model: selectedFrame.model,
    label: optionLabel("frame", selectedFrame.id),
    heightRangeText: `${selectedFrame.heightRangeMm.minMm}–${selectedFrame.heightRangeMm.maxMm} mm`,
    strokeText: `${selectedFrame.strokeMm} mm`,
    speedText:
      selectedFrame.speedMmPerS === null
        ? EMPTY_VALUE
        : `${selectedFrame.speedMmPerS} mm/s`,
    frameRangeText: selectedFrame.frameRangeMm ?? EMPTY_VALUE,
    maxLoadText: `${selectedFrame.maxLoadN} N`,
    noiseText: selectedFrame.noiseDb ?? EMPTY_VALUE,
    powerText: selectedFrame.power ?? EMPTY_VALUE,
    topRangeText: selectedFrame.topRangeMm ?? EMPTY_VALUE,
  };

  return {
    brand: PDF_BRAND,
    title: PDF_LABELS.specTitle,
    intro: PDF_LABELS.specIntro,
    generatedAt: formatIsoDate(now),
    selectedFrameModel: selectedFrame.model,
    selectionRows: buildSelectionRows(selection),
    selectedIds: {
      frame: selection.frame,
      topShape: selection.topShape,
      topSize: selection.topSize,
      topFinish: selection.topFinish,
      color: selection.color,
      controller: electronics.controller,
      handset: electronics.handset,
      accessories: [...selection.accessories],
    },
    frame,
    topShape: simpleOption("topShape", selection.topShape),
    topSize: simpleOption("topSize", selection.topSize),
    topFinish: simpleOption("topFinish", selection.topFinish),
    color: simpleOption("color", selection.color),
    controller:
      electronics.controller === null
        ? null
        : electronicOption("controller", electronics.controller),
    handset:
      electronics.handset === null
        ? null
        : electronicOption("handset", electronics.handset),
    accessories: selection.accessories.map((id) => ({
      id,
      label: optionLabel("accessories", id),
    })),
    disclaimer: PDF_LABELS.disclaimer,
  };
}
