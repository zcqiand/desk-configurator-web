/**
 * PDF 专用配色：对应 src/app/globals.css 的语义 token（react-pdf 不能直接吃 CSS 变量），
 * 集中在这一处，禁止在文档组件里散落裸色值。
 */
export const PDF_COLORS = {
  background: "#ffffff",
  foreground: "#1c1c1c",
  mutedForeground: "#6b6b6b",
  border: "#dddddd",
  surface: "#f5f5f5",
  destructive: "#b42318",
} as const;
