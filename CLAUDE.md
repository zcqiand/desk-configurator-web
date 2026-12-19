# CLAUDE.md — 升降桌 3D 选配询盘站（前端）

> 书稿配套仓 + harness 门禁仓双身份。入口，不是手册。L0 门强制上限 60 行。
> 本仓为《（书稿信息待补）》案例（待补）（升降桌 3D 选配询盘站（前端））的可运行配套工程，是书稿代码块的 **source of truth**。

## 1. 项目定位

升降桌 3D 选配询盘站（前端）（`desk-configurator-web`，技术栈 `nextjs`）。一句话定位见 README.md。

## 2. 铁律

- **TDD**：每个模块先写失败测试 → 跑确认失败 → 实现 → 跑确认绿 → commit
- **版本钉死**：依赖与 `version-lock.json` 的 `version_lock` 一致；不引入 lock 外的库
- **tag 即放行**：全量回归绿后打 `v<MAJOR>.<MINOR>.<PATCH>-<YYYYMMDD>`（如 `v0.3.54-20260826`）
- **mock-friendly**：安装 + 测试必须在无 Key、无 Docker、无网下全绿
- **功能清单是锚点**：改 `docs/functions/function-tree.md` 走 `/tree-change` 提案，由人批准；
  改功能与改功能清单必须同一个 commit；废弃只改状态，编号永不复用；禁止给 skip 的测试挂功能 ID

- 禁止使用 any 与 @ts-ignore（除非附 ADR 说明）
- 禁止 class 组件；一律函数组件 + Hooks，需要状态/事件的组件首行加 'use client'
- 禁止 client 组件内联 fetch / 直连数据库；数据获取走 server action 或 src/app/api/ 的 route handler
- 禁止在 server component 里使用 useState / useEffect / window / document；它们必须在 client 组件里
- 禁止把 src/db/index.ts 打包进 client bundle；该模块顶部加 'server-only'
- 禁止内联样式对象承载布局；布局用 Tailwind 类
- 禁止手写按钮/输入/表格/弹窗的样式类；一律用 src/components/ui/ 原语
- 禁止各功能页各写标题栏/分页/空态；用 src/components/app/ 复合原语
- 禁止裸颜色（bg-[#..] / 原始 hex）；只用 globals.css 里的语义 token（bg-primary / text-muted-foreground 等）
- 禁止用 window.confirm / window.alert；危险操作走 ConfirmDialog，反馈走 sonner
- npm 依赖一律走 registry.npmmirror.com
- 禁止 localStorage 直接散落在组件中；统一走 src/store/
- 禁止直接修改 .next/ 下的类型文件；改完 server action / route handler 后跑 `next dev` 让它重新生成
- 禁止修改 src/db/schema.ts 后手动编辑 drizzle/ 下的 SQL；改完跑 `npx drizzle-kit generate` 让它生成迁移

## 3. 技术栈与版本（钉死于 version-lock.json）

Next.js 15 (App Router) + TypeScript + Vitest + Tailwind v4 + shadcn/ui + Drizzle ORM (SQLite)。明细见 `version-lock.json` 与 README.md 技术栈表。

门禁命令见 `.harness/stack.json`。**不要改它来让门变松。**

## 4. 验收

- 在 **suite 根目录** 跑 `python scripts/gate.py -p desk-configurator-web`；exit 0 才算完成
- 本地命令见 README.md「快速开始」

## 5. 指向别处

- 功能清单（唯一锚点） → `docs/functions/function-tree.md`
- 需求 → 任务 → 功能影响 → `docs/requirements/`
- 流程/设计 与功能对齐 → `docs/design/`（人评审，机器只查引用）
- 决策背景 → `docs/adr/`；编码细则 → `docs/conventions/`（不进主上下文）
- 待办与迭代方向 → `PLAN.md`；版本变更 → `CHANGELOG.md`

## 6. 工作循环

0. **开工前分诊**：先过 `using-skills`，把激活 skill 的清单落成 todo。
   顺序：规格(brainstorming)→计划(writing-plans)→测试先红(red-first)→实现(executing-plans)
1. 读 `.state/session.json` 恢复上下文
2. 最小改动
3. 跑 `python scripts/gate.py -p desk-configurator-web`；exit 1 回到第 2 步；exit 2 停下问人
4. `/handoff` 更新 `.state/session.json`
