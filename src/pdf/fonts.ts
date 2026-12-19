import { Font } from "@react-pdf/renderer";

export const PDF_FONT_FAMILY = "NotoSansSC";

export const PDF_FONT_FILES = {
  regular: "fonts/NotoSansSC-Regular.ttf",
  bold: "fonts/NotoSansSC-Bold.ttf",
} as const;

export type PdfFontSources = { regular: string; bold: string };

/**
 * 浏览器走站点根路径（public/fonts），Node 测试传本地 public 目录绝对路径。
 */
export function resolvePdfFontSources(publicBase = "/"): PdfFontSources {
  const prefix = publicBase.replace(/\/+$/, "");
  return {
    regular: `${prefix}/${PDF_FONT_FILES.regular}`,
    bold: `${prefix}/${PDF_FONT_FILES.bold}`,
  };
}

let registeredFor: string | null = null;

/** 注册子集化 CJK 字体（Regular 400 / Bold 700）；重复调用同一 base 直接复用。 */
export function registerPdfFonts(publicBase = "/"): string {
  if (registeredFor === publicBase) return PDF_FONT_FAMILY;
  const sources = resolvePdfFontSources(publicBase);
  Font.register({
    family: PDF_FONT_FAMILY,
    fonts: [
      { src: sources.regular, fontWeight: 400 },
      { src: sources.bold, fontWeight: 700 },
    ],
  });
  registeredFor = publicBase;
  return PDF_FONT_FAMILY;
}
