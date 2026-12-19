import { NextResponse } from "next/server";

/**
 * 存活探针：不依赖数据库/外部服务，供部署平台与冒烟脚本使用。
 * 原模板版本在模块加载时打开本地 SQLite，会导致无 data/ 目录的环境构建失败，
 * 且 SQLite 文件不适用于边缘部署，故改为无副作用探针。
 */
export async function GET() {
  return NextResponse.json({ ok: true });
}
