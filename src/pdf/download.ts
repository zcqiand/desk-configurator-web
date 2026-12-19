import { createElement } from "react";
import type { ReactElement } from "react";
import type { DocumentProps } from "@react-pdf/renderer";
import type { Selection } from "@/config/types";
import { buildSpecSheetModel } from "./spec-sheet-model";

function triggerDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

/**
 * 规格书在前端生成（@react-pdf/renderer），不占边缘函数算力。
 * 渲染器/文档/字体注册全部动态 import，配置页首屏不加载 PDF 体积。
 */
export async function downloadSpecSheetPdf(
  selection: Selection,
  now: Date = new Date(),
): Promise<string> {
  const [{ pdf }, { SpecSheetDocument }, { registerPdfFonts }] = await Promise.all([
    import("@react-pdf/renderer"),
    import("./spec-sheet-document"),
    import("./fonts"),
  ]);
  registerPdfFonts("/");
  const model = buildSpecSheetModel(now, selection);
  const element = createElement(SpecSheetDocument, {
    model,
  }) as ReactElement<DocumentProps>;
  const blob = await pdf(element).toBlob();
  const filename = `desk-spec-sheet-${model.selectedFrameModel}-${model.generatedAt}.pdf`;
  triggerDownload(blob, filename);
  return filename;
}
