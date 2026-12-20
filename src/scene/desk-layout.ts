import { OPTION_CATALOG } from "@/config/catalog";
import type { FrameOption, TopSizeOption } from "@/config/catalog";
import { getFrameOption } from "@/config/rules";
import type { Selection } from "@/config/types";
import { COLOR_COLORS, FRAME_COLORS, TOP_FINISH_COLORS } from "./palette";

export type Vec3 = [number, number, number];

export type DeskPartRole =
  | "top"
  | "column"
  | "foot"
  | "pad"
  | "rail"
  | "motor"
  | "controller"
  | "handset"
  | "crank"
  | "accessory";

export type TopOutline =
  | "rect"
  | "slant-front"
  | "curved-front"
  | "rounded-corner"
  | "concave-front"
  | "concave-double"
  | "slant-concave";

/** 桌板形状选项 id → 3D 桌面轮廓（占位近似，REQ-2026-008）。 */
export const TOP_SHAPE_OUTLINES: Record<string, TopOutline> = {
  "slant-front": "slant-front",
  "curved-front": "curved-front",
  flat: "rect",
  "rounded-corner": "rounded-corner",
  "concave-front": "concave-front",
  "concave-double": "concave-double",
  "slant-concave": "slant-concave",
};

export type PlanPoint = { x: number; z: number };

export type DeskPart = {
  id: string;
  role: DeskPartRole;
  /** 盒体尺寸 [宽 x, 高 y, 深 z]，单位 mm */
  size: Vec3;
  /** 盒体中心坐标 [x, y, z]，y=0 为地面，单位 mm */
  position: Vec3;
  color: string;
  /** 桌面专属轮廓（仅 role=top）；其它部件为盒体。 */
  outline?: TopOutline;
  /**
   * 桌面平面轮廓多边形（仅三腿 L 形桌面的 role=top 使用）：
   * 相对桌面包围盒中心的 mm 坐标 [x, z]，按顶点顺序闭合；渲染时优先于 outline。
   */
  footprint?: PlanPoint[];
};

export const TOP_THICKNESS_MM = 25;
export const FOOT_HEIGHT_MM = 28;
export const FOOT_PAD_HEIGHT_MM = 6;

/** 三节伸缩立柱：下节最粗最长，上节最细最短（高度比例和为 1）。 */
export const COLUMN_STAGES = [
  { suffix: "lower", heightRatio: 0.46, widthScale: 1 },
  { suffix: "mid", heightRatio: 0.32, widthScale: 0.82 },
  { suffix: "upper", heightRatio: 0.22, widthScale: 0.66 },
] as const;

/** 两节伸缩立柱：下节最粗最长，上节最细最短（高度比例和为 1）。 */
export const COLUMN_STAGES_2 = [
  { suffix: "lower", heightRatio: 0.58, widthScale: 1 },
  { suffix: "upper", heightRatio: 0.42, widthScale: 0.82 },
] as const;

/** 三腿 L 形侧翼占位尺寸（主桌宽深取所选桌板尺寸 topSize）。 */
const THREE_LEG_RETURN = { widthMm: 700, depthMm: 1000 } as const;

const COLUMN_WIDTH_MM: Record<FrameOption["shape"], number> = {
  rectangular: 60,
  square: 70,
  round: 68,
  "i-beam": 60,
};

/** 桌架电机盒数量（仅渲染用）：手摇 0、单电机 1、双电机 2、多电机 = 腿数。 */
export function motorCountForFrame(frame: FrameOption): number {
  if (frame.drive === "manual") return 0;
  if (frame.drive === "single") return 1;
  if (frame.drive === "dual") return 2;
  return frame.legs;
}

type TopPanel = {
  id: string;
  widthMm: number;
  depthMm: number;
  x: number;
  z: number;
  footprint?: PlanPoint[];
};

type Placement = {
  topPanels: TopPanel[];
  legs: PlanPoint[];
  footMode: "perLeg" | "rails";
  mainWidthMm: number;
  mainDepthMm: number;
};

