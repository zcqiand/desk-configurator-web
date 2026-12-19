import { describe, expect } from "vitest";
import {
  DEFAULT_LOCALE,
  LOCALES,
  htmlLang,
  isLocale,
  localePath,
  swapLocalePath,
} from "@/i18n/locales";
import { RESOURCES } from "@/i18n/resources";
import { getTranslator } from "@/i18n/translator";
import { fnTest } from "../fn";

describe("M06.F01 多语言路由与词典", () => {
  fnTest(["M06.F01"], "语言清单与路径工具：默认 zh，路径带 locale 前缀", () => {
    expect(LOCALES).toEqual(["zh", "en"]);
    expect(DEFAULT_LOCALE).toBe("zh");
    expect(isLocale("zh")).toBe(true);
    expect(isLocale("en")).toBe(true);
    expect(isLocale("de")).toBe(false);
    expect(localePath("zh")).toBe("/zh");
    expect(localePath("en", "/configure")).toBe("/en/configure");
    expect(localePath("zh", "configure")).toBe("/zh/configure");
    expect(localePath("en", "/")).toBe("/en");
    expect(htmlLang("zh")).toBe("zh-CN");
    expect(htmlLang("en")).toBe("en-US");
  });

  fnTest(["M06.F01"], "swapLocalePath 切换语言时保留子路径", () => {
    expect(swapLocalePath("/zh", "en")).toBe("/en");
    expect(swapLocalePath("/zh/configure", "en")).toBe("/en/configure");
    expect(swapLocalePath("/en/configure", "zh")).toBe("/zh/configure");
    expect(swapLocalePath("/", "en")).toBe("/en");
    expect(swapLocalePath(null, "zh")).toBe("/zh");
    expect(swapLocalePath("/configure", "en")).toBe("/en/configure");
  });

  fnTest(["M06.F01"], "i18next 翻译：中英切换与变量插值", () => {
    const tZh = getTranslator("zh");
    const tEn = getTranslator("en");
    expect(tZh("config.title")).toBe("配置项");
    expect(tEn("config.title")).toBe("Configuration");
    expect(tZh("config.travel", { min: 610, max: 1260 })).toBe("可调高度 610–1260 mm");
    expect(tEn("config.travel", { min: 610, max: 1260 })).toBe(
      "Adjustable height 610–1260 mm",
    );
    expect(tZh("toast.specOk", { filename: "a.pdf" })).toContain("a.pdf");
    expect(tZh("category.color")).toBe("桌脚颜色");
    expect(tEn("category.color")).toBe("Leg color");
    expect(tZh("category.topShape")).toBe("桌板形状");
    expect(tEn("category.topShape")).toBe("Desktop shape");
    expect(tZh("category.topSize")).toBe("桌板尺寸");
    expect(tEn("category.topSize")).toBe("Desktop size");
    expect(tZh("category.topFinish")).toBe("桌板花色");
    expect(tEn("category.topFinish")).toBe("Desktop finish");
    expect(tZh("spec.topShape")).toBe("桌板形状");
    expect(tZh("spec.topSize")).toBe("桌板尺寸");
    expect(tZh("spec.topFinish")).toBe("桌板花色");
    expect(tZh("spec.color")).toBe("桌脚颜色");
    expect(tEn("spec.color")).toBe("Leg color");
    expect(tZh("view.dimensionAlt")).toBe("2D 尺寸示意图");
    expect(tZh("detail.specs")).toBe("技术参数");
    expect(tEn("detail.specs")).toBe("Technical parameters");
    expect(tZh("detail.description")).toBe("产品描述");
    expect(tEn("detail.description")).toBe("Description");
    expect(tZh("detail.officialNote")).toContain("Kingaut 官网");
    expect(tEn("detail.officialNote")).toContain("official");
    expect(tZh("doc.note")).toContain("只输出本次选配");
    expect(tEn("doc.note")).toContain("current selection");
    expect(Object.keys(RESOURCES.zh)).toEqual(
      expect.arrayContaining([
        "hero.title",
        "footer.tagline",
        "spec.title",
        "doc.spec",
        "rfq.title",
      ]),
    );
    // 同一 locale 复用同一 translator（缓存）
    expect(getTranslator("zh")("config.title")).toBe("配置项");
  });

  fnTest(["M06.F01"], "双语字典 key 集合一致且每个值非空", () => {
    const zhKeys = Object.keys(RESOURCES.zh).sort();
    const enKeys = Object.keys(RESOURCES.en).sort();
    expect(enKeys).toEqual(zhKeys);
    expect(zhKeys.length).toBeGreaterThan(40);
    expect(
      zhKeys.some((key) => key.startsWith("steps.") || key.startsWith("highlight.")),
    ).toBe(false);
    for (const locale of LOCALES) {
      for (const [key, value] of Object.entries(RESOURCES[locale])) {
        expect(value.trim().length, `${locale}:${key}`).toBeGreaterThan(0);
      }
    }
  });
});
