"use client";

import { useStore } from "zustand";
import { createConfigStore } from "@/config/store";
import type { ConfigStoreState } from "@/config/store";

/** 全局配置 store 单例（客户端组件统一通过这里消费，避免组件里散落 localStorage/状态）。 */
export const configStore = createConfigStore();

export function useConfigState(): ConfigStoreState {
  return useStore(configStore);
}
