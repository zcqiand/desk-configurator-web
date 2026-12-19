export type SingleCategory =
  "frame" | "topShape" | "topSize" | "topFinish" | "color" | "controller" | "handset";
export type OptionCategory = SingleCategory | "accessories";

export type Selection = {
  frame: string;
  topShape: string;
  topSize: string;
  topFinish: string;
  color: string;
  controller: string;
  handset: string;
  accessories: string[];
};

export type WarningCode =
  | "unknown-option"
  | "conflict"
  | "invalid-option"
  | "conflict-fallback"
  | "unsupported-version";

export type Conflict = {
  category: OptionCategory;
  optionId: string;
  againstCategory: OptionCategory;
  againstOptionId: string;
  reason: string;
};

export type ConfigWarning = {
  code: WarningCode;
  message: string;
  category?: OptionCategory;
  optionId?: string;
  conflicts?: Conflict[];
};

export type SelectionResult = {
  selection: Selection;
  warnings: ConfigWarning[];
};
