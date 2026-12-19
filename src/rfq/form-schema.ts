import { z } from "zod";
import { activeElectronics } from "@/config/rules";
import type { Selection } from "@/config/types";

export const PLUG_STANDARDS = ["EU", "US", "UK", "AU", "CN"] as const;

export type PlugStandard = (typeof PLUG_STANDARDS)[number];

export type RfqBuyer = {
  email: string;
  country: string;
  quantity: number;
  plugStandard: PlugStandard;
  oemBranding?: string;
};

export type RfqFormValues = RfqBuyer;

/** 发往 api 的配置载荷：手摇桌架时控制器/手控板为 null（api config 为宽松 record）。 */
export type RfqConfig = {
  frame: string;
  topShape: string;
  topSize: string;
  topFinish: string;
  color: string;
  controller: string | null;
  handset: string | null;
  accessories: string[];
};

export type RfqRequest = {
  requestId: string;
  configId?: string;
  config: RfqConfig;
  buyer: RfqBuyer;
  snapshotDataUrl?: string;
};

export type RfqFieldName = "email" | "country" | "quantity" | "plugStandard";

export type RfqValidationResult =
  | { ok: true; values: RfqFormValues }
  | { ok: false; errors: Partial<Record<RfqFieldName, string>> };

const formSchema = z.object({
  email: z.string().trim().email(),
  country: z.string().trim().min(2),
  quantity: z.number().int().positive(),
  plugStandard: z.enum(PLUG_STANDARDS),
  oemBranding: z.string().trim().max(80).optional(),
});

const FIELD_ERROR_KEYS: Record<RfqFieldName, string> = {
  email: "rfq.err.email",
  country: "rfq.err.country",
  quantity: "rfq.err.quantity",
  plugStandard: "rfq.err.plugStandard",
};

function isRfqFieldName(value: unknown): value is RfqFieldName {
  return (
    value === "email" ||
    value === "country" ||
    value === "quantity" ||
    value === "plugStandard"
  );
}

/** 表单校验：错误值返回 i18n key，由 UI 翻译（校验层不写死文案）。 */
export function validateRfqForm(input: unknown): RfqValidationResult {
  const parsed = formSchema.safeParse(input);
  if (parsed.success) {
    const { email, country, quantity, plugStandard, oemBranding } = parsed.data;
    const values: RfqFormValues = { email, country, quantity, plugStandard };
    if (oemBranding && oemBranding.length > 0) values.oemBranding = oemBranding;
    return { ok: true, values };
  }
  const errors: Partial<Record<RfqFieldName, string>> = {};
  for (const issue of parsed.error.issues) {
    const field = issue.path[0];
    if (isRfqFieldName(field)) errors[field] = FIELD_ERROR_KEYS[field];
  }
  return { ok: false, errors };
}

/** 配置 → RFQ 载荷配置（手摇桌架时控制器/手控板置 null）。 */
export function toRfqConfig(selection: Selection): RfqConfig {
  const electronics = activeElectronics(selection);
  return {
    frame: selection.frame,
    topShape: selection.topShape,
    topSize: selection.topSize,
    topFinish: selection.topFinish,
    color: selection.color,
    controller: electronics.controller,
    handset: electronics.handset,
    accessories: [...selection.accessories],
  };
}

export type BuildRfqRequestInput = {
  requestId: string;
  configId?: string;
  selection: Selection;
  buyer: RfqBuyer;
  snapshotDataUrl?: string;
};

/** 构造发往 api `POST /api/rfq` 的请求体（字段与 api rfqRequestSchema 对齐）。 */
export function buildRfqRequest(input: BuildRfqRequestInput): RfqRequest {
  const buyer: RfqBuyer = {
    email: input.buyer.email,
    country: input.buyer.country,
    quantity: input.buyer.quantity,
    plugStandard: input.buyer.plugStandard,
  };
  const branding = input.buyer.oemBranding?.trim();
  if (branding) buyer.oemBranding = branding;

  const request: RfqRequest = {
    requestId: input.requestId,
    config: toRfqConfig(input.selection),
    buyer,
  };
  if (input.configId) request.configId = input.configId;
  if (input.snapshotDataUrl) request.snapshotDataUrl = input.snapshotDataUrl;
  return request;
}

/** 客户端幂等键：rfq-<uuid>，重放同一键 api 不重复落库发信。 */
export function createRequestId(): string {
  return `rfq-${crypto.randomUUID()}`;
}