function placementFor(frame: FrameOption, topSize: TopSizeOption): Placement {
  if (frame.legs === 1) {
    const top = { widthMm: topSize.widthMm, depthMm: topSize.depthMm };
    return {
      topPanels: [{ id: "top", ...top, x: 0, z: 0 }],
      legs: [{ x: 0, z: 0 }],
      footMode: "perLeg",
      mainWidthMm: top.widthMm,
      mainDepthMm: top.depthMm,
    };
  }
  if (frame.legs === 2) {
    const top = { widthMm: topSize.widthMm, depthMm: topSize.depthMm };
    const xOffset = top.widthMm / 2 - 100;
    return {
      topPanels: [{ id: "top", ...top, x: 0, z: 0 }],
      legs: [
        { x: -xOffset, z: 0 },
        { x: xOffset, z: 0 },
      ],
      footMode: "perLeg",
      mainWidthMm: top.widthMm,
      mainDepthMm: top.depthMm,
    };
  }
  if (frame.legs === 3) {
    const main = { widthMm: topSize.widthMm, depthMm: topSize.depthMm };
    const wing = THREE_LEG_RETURN;
    const halfW = main.widthMm / 2;
    const halfD = main.depthMm / 2;
    if (frame.layout === "angle120") {
      // 120° 布局：侧翼接在主桌右侧，桌面合并为单一宽体 L 形板（footprint 为并集轮廓）
      const wingX = halfW + wing.widthMm / 2;
      const wingZ = -150;
      const wingMinZ = wingZ - wing.depthMm / 2;
      const wingMaxZ = wingZ + wing.depthMm / 2;
      const minZ = Math.min(-halfD, wingMinZ);
      const maxZ = Math.max(halfD, wingMaxZ);
      const centerX = wing.widthMm / 2;
      const centerZ = (minZ + maxZ) / 2;
      const rel = (x: number, z: number): PlanPoint => ({
        x: x - centerX,
        z: z - centerZ,
      });
      const junctionX = halfW;
      const footprint: PlanPoint[] = [
        rel(-halfW, -halfD),
        rel(junctionX, -halfD),
        rel(junctionX, wingMinZ),
        rel(junctionX + wing.widthMm, wingMinZ),
        rel(junctionX + wing.widthMm, wingMaxZ),
        rel(junctionX, wingMaxZ),
        rel(junctionX, halfD),
        rel(-halfW, halfD),
      ];
      return {
        topPanels: [
          {
            id: "top",
            widthMm: main.widthMm + wing.widthMm,
            depthMm: maxZ - minZ,
            x: centerX,
            z: centerZ,
            footprint,
          },
        ],
        legs: [
          { x: -(halfW - 100), z: 0 },
          { x: halfW - 100, z: 0 },
          { x: wingX, z: -450 },
        ],
        footMode: "perLeg",
        mainWidthMm: main.widthMm,
        mainDepthMm: main.depthMm,
      };
    }
    // 90° 布局：侧翼从主桌右后方折出（L 形），桌面合并为单一 L 形板（包围盒 = 主桌 + 侧翼）
    const returnX = halfW - wing.widthMm / 2;
    const returnZ = -(halfD + wing.depthMm / 2);
    const centerZ = -wing.depthMm / 2;
    const mainMaxZ = wing.depthMm / 2 + halfD;
    const mainMinZ = wing.depthMm / 2 - halfD;
    const wingMinZ = -wing.depthMm / 2 - halfD;
    const footprint: PlanPoint[] = [
      { x: -halfW, z: mainMaxZ },
      { x: halfW, z: mainMaxZ },
      { x: halfW, z: wingMinZ },
      { x: halfW - wing.widthMm, z: wingMinZ },
      { x: halfW - wing.widthMm, z: mainMinZ },
      { x: -halfW, z: mainMinZ },
    ];
    return {
      topPanels: [
        {
          id: "top",
          widthMm: main.widthMm,
          depthMm: main.depthMm + wing.depthMm,
          x: 0,
          z: centerZ,
          footprint,
        },
      ],
      legs: [
        { x: -(halfW - 100), z: 0 },
        { x: halfW - 100, z: 0 },
        { x: returnX, z: returnZ - wing.depthMm / 2 + 120 },
      ],
      footMode: "perLeg",
      mainWidthMm: main.widthMm,
      mainDepthMm: main.depthMm,
    };
  }
  const top = { widthMm: topSize.widthMm, depthMm: topSize.depthMm };
  const xOffset = top.widthMm / 2 - 120;
  const zOffset = top.depthMm / 2 - 100;
  return {
    topPanels: [{ id: "top", ...top, x: 0, z: 0 }],
    legs: [
      { x: -xOffset, z: -zOffset },
      { x: -xOffset, z: zOffset },
      { x: xOffset, z: -zOffset },
      { x: xOffset, z: zOffset },
    ],
    footMode: "rails",
    mainWidthMm: top.widthMm,
    mainDepthMm: top.depthMm,
  };
}

