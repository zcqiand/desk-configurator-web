import { describe, expect } from "vitest";
import path from "node:path";
import { createElement } from "react";
import type { ReactElement } from "react";
import { renderToBuffer } from "@react-pdf/renderer";
import type { DocumentProps } from "@react-pdf/renderer";
import { registerPdfFonts } from "@/pdf/fonts";
import { DEFAULT_SELECTION } from "@/config/catalog";
import { buildSpecSheetModel } from "@/pdf/spec-sheet-model";
import { SpecSheetDocument } from "@/pdf/spec-sheet-document";
import { fnTest } from "../fn";

const PUBLIC_DIR = path.join(process.cwd(), "public");

describe("M05.F02 规格书 PDF 渲染", () => {
  fnTest(
    ["M05.F02"],
    "规格书文档渲染出合法 PDF（仅本次选配、含官网详情与中文字体嵌入）",
    { timeout: 60_000 },
    async () => {
      registerPdfFonts(PUBLIC_DIR);
      const model = buildSpecSheetModel(new Date(Date.UTC(2026, 11, 19, 8, 0, 0)));
      const element = createElement(SpecSheetDocument, {
        model,
      }) as ReactElement<DocumentProps>;
      const buffer = await renderToBuffer(element);
      expect(buffer.subarray(0, 5).toString("latin1")).toBe("%PDF-");
      expect(buffer.length).toBeGreaterThan(20_000);
      expect(buffer.subarray(buffer.length - 6).toString("latin1")).toContain("%%EOF");
    },
  );

  fnTest(
    ["M05.F02"],
    "按当前选配（含配件/手摇）渲染的规格书 PDF 合法",
    { timeout: 60_000 },
    async () => {
      registerPdfFonts(PUBLIC_DIR);
      const model = buildSpecSheetModel(new Date(Date.UTC(2026, 11, 19, 8, 0, 0)), {
        ...DEFAULT_SELECTION,
        frame: "xdsy02",
        topShape: "rounded-corner",
        topSize: "150x70",
        topFinish: "white",
        color: "white",
        controller: "xc01",
        handset: "xs08c",
        accessories: ["cable-tray", "cable-snake"],
      });
      const element = createElement(SpecSheetDocument, {
        model,
      }) as ReactElement<DocumentProps>;
      const buffer = await renderToBuffer(element);
      expect(buffer.subarray(0, 5).toString("latin1")).toBe("%PDF-");
      expect(buffer.length).toBeGreaterThan(20_000);
      expect(buffer.subarray(buffer.length - 6).toString("latin1")).toContain("%%EOF");
    },
  );
});
