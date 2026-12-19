import { describe, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { OPTION_CATALOG } from "@/config/catalog";
import { buildSpecSheetModel } from "@/pdf/spec-sheet-model";
import { PDF_FONT_FILES, PDF_FONT_FAMILY, resolvePdfFontSources } from "@/pdf/fonts";
import { CATEGORY_LABELS, OPTION_LABELS, PDF_STATIC_TEXTS } from "@/pdf/labels";
import { fnTest } from "../fn";

const PUBLIC_DIR = path.join(process.cwd(), "public");

function collectStrings(value: unknown, out: string[]): void {
  if (typeof value === "string") {
    out.push(value);
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) collectStrings(item, out);
    return;
  }
  if (value && typeof value === "object") {
    for (const entry of Object.values(value)) collectStrings(entry, out);
  }
}

function gatherAllTexts(): string[] {
  const out: string[] = [...PDF_STATIC_TEXTS];
  collectStrings(CATEGORY_LABELS, out);
  collectStrings(OPTION_LABELS, out);
  collectStrings(buildSpecSheetModel(new Date(Date.UTC(2026, 11, 19, 8, 0, 0))), out);
  collectStrings(OPTION_CATALOG.controller, out);
  collectStrings(OPTION_CATALOG.handset, out);
  const chars = new Set<string>();
  for (const text of out) {
    for (const ch of text) {
      if (ch === "\n" || ch === "\r" || ch === "\t") continue;
      chars.add(ch);
    }
  }
  return [...chars];
}

describe("M05.F02 规格书中文字体子集", () => {
  fnTest(["M05.F02"], "子集字体存在且为子集体积（非完整字库）", () => {
    for (const rel of [PDF_FONT_FILES.regular, PDF_FONT_FILES.bold]) {
      const file = path.join(PUBLIC_DIR, rel);
      expect(fs.existsSync(file), rel).toBe(true);
      const size = fs.statSync(file).size;
      expect(size, rel).toBeGreaterThan(10_000);
      expect(size, rel).toBeLessThan(2_000_000);
    }
    expect(PDF_FONT_FAMILY).toBe("NotoSansSC");
  });

  fnTest(["M05.F02"], "字体 src 解析：浏览器根路径与本地 public 目录", () => {
    expect(resolvePdfFontSources("/")).toEqual({
      regular: "/fonts/NotoSansSC-Regular.ttf",
      bold: "/fonts/NotoSansSC-Bold.ttf",
    });
    expect(resolvePdfFontSources("/app/")).toEqual({
      regular: "/app/fonts/NotoSansSC-Regular.ttf",
      bold: "/app/fonts/NotoSansSC-Bold.ttf",
    });
    const local = resolvePdfFontSources("C:/repo/public");
    expect(local.regular).toBe("C:/repo/public/fonts/NotoSansSC-Regular.ttf");
  });

  fnTest(
    ["M05.F02"],
    "PDF 全部文案字符（含中文/拉丁/符号）在子集字体中均有字形，无豆腐块",
    async () => {
      // fontkit 双包导出：node 才有的 openSync 类型不在 browser index.d.ts 里，按 node API 收窄
      const fontkit = (await import("fontkit")) as unknown as {
        openSync: (filename: string) => {
          layout: (text: string) => { glyphs: { id: number }[] };
        };
      };
      const chars = gatherAllTexts();
      const cjkCount = chars.filter((ch) => ch >= "\u4e00" && ch <= "\u9fff").length;
      expect(cjkCount).toBeGreaterThan(40);
      for (const rel of [PDF_FONT_FILES.regular, PDF_FONT_FILES.bold]) {
        const font = fontkit.openSync(path.join(PUBLIC_DIR, rel));
        const missing: string[] = [];
        for (const ch of chars) {
          const run = font.layout(ch);
          const glyphId = run.glyphs[0]?.id ?? 0;
          if (glyphId === 0) missing.push(ch);
        }
        expect(missing.join(""), rel).toBe("");
      }
    },
  );
});
