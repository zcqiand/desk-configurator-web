import type { Vec3 } from "./desk-layout";

export type CameraPreset = "iso" | "front" | "side" | "top";

export type CameraPresetConfig = {
  position: Vec3;
  target: Vec3;
};

export const CAMERA_PRESET_ORDER: CameraPreset[] = ["iso", "front", "side", "top"];

/** 视角目标高度（mm）：对准桌体中部，避免画布上方大片空白。 */
export const CAMERA_TARGET_Y = 400;

export const CAMERA_PRESETS: Record<CameraPreset, CameraPresetConfig> = {
  iso: { position: [2200, 1400, 2600], target: [0, CAMERA_TARGET_Y, 0] },
  front: { position: [0, 800, 3200], target: [0, CAMERA_TARGET_Y, 0] },
  side: { position: [3200, 800, 0], target: [0, CAMERA_TARGET_Y, 0] },
  top: { position: [0, 3200, 1], target: [0, CAMERA_TARGET_Y, 0] },
};

export function resolveCameraPreset(preset: CameraPreset): CameraPresetConfig {
  const config = CAMERA_PRESETS[preset];
  const position: Vec3 = [config.position[0], config.position[1], config.position[2]];
  const target: Vec3 = [config.target[0], config.target[1], config.target[2]];
  return { position, target };
}

export function cycleCameraPreset(current: CameraPreset): CameraPreset {
  const index = CAMERA_PRESET_ORDER.indexOf(current);
  const next = CAMERA_PRESET_ORDER[(index + 1) % CAMERA_PRESET_ORDER.length];
  return next ?? "iso";
}
