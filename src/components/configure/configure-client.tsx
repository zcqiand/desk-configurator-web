"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Camera,
  Check,
  FileText,
  MessageCircle,
  Minus,
  Plus,
  RotateCcw,
} from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/app/page-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Toaster } from "@/components/ui/sonner";
import {
  FRAME_LEGS_ORDER,
  OPTION_CATALOG,
  SINGLE_CATEGORIES,
  framesByLegs,
} from "@/config/catalog";
import { allowedTopShapes, allowedTopSizes } from "@/config/frame-mapping";
import { activeElectronics, frameNeedsElectronics, getFrameOption } from "@/config/rules";
import {
  describeSelection,
  colorSwatchClass,
  topFinishSwatchClass,
} from "@/config/summary";
import type { OptionCategory, SingleCategory } from "@/config/types";
import type { CameraPreset } from "@/scene/camera";
import { CAMERA_PRESET_ORDER } from "@/scene/camera";
import {
  DEFAULT_HEIGHT_MM,
  LIFT_STEP_MM,
  clampHeight,
  getLiftRange,
  stepHeight,
} from "@/scene/lift";
import { captureSnapshot } from "@/scene/snapshot";
import { configStore, useConfigState } from "@/store/config";
import { downloadSpecSheetPdf } from "@/pdf/download";
import { CATEGORY_LABELS, optionLabel } from "@/pdf/labels";
import { getTranslator } from "@/i18n/translator";
import type { Locale } from "@/i18n/locales";
import { fitCanvasCardHeight, LANDING_LAYOUT } from "@/landing/layout";
import { buildWhatsAppUrl } from "@/rfq/whatsapp";
import { cn } from "@/lib/utils";
import { ElectronicDetailPanel } from "./electronic-detail";
import { RfqForm } from "./rfq-form";

const DeskScene = dynamic(
  () => import("@/scene/desk-scene").then((mod) => mod.DeskScene),
  {
    ssr: false,
    loading: () => (
      <div className="text-muted-foreground flex h-full items-center justify-center text-sm">
        3D
      </div>
    ),
  },
);

const VIEW_LABEL_KEYS: Record<CameraPreset, string> = {
  iso: "view.iso",
  front: "view.front",
  side: "view.side",
  top: "view.top",
};

const DEFAULT_QUANTITY = 1;

function optionsOf(
  category: OptionCategory,
  frameId: string,
): { id: string; label: string }[] {
  const options = OPTION_CATALOG[category].map((option) => ({
    id: option.id,
    label: option.label,
  }));
  if (category === "topShape") {
    const allowed = allowedTopShapes(frameId);
    return options.filter((option) => allowed.includes(option.id));
  }
  if (category === "topSize") {
    const allowed = allowedTopSizes(frameId);
    return options.filter((option) => allowed.includes(option.id));
  }
  return options;
}

type ConfigureClientProps = {
  locale: Locale;
  whatsappPhone: string;
  siteOrigin: string;
  showHeader?: boolean;
};

