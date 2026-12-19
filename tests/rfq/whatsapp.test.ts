import { describe, expect } from "vitest";
import { DEFAULT_SELECTION } from "@/config/catalog";
import { buildWhatsAppMessage, buildWhatsAppUrl, normalizePhone } from "@/rfq/whatsapp";
import type { Locale } from "@/i18n/locales";
import { fnTest } from "../fn";

const ORIGIN = "https://desk.example.com";

function decodeText(url: string): string {
  const marker = "?text=";
  const index = url.indexOf(marker);
  expect(index).toBeGreaterThan(0);
  return decodeURIComponent(url.slice(index + marker.length));
}

describe("M04.F02 WhatsApp 一键带参", () => {
  fnTest(
    ["M04.F02"],
    "中文：wa.me 链接含手机号与预填配置消息（含桌板三项与桌脚颜色）",
    () => {
      const url = buildWhatsAppUrl({
        phone: "+86 138-0000-0000",
        locale: "zh",
        selection: { ...DEFAULT_SELECTION, accessories: ["cable-tray"] },
        origin: ORIGIN,
      });
      expect(url.startsWith("https://wa.me/8613800000000?text=")).toBe(true);
      const text = decodeText(url);
      expect(text).toContain("您好，我想咨询这款升降桌的报价：");
      expect(text).toContain("两腿三节双电机矩形桌架");
      expect(text).toContain("桌板形状: 四方前上斜");
      expect(text).toContain("桌板尺寸: 180 × 80 cm");
      expect(text).toContain("桌板花色: 典雅胡桃木");
      expect(text).toContain("桌脚颜色: 黑色");
      expect(text).toContain("XC01");
      expect(text).toContain("XS08C");
      expect(text).toContain("线槽");
      expect(text).toContain("配置链接");
      expect(text).toContain(`${ORIGIN}/zh/configure?v=1`);
      expect(text).toContain("frame=xd04-3-2t");
      expect(text).toContain("topShape=slant-front");
      expect(text).toContain("topSize=180x80");
      expect(text).toContain("topFinish=classic-walnut");
      expect(text).toContain("color=black");
    },
  );

  fnTest(["M04.F02"], "英文：文案与链接路径随 locale 切换", () => {
    const url = buildWhatsAppUrl({
      phone: "8613800000000",
      locale: "en" satisfies Locale,
      selection: DEFAULT_SELECTION,
      origin: ORIGIN,
    });
    const text = decodeText(url);
    expect(text).toContain(
      "Hello, I would like a quote for this height-adjustable desk:",
    );
    expect(text).toContain("Dual-motor 3-stage 2-leg rectangular frame");
    expect(text).toContain("Desktop shape: Beveled front");
    expect(text).toContain("Desktop size: 180 × 80 cm");
    expect(text).toContain("Desktop finish: Classic Walnut");
    expect(text).toContain("Leg color: Black");
    expect(text).toContain("Configuration link");
    expect(text).toContain(`${ORIGIN}/en/configure?v=1`);
  });

  fnTest(["M04.F02"], "手摇桌架消息省略控制器与手控板两行", () => {
    const message = buildWhatsAppMessage({
      locale: "zh",
      selection: { ...DEFAULT_SELECTION, frame: "xdsy02" },
      origin: ORIGIN,
    });
    expect(message).toContain("两腿两节手摇矩形桌架");
    expect(message).toContain("桌板形状");
    expect(message).not.toContain("控制器");
    expect(message).not.toContain("手控板");
    expect(message).not.toContain("XS08C");
  });

  fnTest(["M04.F02"], "手机号规范化与非法手机号", () => {
    expect(normalizePhone("+86 138-0000-0000")).toBe("8613800000000");
    expect(normalizePhone("8613800000000")).toBe("8613800000000");
    expect(() => normalizePhone("12345")).toThrow();
    expect(() =>
      buildWhatsAppUrl({
        phone: "abc",
        locale: "zh",
        selection: DEFAULT_SELECTION,
        origin: ORIGIN,
      }),
    ).toThrow();
  });

  fnTest(
    ["M04.F02"],
    "消息体不含未编码换行/中文（URL 通过 encodeURIComponent 编码）",
    () => {
      const message = buildWhatsAppMessage({
        locale: "zh",
        selection: DEFAULT_SELECTION,
        origin: ORIGIN,
      });
      expect(message).toContain("\n");
      const url = buildWhatsAppUrl({
        phone: "8613800000000",
        locale: "zh",
        selection: DEFAULT_SELECTION,
        origin: ORIGIN,
      });
      expect(url).not.toContain("\n");
      expect(url).not.toMatch(/[\u4e00-\u9fff]/);
    },
  );
});
