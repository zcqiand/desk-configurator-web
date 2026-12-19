import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "desk-configurator-web",
  description: "升降桌 3D 选配询盘站（前端）",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body className="bg-background text-foreground antialiased">{children}</body>
    </html>
  );
}
