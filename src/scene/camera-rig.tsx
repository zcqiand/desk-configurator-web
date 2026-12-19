"use client";

import { OrbitControls } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import type { ComponentRef } from "react";
import type { CameraPreset } from "./camera";
import { CAMERA_TARGET_Y, resolveCameraPreset } from "./camera";

/** 视角预设 → OrbitControls 相机位置/目标同步；自由拖拽仍由 OrbitControls 接管。 */
export function CameraRig({ preset }: { preset: CameraPreset }) {
  const camera = useThree((state) => state.camera);
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);

  useEffect(() => {
    const config = resolveCameraPreset(preset);
    camera.position.set(config.position[0], config.position[1], config.position[2]);
    const controls = controlsRef.current;
    if (controls) {
      controls.target.set(config.target[0], config.target[1], config.target[2]);
      controls.update();
    } else {
      camera.lookAt(config.target[0], config.target[1], config.target[2]);
    }
  }, [camera, preset]);

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      target={[0, CAMERA_TARGET_Y, 0]}
    />
  );
}
