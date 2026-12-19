import { describe, expect } from "vitest";
import {
  CANVAS_BOTTOM_GAP_PX,
  CANVAS_STICKY_TOP_PX,
  LANDING_LAYOUT,
  fitCanvasCardHeight,
} from "@/landing/layout";
import { fnTest } from "../fn";

describe("M06.F03 响应式双栏布局", () => {
  fnTest(["M06.F03"], "桌面双栏 / 移动端上下堆叠且 3D 画布在首屏", () => {
    expect(LANDING_LAYOUT.splitGrid).toContain("grid");
    expect(LANDING_LAYOUT.splitGrid).toContain("items-start");
    expect(LANDING_LAYOUT.splitGrid).toContain("lg:grid-cols-[minmax(0,1fr)_400px]");
    expect(LANDING_LAYOUT.canvasHeight).toContain("h-[320px]");
    expect(LANDING_LAYOUT.canvasHeight).toContain("sm:h-[460px]");
    expect(LANDING_LAYOUT.canvasHeight).toContain("lg:flex-1");
    expect(LANDING_LAYOUT.canvasHeight).toContain("lg:min-h-0");
    expect(LANDING_LAYOUT.canvasHeight).not.toContain("lg:h-[");
    expect(LANDING_LAYOUT.canvasOrder).toContain("order-1");
    expect(LANDING_LAYOUT.panelOrder).toContain("order-2");
    expect(LANDING_LAYOUT.page).toContain("w-full");
    expect(LANDING_LAYOUT.page).not.toContain("max-w-");
    expect(LANDING_LAYOUT.page).toContain("px-4");
  });

  fnTest(
    ["M06.F03"],
    "画布卡片 sticky 收紧 + 悬浮控件层 + 选配参数带（不含价格条）",
    () => {
      expect(LANDING_LAYOUT.canvasCard).toContain("py-0");
      expect(LANDING_LAYOUT.canvasCard).toContain("lg:sticky");
      expect(LANDING_LAYOUT.canvasCard).toContain("lg:top-20");
      expect(LANDING_LAYOUT.canvasCard).toContain("lg:flex");
      expect(LANDING_LAYOUT.canvasCard).toContain("lg:flex-col");
      expect(LANDING_LAYOUT.canvasCard).toContain(
        "lg:h-[var(--canvas-card-h,calc(100vh-6rem))]",
      );
      expect(LANDING_LAYOUT.canvasStage).toContain("relative");
      expect(LANDING_LAYOUT.canvasOverlay).toContain("absolute");
      expect(LANDING_LAYOUT.canvasOverlay).toContain("pointer-events-none");
      expect(LANDING_LAYOUT.canvasOverlayGroup).toContain("pointer-events-auto");
      expect(LANDING_LAYOUT.snapshotButton).toContain("absolute");
      expect(LANDING_LAYOUT.dimensionOverlay).toContain("absolute");
      expect(LANDING_LAYOUT.dimensionOverlay).toContain("z-10");
      expect(LANDING_LAYOUT.dimensionImage).toContain("object-contain");
      expect(LANDING_LAYOUT.summaryBar).toContain("border-b");
      expect(LANDING_LAYOUT.specStrip).toContain("grid");
      expect(LANDING_LAYOUT).not.toHaveProperty("priceStrip");
    },
  );

  fnTest(["M06.F03"], "3D 卡片高度贴合视口底且不超出（底部留白 16px）", () => {
    expect(CANVAS_STICKY_TOP_PX).toBe(80);
    expect(CANVAS_BOTTOM_GAP_PX).toBe(16);
    expect(fitCanvasCardHeight(749, 283)).toBe(450);
    expect(fitCanvasCardHeight(749, 80)).toBe(653);
    expect(fitCanvasCardHeight(1080, 300)).toBe(764);
    expect(fitCanvasCardHeight(749, 40)).toBe(653);
    expect(fitCanvasCardHeight(200, 190)).toBe(0);
    expect(fitCanvasCardHeight(80, 283)).toBe(0);
  });

  fnTest(["M06.F03"], "页头与页脚壳层：品牌条 sticky、页脚分隔", () => {
    expect(LANDING_LAYOUT.header).toContain("sticky");
    expect(LANDING_LAYOUT.headerInner).toContain("h-14");
    expect(LANDING_LAYOUT.headerInner).toContain("w-full");
    expect(LANDING_LAYOUT.headerInner).not.toContain("max-w-");
    expect(LANDING_LAYOUT.footerInner).toContain("w-full");
    expect(LANDING_LAYOUT.footerInner).not.toContain("max-w-");
    expect(LANDING_LAYOUT.footer).toContain("border-t");
    expect(LANDING_LAYOUT.anchorTarget).toContain("scroll-mt-");
    expect(LANDING_LAYOUT).not.toHaveProperty("steps");
    expect(LANDING_LAYOUT).not.toHaveProperty("step");
    expect(LANDING_LAYOUT).not.toHaveProperty("highlightGrid");
  });
});
