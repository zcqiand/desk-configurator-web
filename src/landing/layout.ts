/** 落地页与选配页共用的响应式布局契约（M06.F03）：移动端上下堆叠、桌面双栏；画布卡片 sticky。 */
export const LANDING_LAYOUT = {
  page: "w-full space-y-4 px-4 py-4 sm:px-6 lg:px-8",
  header: "bg-background/95 sticky top-0 z-40 border-b backdrop-blur",
  headerInner: "flex h-14 w-full items-center justify-between gap-3 px-4 sm:px-6 lg:px-8",
  footer: "border-t",
  footerInner: "flex w-full flex-col gap-2 px-4 py-6 sm:px-6 lg:px-8",
  hero: "space-y-1",
  heroTitle: "text-2xl font-bold tracking-tight sm:text-3xl",
  heroSubtitle: "text-muted-foreground text-sm sm:text-base",
  configAnchor: "scroll-mt-20 space-y-4",
  splitGrid: "grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_400px]",
  canvasCard:
    "gap-0 overflow-hidden py-0 lg:sticky lg:top-20 lg:flex lg:h-[var(--canvas-card-h,calc(100vh-6rem))] lg:flex-col",
  canvasOrder: "order-1 lg:order-none",
  panelOrder: "order-2 lg:order-none",
  summaryBar:
    "flex flex-wrap items-baseline gap-x-2 gap-y-0.5 border-b px-4 py-2 text-sm",
  canvasStage: "relative",
  canvasHeight: "h-[320px] sm:h-[460px] lg:h-auto lg:min-h-0 lg:flex-1",
  canvasOverlay:
    "pointer-events-none absolute inset-x-3 bottom-3 z-20 flex flex-wrap items-end justify-between gap-2",
  canvasOverlayGroup:
    "bg-background/90 pointer-events-auto flex flex-wrap items-center gap-0.5 rounded-lg border p-1 shadow-sm backdrop-blur",
  snapshotButton: "pointer-events-auto absolute top-3 right-3 z-20",
  dimensionOverlay:
    "bg-background absolute inset-0 z-10 flex items-center justify-center p-3",
  dimensionImage: "max-h-full max-w-full object-contain",
  specStrip: "grid grid-cols-2 gap-x-4 gap-y-2 border-t px-4 py-3 sm:grid-cols-4",
  specStripCell: "space-y-0.5",
  specStripLabel: "text-muted-foreground text-xs",
  specStripValue: "text-sm font-semibold tabular-nums",
  panel: "space-y-4",
  optionGrid: "flex flex-wrap gap-2",
  swatch: "size-4 rounded-full border",
  anchorTarget: "scroll-mt-20",
} as const;

/** 桌面端 3D 卡片粘性偏移（对应 `lg:top-20`）。 */
export const CANVAS_STICKY_TOP_PX = 80;

/** 桌面端 3D 卡片底部留白（px），不贴死视口底。 */
export const CANVAS_BOTTOM_GAP_PX = 16;

/**
 * 计算桌面端 3D 卡片高度：顶部取 max(当前顶部, 粘性偏移)，
 * 底边与视口底留出 CANVAS_BOTTOM_GAP_PX 留白且不超出。
 */
export function fitCanvasCardHeight(viewportHeight: number, cardTop: number): number {
  const top = Math.max(cardTop, CANVAS_STICKY_TOP_PX);
  return Math.max(0, Math.floor(viewportHeight - top - CANVAS_BOTTOM_GAP_PX));
}
