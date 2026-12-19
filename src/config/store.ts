import { createStore } from "zustand/vanilla";
import { COMPATIBILITY_RULES, DEFAULT_SELECTION } from "./catalog";
import type { CompatibilityRule } from "./catalog";
import { cloneSelection, resetSelection, selectOption, toggleAccessory } from "./rules";
import { deserializeSelection } from "./url";
import type { ConfigWarning, Selection, SingleCategory } from "./types";

export type ConfigStoreState = {
  selection: Selection;
  warnings: ConfigWarning[];
  select: (category: SingleCategory, optionId: string) => void;
  toggleAccessory: (accessoryId: string) => void;
  hydrate: (query: string) => void;
  reset: () => void;
};

export function createConfigStore(
  initialSelection: Selection = DEFAULT_SELECTION,
  rules: CompatibilityRule[] = COMPATIBILITY_RULES,
) {
  return createStore<ConfigStoreState>()((set, get) => ({
    selection: cloneSelection(initialSelection),
    warnings: [],
    select: (category, optionId) => {
      const result = selectOption(get().selection, category, optionId, rules);
      set({ selection: result.selection, warnings: result.warnings });
    },
    toggleAccessory: (accessoryId) => {
      const result = toggleAccessory(get().selection, accessoryId, rules);
      set({ selection: result.selection, warnings: result.warnings });
    },
    hydrate: (query) => {
      const result = deserializeSelection(query, rules);
      set({ selection: result.selection, warnings: result.warnings });
    },
    reset: () => {
      set({ selection: resetSelection(), warnings: [] });
    },
  }));
}