export function ConfigureClient({
  locale,
  whatsappPhone,
  siteOrigin,
  showHeader = true,
}: ConfigureClientProps) {
  const t = getTranslator(locale);
  const { selection, warnings, select, toggleAccessory, reset } = useConfigState();
  const [targetHeightMm, setTargetHeightMm] = useState(DEFAULT_HEIGHT_MM);
  const [quantity, setQuantity] = useState(DEFAULT_QUANTITY);
  const [preset, setPreset] = useState<CameraPreset>("iso");
  const [pdfBusy, setPdfBusy] = useState(false);
  const [, setRfqId] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const canvasCardRef = useRef<HTMLDivElement | null>(null);

  const range = getLiftRange(selection.frame);
  const frame = getFrameOption(selection.frame);
  const electronics = activeElectronics(selection);
  const needsElectronics = frameNeedsElectronics(frame);
  const controllerDetail =
    electronics.controller === null
      ? null
      : (OPTION_CATALOG.controller.find((option) => option.id === electronics.controller)
          ?.detail ?? null);
  const handsetDetail =
    electronics.handset === null
      ? null
      : (OPTION_CATALOG.handset.find((option) => option.id === electronics.handset)
          ?.detail ?? null);
  const noticeMessages = warnings.map((warning) => warning.message);
  const summaryText = describeSelection(selection, locale);
  const is2d = preset === "top";
  const whatsappUrl = buildWhatsAppUrl({
    phone: whatsappPhone,
    locale,
    selection,
    origin: siteOrigin,
  });

  const specStripCells = [
    {
      label: t("spec.heightRange"),
      value: `${frame.heightRangeMm.minMm}–${frame.heightRangeMm.maxMm} mm`,
    },
    {
      label: t("spec.stroke"),
      value: `${frame.strokeMm} mm`,
    },
    {
      label: t("spec.load"),
      value: `${frame.maxLoadN} N`,
    },
    {
      label: t("spec.topRange"),
      value: frame.topRangeMm ?? "—",
    },
  ];

  const handleCanvasReady = useCallback((canvas: HTMLCanvasElement | null) => {
    canvasRef.current = canvas;
  }, []);

  // 3D 卡片高度随"当前顶部到视口底"动态贴合：不超出屏幕，粘性后底边贴底。
  useEffect(() => {
    const card = canvasCardRef.current;
    if (!card) return;
    const desktop = window.matchMedia("(min-width: 1024px)");
    let frameId = 0;
    const apply = () => {
      frameId = 0;
      if (!desktop.matches) {
        card.style.removeProperty("--canvas-card-h");
        return;
      }
      const height = fitCanvasCardHeight(
        window.innerHeight,
        card.getBoundingClientRect().top,
      );
      card.style.setProperty("--canvas-card-h", `${height}px`);
    };
    const schedule = () => {
      if (frameId === 0) frameId = window.requestAnimationFrame(apply);
    };
    apply();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    desktop.addEventListener("change", schedule);
    return () => {
      if (frameId !== 0) window.cancelAnimationFrame(frameId);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      desktop.removeEventListener("change", schedule);
    };
  }, []);

  const handleSelect = (category: SingleCategory, optionId: string) => {
    select(category, optionId);
    const nextFrame = configStore.getState().selection.frame;
    setTargetHeightMm((current) => clampHeight(nextFrame, current));
  };

  const handleReset = () => {
    reset();
    setTargetHeightMm(DEFAULT_HEIGHT_MM);
    setPreset("iso");
  };

  const handleResetView = () => {
    setPreset("iso");
  };

  const handleToggle2d = () => {
    setPreset((current) => (current === "top" ? "iso" : "top"));
  };

  const handleStepHeight = (deltaMm: number) => {
    setTargetHeightMm((current) => stepHeight(selection.frame, current, deltaMm));
  };

  const handleSnapshot = () => {
    const dataUrl = captureSnapshot(canvasRef.current);
    if (!dataUrl) {
      toast.error(t("toast.snapshotFail"));
      return;
    }
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = `desk-config-${selection.frame}-${selection.color}-${Date.now()}.png`;
    link.click();
    toast.success(t("toast.snapshotOk"));
  };

  const handleSpecSheetPdf = async () => {
    setPdfBusy(true);
    try {
      const filename = await downloadSpecSheetPdf(selection, new Date());
      toast.success(t("toast.specOk", { filename }));
    } catch {
      toast.error(t("toast.specFail"));
    } finally {
      setPdfBusy(false);
    }
  };

  return (
    <div id="config" className={LANDING_LAYOUT.configAnchor}>
      {showHeader && (
        <PageHeader
          title={t("page.configureTitle")}
          description={t("page.configureDesc")}
          actions={
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="outline" size="sm">
                <a href={whatsappUrl} target="_blank" rel="noreferrer">
                  <MessageCircle />
                  {t("whatsapp.button")}
                </a>
              </Button>
              <Button variant="outline" size="sm" onClick={handleReset}>
                <RotateCcw />
                {t("config.reset")}
              </Button>
            </div>
          }
        />
      )}

      <div className={LANDING_LAYOUT.splitGrid}>
        <Card
          ref={canvasCardRef}
          className={cn(LANDING_LAYOUT.canvasCard, LANDING_LAYOUT.canvasOrder)}
        >
          <div className={LANDING_LAYOUT.summaryBar}>
            <span className="text-muted-foreground shrink-0">{t("summary.label")}</span>
            <span className="min-w-0 font-medium">{summaryText}</span>
            <Button
              variant="ghost"
              size="sm"
              className="ml-auto h-7 shrink-0 px-2"
              onClick={handleReset}
            >
              <RotateCcw />
              {t("config.reset")}
            </Button>
          </div>

          <div className={cn(LANDING_LAYOUT.canvasStage, LANDING_LAYOUT.canvasHeight)}>
            <DeskScene
              selection={selection}
              targetHeightMm={targetHeightMm}
              preset={preset}
              onCanvasReady={handleCanvasReady}
            />
            {is2d && (
              <div
                className={LANDING_LAYOUT.dimensionOverlay}
                data-testid="dimension-drawing"
              >
                <img
                  src={frame.drawingSrc}
                  alt={`${frame.model} ${t("view.dimensionAlt")}`}
                  className={LANDING_LAYOUT.dimensionImage}
                />
              </div>
            )}
            <Button
              size="sm"
              variant="outline"
              className={LANDING_LAYOUT.snapshotButton}
              onClick={handleSnapshot}
            >
              <Camera />
              {t("view.download")}
            </Button>
            <div className={LANDING_LAYOUT.canvasOverlay}>
              <div className={LANDING_LAYOUT.canvasOverlayGroup}>
                {!is2d && (
                  <>
                    {CAMERA_PRESET_ORDER.map((item) => (
                      <Button
                        key={item}
                        size="sm"
                        variant={preset === item ? "default" : "ghost"}
                        className="h-7 px-2"
                        aria-pressed={preset === item}
                        onClick={() => setPreset(item)}
                      >
                        {t(VIEW_LABEL_KEYS[item])}
                      </Button>
                    ))}
                    <Button
                      size="icon"
                      variant="ghost"
                      className="size-7"
                      aria-label={t("view.reset")}
                      title={t("view.reset")}
                      onClick={handleResetView}
                    >
                      <RotateCcw />
                    </Button>
                  </>
                )}
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 px-2"
                  aria-pressed={is2d}
                  onClick={handleToggle2d}
                >
                  {is2d ? t("view.toggle3d") : t("view.toggle2d")}
                </Button>
              </div>
              <div className={LANDING_LAYOUT.canvasOverlayGroup}>
                <Button
                  size="icon"
                  variant="ghost"
                  className="size-7"
                  aria-label={t("config.heightDown")}
                  title={t("config.heightDown")}
                  onClick={() => handleStepHeight(-LIFT_STEP_MM)}
                >
                  <Minus />
                </Button>
                <span
                  className="w-20 text-center text-sm font-medium tabular-nums"
                  title={t("config.travel", { min: range.minMm, max: range.maxMm })}
                >
                  {targetHeightMm} mm
                </span>
                <Button
                  size="icon"
                  variant="ghost"
                  className="size-7"
                  aria-label={t("config.heightUp")}
                  title={t("config.heightUp")}
                  onClick={() => handleStepHeight(LIFT_STEP_MM)}
                >
                  <Plus />
                </Button>
              </div>
            </div>
          </div>

          <div className={LANDING_LAYOUT.specStrip}>
            {specStripCells.map((cell) => (
              <div key={cell.label} className={LANDING_LAYOUT.specStripCell}>
                <p className={LANDING_LAYOUT.specStripLabel}>{cell.label}</p>
                <p className={cn(LANDING_LAYOUT.specStripValue, "break-words")}>
                  {cell.value}
                </p>
              </div>
            ))}
          </div>
        </Card>

        <div className={cn(LANDING_LAYOUT.panel, LANDING_LAYOUT.panelOrder)}>
          <Card>
            <CardHeader>
              <CardTitle>{t("config.title")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {SINGLE_CATEGORIES.map((category) => {
                const disabled =
                  (category === "controller" || category === "handset") &&
                  !needsElectronics;
                if (category === "frame") {
                  const groupFrames = framesByLegs(frame.legs);
                  return (
                    <div key={category} className="space-y-2">
                      <Label>{CATEGORY_LABELS[category][locale]}</Label>
                      <div className={LANDING_LAYOUT.optionGrid}>
                        {FRAME_LEGS_ORDER.map((legs) => {
                          const groupActive = frame.legs === legs;
                          const candidates = framesByLegs(legs);
                          const first = candidates[0];
                          if (!first) return null;
                          return (
                            <Button
                              key={legs}
                              size="sm"
                              variant={groupActive ? "default" : "outline"}
                              aria-pressed={groupActive}
                              onClick={() => {
                                if (!groupActive) {
                                  handleSelect("frame", first.id);
                                }
                              }}
                            >
                              {t(`spec.legs.${legs}`)}
                            </Button>
                          );
                        })}
                      </div>
                      <div className={LANDING_LAYOUT.optionGrid}>
                        {groupFrames.map((option) => {
                          const active = selection.frame === option.id;
                          return (
                            <Button
                              key={option.id}
                              size="sm"
                              variant={active ? "default" : "outline"}
                              aria-pressed={active}
                              onClick={() => handleSelect("frame", option.id)}
                            >
                              {optionLabel("frame", option.id)[locale]}
                            </Button>
                          );
                        })}
                      </div>
                    </div>
                  );
                }
                return (
                  <div key={category} className="space-y-2">
                    <Label>{CATEGORY_LABELS[category][locale]}</Label>
                    <div className={LANDING_LAYOUT.optionGrid}>
                      {optionsOf(category, frame.id).map((option) => {
                        const active = selection[category] === option.id;
                        return (
                          <Button
                            key={option.id}
                            size="sm"
                            variant={active ? "default" : "outline"}
                            aria-pressed={active}
                            disabled={disabled}
                            onClick={() => handleSelect(category, option.id)}
                          >
                            {(category === "color" || category === "topFinish") && (
                              <span
                                aria-hidden
                                className={cn(
                                  LANDING_LAYOUT.swatch,
                                  category === "color"
                                    ? colorSwatchClass(option.id)
                                    : topFinishSwatchClass(option.id),
                                )}
                              />
                            )}
                            {optionLabel(category, option.id)[locale]}
                          </Button>
                        );
                      })}
                    </div>
                    {category === "controller" &&
                      needsElectronics &&
                      controllerDetail && (
                        <ElectronicDetailPanel
                          detail={controllerDetail}
                          locale={locale}
                        />
                      )}
                    {category === "handset" && needsElectronics && handsetDetail && (
                      <ElectronicDetailPanel detail={handsetDetail} locale={locale} />
                    )}
                  </div>
                );
              })}

              {!needsElectronics && (
                <p className="text-muted-foreground text-xs">
                  {t("config.manualNotice")}
                </p>
              )}

              <div className="space-y-2">
                <Label>{t("config.accessories")}</Label>
                <div className={LANDING_LAYOUT.optionGrid}>
                  {optionsOf("accessories", frame.id).map((option) => {
                    const active = selection.accessories.includes(option.id);
                    return (
                      <Button
                        key={option.id}
                        size="sm"
                        variant={active ? "default" : "outline"}
                        aria-pressed={active}
                        className="w-full justify-between"
                        onClick={() => toggleAccessory(option.id)}
                      >
                        {optionLabel("accessories", option.id)[locale]}
                        {active && <Check />}
                      </Button>
                    );
                  })}
                </div>
              </div>

              {noticeMessages.length > 0 && (
                <div className="border-destructive/40 bg-destructive/5 space-y-1 rounded-md border p-3">
                  <p className="text-destructive text-sm font-medium">
                    {t("config.noticeTitle")}
                  </p>
                  <ul className="text-destructive space-y-1 text-xs">
                    {noticeMessages.map((message, index) => (
                      <li key={`${index}-${message}`}>{message}</li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>{t("doc.title")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button
                size="lg"
                variant="outline"
                className="w-full"
                disabled={pdfBusy}
                onClick={handleSpecSheetPdf}
              >
                <FileText />
                {t("doc.spec")}
              </Button>
              <p className="text-muted-foreground text-xs">{t("doc.note")}</p>
            </CardContent>
          </Card>

          <Card id="rfq" className={LANDING_LAYOUT.anchorTarget}>
            <CardHeader>
              <CardTitle>{t("rfq.title")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <RfqForm
                locale={locale}
                selection={selection}
                quantity={quantity}
                onQuantityChange={setQuantity}
                getSnapshot={() => captureSnapshot(canvasRef.current)}
                onSubmitted={setRfqId}
              />
              <Button asChild variant="outline" className="w-full">
                <a href={whatsappUrl} target="_blank" rel="noreferrer">
                  <MessageCircle />
                  {t("whatsapp.button")}
                </a>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
      <Toaster />
    </div>
  );
}
