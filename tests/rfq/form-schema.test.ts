import { describe, expect } from "vitest";
import { DEFAULT_SELECTION } from "@/config/catalog";
import {
  PLUG_STANDARDS,
  buildRfqRequest,
  createRequestId,
  toRfqConfig,
  validateRfqForm,
} from "@/rfq/form-schema";
import { fnTest } from "../fn";

const PNG =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

describe("M04.F01 RFQ 表单校验与请求构造", () => {
  fnTest(["M04.F01"], "合法表单通过校验并 trimmed 规范化", () => {
    const result = validateRfqForm({
      email: "  buyer@example.com ",
      country: " Germany ",
      quantity: 50,
      plugStandard: "EU",
      oemBranding: "  ",
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.values).toEqual({
      email: "buyer@example.com",
      country: "Germany",
      quantity: 50,
      plugStandard: "EU",
    });
    expect("oemBranding" in result.values).toBe(false);
  });

  fnTest(["M04.F01"], "非法字段逐项报错（错误文案用 i18n key）", () => {
    const bad = validateRfqForm({
      email: "not-an-email",
      country: "A",
      quantity: 0,
      plugStandard: "XX",
    });
    expect(bad.ok).toBe(false);
    if (bad.ok) return;
    expect(bad.errors.email).toBe("rfq.err.email");
    expect(bad.errors.country).toBe("rfq.err.country");
    expect(bad.errors.quantity).toBe("rfq.err.quantity");
    expect(bad.errors.plugStandard).toBe("rfq.err.plugStandard");

    const missing = validateRfqForm({});
    expect(missing.ok).toBe(false);
    if (missing.ok) return;
    expect(Object.keys(missing.errors).sort()).toEqual(
      ["country", "email", "plugStandard", "quantity"].sort(),
    );

    expect(PLUG_STANDARDS).toEqual(["EU", "US", "UK", "AU", "CN"]);
  });

  fnTest(
    ["M04.F01"],
    "请求体与 api 契约一致：config 含桌板三项与桌脚颜色；手摇桌架电子件置 null",
    () => {
      const values = {
        email: "buyer@example.com",
        country: "Germany",
        quantity: 50,
        plugStandard: "EU" as const,
        oemBranding: "ACME",
      };
      const withSnapshot = buildRfqRequest({
        requestId: "req-12345678",
        selection: DEFAULT_SELECTION,
        buyer: values,
        snapshotDataUrl: PNG,
      });
      expect(withSnapshot).toEqual({
        requestId: "req-12345678",
        config: {
          frame: "xd04-3-2t",
          topShape: "slant-front",
          topSize: "180x80",
          topFinish: "classic-walnut",
          color: "black",
          controller: "xc01",
          handset: "xs08c",
          accessories: [],
        },
        buyer: {
          email: "buyer@example.com",
          country: "Germany",
          quantity: 50,
          plugStandard: "EU",
          oemBranding: "ACME",
        },
        snapshotDataUrl: PNG,
      });

      const noSnapshot = buildRfqRequest({
        requestId: "req-12345678",
        selection: DEFAULT_SELECTION,
        buyer: { ...values, oemBranding: undefined },
      });
      expect(noSnapshot).toEqual({
        requestId: "req-12345678",
        config: {
          frame: "xd04-3-2t",
          topShape: "slant-front",
          topSize: "180x80",
          topFinish: "classic-walnut",
          color: "black",
          controller: "xc01",
          handset: "xs08c",
          accessories: [],
        },
        buyer: {
          email: "buyer@example.com",
          country: "Germany",
          quantity: 50,
          plugStandard: "EU",
        },
      });
      expect("snapshotDataUrl" in noSnapshot).toBe(false);
      expect("oemBranding" in noSnapshot.buyer).toBe(false);

      expect(
        toRfqConfig({
          ...DEFAULT_SELECTION,
          frame: "xdsy02",
          topShape: "rounded-corner",
          topSize: "150x60",
          topFinish: "white",
          color: "gray",
        }),
      ).toEqual({
        frame: "xdsy02",
        topShape: "rounded-corner",
        topSize: "150x60",
        topFinish: "white",
        color: "gray",
        controller: null,
        handset: null,
        accessories: [],
      });
    },
  );

  fnTest(["M04.F01"], "requestId 客户端生成：rfq- 前缀、长度 ≥ 12、两次不同", () => {
    const first = createRequestId();
    const second = createRequestId();
    expect(first.startsWith("rfq-")).toBe(true);
    expect(first.length).toBeGreaterThanOrEqual(12);
    expect(first).not.toBe(second);
  });
});
