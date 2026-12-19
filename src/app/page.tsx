import { Home } from "@/components/app/home-client";

/**
 * 列表页默认是 server component：数据从这里进，UI 状态交给子组件。
 * 任何带 useState / useEffect / 浏览器 API 的部分都必须下沉到 'use client'。
 */
export default function Page() {
  return (
    <main className="mx-auto max-w-5xl space-y-4 p-6">
      <Home />
    </main>
  );
}
