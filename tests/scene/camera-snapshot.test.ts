import { describe, expect } from "vitest";
import {
  CAMERA_PRESETS,
  CAMERA_PRESET_ORDER,
  cycleCameraPreset,
  resolveCameraPreset,
} from "@/scene/camera";
import { SNAPSHOT_GL_OPTIONS, captureSnapshot } from "@/scene/snapshot";
import { fnTest } from "../fn";

describe("M02.F04 视角预设与快照", () => {
  fnTest(["M02.F04"], "四个视角预设位置互不相同且目标一致", () => {
    expect(CAMERA_PRESET_ORDER).toEqual(["iso", "front", "side", "top"]);
    const positions = CAMERA_PRESET_ORDER.map((preset) =>
      CAMERA_PRESETS[preset].position.join(","),
    );
    expect(new Set(positions).size).toBe(positions.length);
    for (const preset of CAMERA_PRESET_ORDER) {
      expect(CAMERA_PRESETS[preset].position).toHaveLength(3);
      expect(CAMERA_PRESETS[preset].target).toHaveLength(3);
      // 目标点下移到桌体中部，桌体整体上移，减少画布上方空白
      expect(CAMERA_PRESETS[preset].target).toEqual([0, 400, 0]);
    }
  });

  fnTest(["M02.F04"], "resolveCameraPreset 返回副本，不会污染常量", () => {
    const resolved = resolveCameraPreset("iso");
    expect(resolved.position).toEqual(CAMERA_PRESETS.iso.position);
    resolved.position[0] = 0;
    expect(CAMERA_PRESETS.iso.position[0]).not.toBe(0);
    expect(resolved.position).not.toBe(CAMERA_PRESETS.iso.position);
  });

  fnTest(["M02.F04"], "cycleCameraPreset 按固定顺序循环", () => {
    expect(cycleCameraPreset("iso")).toBe("front");
    expect(cycleCameraPreset("front")).toBe("side");
    expect(cycleCameraPreset("side")).toBe("top");
    expect(cycleCameraPreset("top")).toBe("iso");
  });

  fnTest(["M02.F04"], "captureSnapshot 处理空源、合法与非法 data url", () => {
    expect(captureSnapshot(null)).toBeNull();
    const valid = "data:image/png;base64,AAAA";
    expect(captureSnapshot({ toDataURL: () => valid })).toBe(valid);
    expect(
      captureSnapshot({ toDataURL: () => "data:image/jpeg;base64,AAAA" }),
    ).toBeNull();
    expect(captureSnapshot({ toDataURL: () => "" })).toBeNull();
  });

  fnTest(["M02.F04"], "快照 GL 选项锁定 preserveDrawingBuffer 为 true", () => {
    expect(SNAPSHOT_GL_OPTIONS.preserveDrawingBuffer).toBe(true);
    expect(SNAPSHOT_GL_OPTIONS.antialias).toBe(true);
  });
});