function findFrame(selection: Selection): FrameOption {
  const fromCatalog = OPTION_CATALOG.frame.find((item) => item.id === selection.frame);
  if (!fromCatalog) {
    throw new Error(`未知桌架选项：${selection.frame}`);
  }
  return getFrameOption(selection.frame);
}

/**
 * 程序化占位装配：由配置 + 当前桌面高度算出全部部件几何与颜色。
 * 纯函数，不依赖 DOM/three；接管 R3F 薄渲染层与未来 glb 资产（按 manifest 节点名替换）。
 */
export function buildDeskLayout(selection: Selection, heightMm: number): DeskPart[] {
  const frame = findFrame(selection);
  const frameColor = COLOR_COLORS[selection.color];
  if (!frameColor) throw new Error(`未知桌脚颜色选项：${selection.color}`);
  const topSize = OPTION_CATALOG.topSize.find((item) => item.id === selection.topSize);
  if (!topSize) throw new Error(`未知桌板尺寸选项：${selection.topSize}`);
  const topOutline = TOP_SHAPE_OUTLINES[selection.topShape];
  if (!topOutline) throw new Error(`未知桌板形状选项：${selection.topShape}`);
  const topColor = TOP_FINISH_COLORS[selection.topFinish];
  if (!topColor) throw new Error(`未知桌板花色选项：${selection.topFinish}`);

  const columnHeight = heightMm - TOP_THICKNESS_MM - FOOT_HEIGHT_MM - FOOT_PAD_HEIGHT_MM;
  if (columnHeight <= 0) throw new Error(`高度不足以放置桌架：${heightMm}`);

  const columnWidth = COLUMN_WIDTH_MM[frame.shape];
  const plan = placementFor(frame, topSize);
  const parts: DeskPart[] = [];
  const topUnderY = heightMm - TOP_THICKNESS_MM;
  const columnBaseY = FOOT_PAD_HEIGHT_MM + FOOT_HEIGHT_MM;

  for (const panel of plan.topPanels) {
    parts.push({
      id: panel.id,
      role: "top",
      size: [panel.widthMm, TOP_THICKNESS_MM, panel.depthMm],
      position: [panel.x, heightMm - TOP_THICKNESS_MM / 2, panel.z],
      color: topColor,
      outline: topOutline,
      ...(panel.footprint ? { footprint: panel.footprint } : {}),
    });
  }

  const footDepth = plan.mainDepthMm * 0.86;
  const footWidth = columnWidth + 45;
  const addFoot = (id: string, x: number, z: number) => {
    parts.push({
      id,
      role: "foot",
      size: [footWidth, FOOT_HEIGHT_MM, footDepth],
      position: [x, FOOT_PAD_HEIGHT_MM + FOOT_HEIGHT_MM / 2, z],
      color: frameColor,
    });
    const padZ = footDepth / 2 - 55;
    for (const sign of [1, -1]) {
      parts.push({
        id: `${id}-pad-${sign > 0 ? "front" : "back"}`,
        role: "pad",
        size: [44, FOOT_PAD_HEIGHT_MM, 44],
        position: [x, FOOT_PAD_HEIGHT_MM / 2, z + sign * padZ],
        color: FRAME_COLORS.pad,
      });
    }
  };

  if (plan.footMode === "rails") {
    const railSides = new Map<number, string>();
    for (const leg of plan.legs) {
      if (!railSides.has(leg.x)) {
        railSides.set(leg.x, leg.x < 0 ? "foot-left" : "foot-right");
      }
    }
    for (const [x, id] of railSides) {
      addFoot(id, x, 0);
    }
  }

  const columnStages = frame.columns === 2 ? COLUMN_STAGES_2 : COLUMN_STAGES;

  plan.legs.forEach((leg, index) => {
    const suffix = `${index + 1}`;
    let cursorY = columnBaseY;
    for (const stage of columnStages) {
      const stageHeight = columnHeight * stage.heightRatio;
      const stageWidth = columnWidth * stage.widthScale;
      parts.push({
        id: `column-${suffix}-${stage.suffix}`,
        role: "column",
        size: [stageWidth, stageHeight, stageWidth],
        position: [leg.x, cursorY + stageHeight / 2, leg.z],
        color: frameColor,
      });
      cursorY += stageHeight;
    }
    if (plan.footMode === "perLeg") {
      addFoot(`foot-${suffix}`, leg.x, leg.z);
    }
  });

  if (plan.legs.length >= 2) {
    const spanLegs = frame.legs === 3 ? plan.legs.slice(0, 2) : plan.legs;
    const xs = spanLegs.map((leg) => leg.x);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const spanX = maxX - minX;
    if (spanX > 0) {
      parts.push({
        id: "crossbar",
        role: "rail",
        size: [spanX, 55, 70],
        position: [(minX + maxX) / 2, topUnderY - 40, 0],
        color: frameColor,
      });
    }
  }

  plan.legs.forEach((leg, index) => {
    parts.push({
      id: `top-rail-${index + 1}`,
      role: "rail",
      size: [columnWidth * 0.8, 40, plan.mainDepthMm * 0.72],
      position: [leg.x, topUnderY - 24, leg.z],
      color: frameColor,
    });
  });

  const motorCount = motorCountForFrame(frame);
  for (let index = 0; index < motorCount; index += 1) {
    const anchor =
      motorCount === 1 && plan.legs.length > 1
        ? { x: 0, z: 0 }
        : (plan.legs[index] ?? { x: 0, z: 0 });
    const inward = anchor.x > 0 ? -1 : anchor.x < 0 ? 1 : 0;
    const motorX =
      motorCount > 1 && plan.legs.length > 1
        ? anchor.x + inward * (columnWidth / 2 + 70)
        : anchor.x;
    parts.push({
      id: `motor-${index + 1}`,
      role: "motor",
      size: [170, 75, 95],
      position: [motorX, topUnderY - 45, anchor.z],
      color: FRAME_COLORS.motor,
    });
  }

  if (frame.drive === "manual") {
    const rightLeg = plan.legs[plan.legs.length - 1] ?? { x: 0, z: 0 };
    parts.push({
      id: "crank",
      role: "crank",
      size: [20, 20, 180],
      position: [rightLeg.x + columnWidth / 2 + 80, topUnderY - 90, rightLeg.z],
      color: FRAME_COLORS.crank,
    });
  } else {
    parts.push({
      id: "controller",
      role: "controller",
      size: [200, 55, 110],
      position: [0, topUnderY - 105, plan.mainDepthMm / 2 - 140],
      color: FRAME_COLORS.controller,
    });
    parts.push({
      id: "handset",
      role: "handset",
      size: [150, 18, 55],
      position: [plan.mainWidthMm / 2 - 110, topUnderY - 12, plan.mainDepthMm / 2 - 60],
      color: FRAME_COLORS.handset,
    });
  }

  if (selection.accessories.includes("cable-tray")) {
    parts.push({
      id: "accessory-cable-tray",
      role: "accessory",
      size: [plan.mainWidthMm * 0.7, 45, 120],
      position: [0, heightMm - TOP_THICKNESS_MM - 90, -plan.mainDepthMm / 2 + 110],
      color: FRAME_COLORS.cableTray,
    });
  }

  if (selection.accessories.includes("cpu-holder")) {
    parts.push({
      id: "accessory-cpu-holder",
      role: "accessory",
      size: [120, 380, 220],
      position: [plan.mainWidthMm / 2 - 280, heightMm - TOP_THICKNESS_MM - 190, 0],
      color: FRAME_COLORS.cpuHolder,
    });
  }

  if (selection.accessories.includes("cable-snake")) {
    const snakeHeight = Math.min(columnHeight * 0.6, 520);
    const anchor = plan.legs[plan.legs.length - 1] ?? { x: 0, z: 0 };
    parts.push({
      id: "accessory-cable-snake",
      role: "accessory",
      size: [60, snakeHeight, 60],
      position: [
        anchor.x + columnWidth / 2 + 70,
        heightMm - TOP_THICKNESS_MM - snakeHeight / 2,
        anchor.z,
      ],
      color: FRAME_COLORS.cableSnake,
    });
  }

  return parts;
}
