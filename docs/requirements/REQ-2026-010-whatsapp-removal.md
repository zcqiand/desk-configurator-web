# REQ-2026-010 从网站移除 WhatsApp 咨询入口

| 项 | 值 |
|---|---|
| 提出人 | 用户（2026-12-20 部署对话：「whatsapp从网站移除，目前拿不到」） |
| 提出日期 | 2026-12-20 |
| 优先级 | P0（上线阻塞：web 部署预检等 WHATSAPP_PHONE） |
| 状态 | 已完成 |
| 关联 ADR | — |

## 1. 需求描述

> 原话：whatsapp从网站移除，目前拿不到

理解：网站（desk-configurator-web）不再提供 WhatsApp 咨询入口，并移除构建期强依赖：

1. 移除页头、页脚、选配页头部操作栏与 RFQ 表单下方的 WhatsApp 按钮/链接（`wa.me`）；
2. 删除 `src/rfq/whatsapp.ts` 与 `tests/rfq/whatsapp.test.ts`，清理 `whatsapp.*` 中英词条；
3. 页面不再读取 `WHATSAPP_PHONE`（`/`、`/configure` 与 layout 的 `requireEnv("WHATSAPP_PHONE")` 全部移除）；
4. GitHub Actions `deploy-web` 预检 / env / `wrangler secret put` 移除 `WHATSAPP_PHONE`；`.env.example` 与部署手册同步；
5. 功能清单 `M04.F02`（WhatsApp 一键带参）随之废弃（tree-change 提案待批准）。

### 澄清记录

| 疑问 | 澄清结论 | 澄清人 | 日期 |
|---|---|---|---|
| 以后有号码了要恢复吗？ | 本期不做；恢复时从 git 历史回捞（REQ-2026-005 实现） | 用户 | 2026-12-20 |
| 其他通知渠道？ | RFQ 提交后的销售通知走 api 仓 QQ 机器人（REQ-2026-002@desk-configurator-api），前端无需配置 | 部署上下文 | 2026-12-20 |

## 2. 验收标准

| 编号 | 场景（给定） | 操作（当） | 预期（则） |
|---|---|---|---|
| AC-1 | 无 `WHATSAPP_PHONE` 环境变量 | 构建并渲染 `/zh`、`/en`、`/zh/configure`、`/en/configure` | 不抛 ConfigError；页面正常 |
| AC-2 | 任意页面 | 检查 DOM 与源码 | 不存在 WhatsApp 按钮、`wa.me` 链接或 `whatsapp.*` 文案 |
| AC-3 | 仓库 | 全局搜索 `WHATSAPP_PHONE` / `buildWhatsAppUrl` | src/tests/workflow/.env.example 零命中 |
| AC-4 | 部署工作流 | 预检通过并部署 | 无需 `WHATSAPP_PHONE` Variable；冒烟 `GET /api/health` 成功 |

## 3. 任务拆解

| 任务 ID | 任务描述 | 类型 | 负责人 | 预估 | 状态 |
|---|---|---|---|---|---|
| T-1 | 移除页面/组件 WhatsApp 入口与 props，清理词条与 `src/rfq/whatsapp.ts`、测试 | 实现 | 模型 | 0.5h | 已完成 |
| T-2 | 部署面去掉 `WHATSAPP_PHONE`（workflow / `.env.example` / `docs/conventions/deploy.md`） | 配置/文档 | 模型 | 0.3h | 已完成 |

## 4. 功能影响（需求与功能对齐的唯一位置）

| 功能 ID | 功能名称 | 影响类型 | 说明 | 关联任务 |
|---|---|---|---|---|
| M04.F02 | WhatsApp 一键带参 | 废弃 | 入口、构造模块、测试、词条与 `WHATSAPP_PHONE` 依赖全部移除 | T-1 / T-2 |

## 5. 流程影响

无（RFQ 提交流程不变；销售通知走 api 仓 QQ 机器人）。

## 6. 风险与回滚

| 风险 | 影响面 | 缓解 | 回滚方式 |
|---|---|---|---|
| 访客失去 WhatsApp 快捷咨询入口 | 转化 | 保留规格书 PDF 下载与 RFQ 表单主路径 | 从 git 历史恢复 REQ-2026-005 相关代码与 env |

## 7. 实施记录

- 2026-12-20：T-1 / T-2 完成；`npx vitest run` 与门禁结果见交付记录；删除文件走回收站（`src/rfq/whatsapp.ts`、`tests/rfq/whatsapp.test.ts`）。
