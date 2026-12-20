"use client";

import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import type { Group } from "three";
import { ExtrudeGeometry, Shape } from "three";
import type { Selection } from "@/config/types";
import { buildDeskLayout } from "./desk-layout";
import type { DeskPart, PlanPoint, TopOutline } from "./desk-layout";
import { createLiftState, setLiftTarget, stepLift } from "./lift";
import type { LiftState } from "./lift";

/**
 * 单位桌面轮廓（平面 x/y ∈ [-0.5, 0.5]²，y=-0.5 为桌子前沿）。
 * 旋转后 world z = -shapeY，因此前端对应 +z。仅作可辨识的占位近似（REQ-2026-008）。
 */
function buildTopShape(outline: TopOutline): Shape {
  const shape = new Shape();
  if (outline === "rect") {
    shape.moveTo(-0.5, -0.5);
    shape.lineTo(0.5, -0.5);
    shape.lineTo(0.5, 0.5);
    shape.lineTo(-0.5, 0.5);
    shape.closePath();
    return shape;
  }
  if (outline === "slant-front") {
    shape.moveTo(-0.5, -0.22);
    shape.lineTo(0.12, -0.5);
    shape.lineTo(0.5, -0.5);
    shape.lineTo(0.5, 0.5);
    shape.lineTo(-0.5, 0.5);
    shape.closePath();
    return shape;
  }
  if (outline === "curved-front") {
    shape.moveTo(-0.5, -0.18);
    shape.quadraticCurveTo(-0.22, -0.5, 0.16, -0.5);
    shape.lineTo(0.5, -0.5);
    shape.lineTo(0.5, 0.5);
    shape.lineTo(-0.5, 0.5);
    shape.closePath();
    return shape;
  }
  if (outline === "rounded-corner") {
    const r = 0.14;
    shape.moveTo(-0.5 + r, -0.5);
    shape.lineTo(0.5 - r, -0.5);
    shape.quadraticCurveTo(0.5, -0.5, 0.5, -0.5 + r);
    shape.lineTo(0.5, 0.5 - r);
    shape.quadraticCurveTo(0.5, 0.5, 0.5 - r, 0.5);
    shape.lineTo(-0.5 + r, 0.5);
    shape.quadraticCurveTo(-0.5, 0.5, -0.5, 0.5 - r);
    shape.lineTo(-0.5, -0.5 + r);
    shape.quadraticCurveTo(-0.5, -0.5, -0.5 + r, -0.5);
    shape.closePath();
    return shape;
  }
  if (outline === "concave-front") {
    shape.moveTo(-0.5, -0.5);
    shape.quadraticCurveTo(0, -0.08, 0.5, -0.5);
    shape.lineTo(0.5, 0.5);
    shape.lineTo(-0.5, 0.5);
    shape.closePath();
    return shape;
  }
  if (outline === "concave-double") {
    shape.moveTo(-0.5, -0.5);
    shape.quadraticCurveTo(0, -0.08, 0.5, -0.5);
    shape.lineTo(0.5, 0.5);
    shape.quadraticCurveTo(0, 0.08, -0.5, 0.5);
    shape.closePath();
    return shape;
  }
  // slant-concave：前上斜 + 后凹
  shape.moveTo(-0.5, -0.22);
  shape.lineTo(0.12, -0.5);
  shape.lineTo(0.5, -0.5);
  shape.lineTo(0.5, 0.5);
  shape.quadraticCurveTo(0, 0.08, -0.5, 0.5);
  shape.closePath();
  return shape;
}

/**
 * L 形桌面轮廓：footprint 为相对包围盒中心的 mm 坐标，归一化到与 buildTopShape
 * 同一坐标系（单位框 x/y ∈ [-0.5, 0.5]，shape y = -world z）。
 */
function buildFootprintShape(
  footprint: PlanPoint[],
  widthMm: number,
  depthMm: number,
): Shape {
  const shape = new Shape();
  footprint.forEach((point, index) => {
    const sx = point.x / widthMm;
    const sy = -point.z / depthMm;
    if (index === 0) shape.moveTo(sx, sy);
    else shape.lineTo(sx, sy);
  });
  shape.closePath();
  return shape;
}

function createTopGeometry(shape: Shape): ExtrudeGeometry {
  const geometry = new ExtrudeGeometry(shape, {
    depth: 1,
    bevelEnabled: false,
    steps: 1,
    curveSegments: 12,
  });
  geometry.rotateX(-Math.PI / 2);
  geometry.translate(0, -0.5, 0);
  return geometry;
}

function PartMesh({ part }: { part: DeskPart }) {
  const isTop = part.role === "top";
  const footprint = isTop ? part.footprint : undefined;
  const outline = isTop && !footprint ? part.outline : undefined;
  const widthMm = part.size[0];
  const depthMm = part.size[2];
  const topGeometry = useMemo(() => {
    if (footprint) {
      return createTopGeometry(buildFootprintShape(footprint, widthMm, depthMm));
    }
    return outline ? createTopGeometry(buildTopShape(outline)) : null;
  }, [outline, footprint, widthMm, depthMm]);

  useEffect(
    () => () => {
      topGeometry?.dispose();
    },
    [topGeometry],
  );

  return (
    <mesh name={part.id} position={part.position} scale={part.size}>
      {topGeometry ? (
        <primitive object={topGeometry} attach="geometry" />
      ) : (
        <boxGeometry args={[1, 1, 1]} />
      )}
      <meshStandardMaterial color={part.color} roughness={0.6} metalness={0.1} />
    </mesh>
  );
}

type DeskModelProps = {
  selection: Selection;
  targetHeightMm: number;
};

/**
 * 占位 3D 装配（薄渲染层）。
 * 升降动画走 useFrame + ref 直接改 mesh 变换，不把每帧状态塞进 React state。
 */
export function DeskModel({ selection, targetHeightMm }: DeskModelProps) {
  const liftRef = useRef<LiftState>(createLiftState(selection.frame, targetHeightMm));
  const groupRef = useRef<Group>(null);
  const parts = buildDeskLayout(selection, liftRef.current.currentMm);

  useEffect(() => {
    liftRef.current = setLiftTarget(liftRef.current, targetHeightMm, selection.frame);
  }, [targetHeightMm, selection.frame]);

  useFrame((_state, delta) => {
    const next = stepLift(liftRef.current, delta);
    if (next.currentMm === liftRef.current.currentMm) return;
    liftRef.current = next;
    const layout = buildDeskLayout(selection, next.currentMm);
    const byId = new Map(layout.map((part) => [part.id, part]));
    const group = groupRef.current;
    if (!group) return;
    for (const child of group.children) {
      const part = byId.get(child.name);
      if (!part) continue;
      child.position.set(part.position[0], part.position[1], part.position[2]);
      child.scale.set(part.size[0], part.size[1], part.size[2]);
    }
  });

  return (
    <group ref={groupRef}>
      {parts.map((part) => (
        <PartMesh key={part.id} part={part} />
      ))}
    </group>
  );
}
