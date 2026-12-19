/** 画布 GL 选项：preserveDrawingBuffer 必须为 true，否则 toDataURL 截出空白图。 */
export const SNAPSHOT_GL_OPTIONS = {
  antialias: true,
  preserveDrawingBuffer: true,
} as const;

export type SnapshotSource = {
  toDataURL: (type?: string) => string;
};

export function captureSnapshot(source: SnapshotSource | null): string | null {
  if (!source) return null;
  const dataUrl = source.toDataURL("image/png");
  if (!dataUrl.startsWith("data:image/png")) return null;
  return dataUrl;
}
