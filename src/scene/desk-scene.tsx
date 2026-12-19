"use client";

import { Canvas } from "@react-three/fiber";
import type { Selection } from "@/config/types";
import type { CameraPreset } from "./camera";
import { resolveCameraPreset } from "./camera";
import { CameraRig } from "./camera-rig";
import { DeskModel } from "./desk-model";
import { SNAPSHOT_GL_OPTIONS } from "./snapshot";

type DeskSceneProps = {
  selection: Selection;
  targetHeightMm: number;
  preset: CameraPreset;
  onCanvasReady?: (canvas: HTMLCanvasElement | null) => void;
};

/**
 * 3D 画布入口。gl 选项带 preserveDrawingBuffer（快照防空白）；
 * 只做薄渲染，装配/升降/视角逻辑都在纯 TS 模块里。
 */
export function DeskScene({
  selection,
  targetHeightMm,
  preset,
  onCanvasReady,
}: DeskSceneProps) {
  const initial = resolveCameraPreset(preset);
  return (
    <Canvas
      dpr={[1, 2]}
      gl={SNAPSHOT_GL_OPTIONS}
      camera={{ position: initial.position, fov: 40, near: 10, far: 20000 }}
      onCreated={({ gl }) => {
        onCanvasReady?.(gl.domElement);
      }}
    >
      <ambientLight intensity={0.7} />
      <hemisphereLight args={["#ffffff", "#8a8f98", 0.5]} />
      <directionalLight position={[1800, 2800, 2200]} intensity={1.6} />
      <directionalLight position={[-1600, 1400, -1800]} intensity={0.5} />
      <DeskModel selection={selection} targetHeightMm={targetHeightMm} />
      <CameraRig preset={preset} />
    </Canvas>
  );
}
