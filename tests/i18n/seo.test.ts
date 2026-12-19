import { describe, expect } from "vitest";
import { buildJsonLd, buildSeoMetadata } from "@/i18n/seo";
import { fnTest } from "../fn";

const ORIGIN = "https://desk.example.com";

type OgShape = { url?: string; locale?: string; siteName?: string };

describe("M06.F02 SEO 元数据与结构化数据", () => {
  fnTest(["M06.F02"], "中英 metadata：标题/描述/ canonical / hreflang / OG", () => {
    const zh = buildSeoMetadata("zh", ORIGIN);
    const en = buildSeoMetadata("en", ORIGIN);

    expect(zh.title).toBe("升降桌 3D 选配询盘站｜XR·DESK");
    expect(en.title).toBe("Height-Adjustable Desk 3D Configurator | XR·DESK");
    expect(String(zh.description)).toContain("RFQ");
    expect(String(en.description)).toContain("RFQ");
    expect(String(zh.description)).not.toContain("EXW");

    expect(zh.alternates?.canonical).toBe(`${ORIGIN}/zh`);
    expect(en.alternates?.canonical).toBe(`${ORIGIN}/en`);
    expect(zh.alternates?.languages).toEqual({
      "zh-CN": `${ORIGIN}/zh`,
      "en-US": `${ORIGIN}/en`,
      "x-default": `${ORIGIN}/zh`,
    });

    const zhOg = zh.openGraph as OgShape;
    expect(zhOg.url).toBe(`${ORIGIN}/zh`);
    expect(zhOg.locale).toBe("zh_CN");
    expect(zhOg.siteName).toBe("XR·DESK");
    const enOg = en.openGraph as OgShape;
    expect(enOg.locale).toBe("en_US");
    expect(enOg.url).toBe(`${ORIGIN}/en`);
  });

  fnTest(["M06.F02"], "origin 尾斜杠去重", () => {
    const zh = buildSeoMetadata("zh", `${ORIGIN}/`);
    expect(zh.alternates?.canonical).toBe(`${ORIGIN}/zh`);
  });

  fnTest(["M06.F02"], "JSON-LD：Organization + Product 结构化数据", () => {
    const parsed = JSON.parse(buildJsonLd("en", ORIGIN)) as {
      "@context": string;
      "@graph": { "@type": string; name?: string; url?: string }[];
    };
    expect(parsed["@context"]).toBe("https://schema.org");
    const org = parsed["@graph"].find((item) => item["@type"] === "Organization");
    const product = parsed["@graph"].find((item) => item["@type"] === "Product");
    expect(org?.name).toBe("XR·DESK");
    expect(org?.url).toBe(ORIGIN);
    expect(product?.name).toBe("Height-Adjustable Desk");
    expect(product?.url).toBe(`${ORIGIN}/en`);

    const zhProduct = (
      JSON.parse(buildJsonLd("zh", ORIGIN)) as {
        "@graph": { "@type": string; name?: string }[];
      }
    )["@graph"].find((item) => item["@type"] === "Product");
    expect(zhProduct?.name).toBe("升降桌");
  });
});
