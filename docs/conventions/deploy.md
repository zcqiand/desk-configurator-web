# deploy — web 仓（Next.js 落地页 + 选配器 + RFQ 代理）

> 什么时候读：部署 desk-configurator-web、配置环境变量，或上线后做冒烟验收时。
> 状态：**已接入 GitHub Actions 自动部署（Cloudflare Workers + OpenNext，自定义域 `desk-web.xiangru.uk`）**；2026-12-20 起 WhatsApp 咨询入口已从网站移除（用户决定，目前拿不到 WhatsApp 号码）。

## 0. 环境变量契约（全部 fail-fast，缺失即报错，无默认值）

| 变量                | 作用                                                                  | 缺失时表现                                                          | 示例                       |
| ------------------- | --------------------------------------------------------------------- | ------------------------------------------------------------------- | -------------------------- |
| `SITE_ORIGIN`       | 对外 origin：metadataBase / canonical / hreflang / JSON-LD / 配置短链 | 页面与 `generateMetadata` 抛 ConfigError（构建/运行即失败）         | `https://desk.example.com` |
| `DESK_API_BASE_URL` | api 基地址，供 `/api/rfq` 代理转发                                    | `POST /api/rfq` 返回 500 `server_misconfigured`（不含键值，不出站） | `https://api.example.com`  |
| `DB_PATH`           | 模板 SQLite 本地路径（仅本地开发/测试用，生产不启用）                  | 本地默认 `data/dev.db`（模板遗留，非业务链路）                      | `data/dev.db`              |

`.env.example` 已列全上述键。生产环境建议在部署平台的环境变量面板注入，不要提交到仓库。原 `WHATSAPP_PHONE` 已随 WhatsApp 入口一并移除。

## 1. 构建

要求 Node 20+（本环境实测 Node 24.15 / Next 15.5.31）：

```bash
cd output/desk-configurator-web
npm ci
npm run build
```

> `SITE_ORIGIN` / `DESK_API_BASE_URL` 在构建期会被 SSG 页面读取，**必须在构建环境里就设置好**（否则 `next build` 失败）。

## 2. 平台选择（D6=A Cloudflare 全托管）

应用需要一个能跑 Next.js 服务端（route handler `/api/rfq` 代理 + middleware）的运行时，**纯静态导出不可行**。

- **推荐（方案 A，Cloudflare Workers + OpenNext）**：已安装 `@opennextjs/cloudflare`（`open-next.config.ts` + `wrangler.jsonc`，Worker 名 `desk-configurator-web`，自定义域 `desk-web.xiangru.uk`，运行时 vars 含 `SITE_ORIGIN` / `DESK_API_BASE_URL`）：
  ```bash
  npx opennextjs-cloudflare build   # = npm run cf:build
  npx opennextjs-cloudflare deploy  # = npm run cf:deploy
  ```
  构建期 env 来自 GitHub Actions Variables（`SITE_ORIGIN` / `DESK_API_BASE_URL`）；`CLOUDFLARE_API_TOKEN` / `CLOUDFLARE_ACCOUNT_ID` 存 GitHub Secrets。
- **兜底（方案 B，任意 Node 20 运行时：Vercel / 自托管 / 容器）**：`npm run build && npm run start`，设置同样的环境变量即可，无需额外适配器。

> 注意：模板自带的 `src/db/`（better-sqlite3）仅用于本地 SQLite 演示，**生产边缘部署不要挂它**；业务链路全部走 api 仓的 D1/R2。`/api/health` 已改为无 DB 依赖的存活探针，可安全用于部署平台健康检查。

## 3. 上线步骤

1. 先完成 api 仓部署（见 `output/desk-configurator-api/docs/conventions/deploy.md`），拿到 `https://desk-api.xiangru.uk`；
2. 在部署平台配置 `SITE_ORIGIN=https://desk-web.xiangru.uk`、`DESK_API_BASE_URL=https://desk-api.xiangru.uk`；
3. 构建并部署 web 仓，绑定自定义域 `desk-web.xiangru.uk`；
4. 若 api 需要限制来源，在 api 侧按 web origin 加鉴权/限流（当前 api 无 CORS 依赖：浏览器只访问同源 `/api/rfq`，跨域由 Next 服务端转发）。

## 3.5 CI 自动部署（GitHub Actions，推送即部署）

`.github/workflows/deploy.yml`：push `master` 或手动 `workflow_dispatch` 触发 → 预检 Secrets/Variables（缺失 fail-fast）→ `npm ci` → `opennextjs-cloudflare build` → `opennextjs-cloudflare deploy` → 冒烟 `GET https://desk-web.xiangru.uk/api/health`。

- Secrets：`CLOUDFLARE_API_TOKEN`、`CLOUDFLARE_ACCOUNT_ID`
- Variables：`SITE_ORIGIN=https://desk-web.xiangru.uk`、`DESK_API_BASE_URL=https://desk-api.xiangru.uk`

## 4. 冒烟验收清单（线上，逐条打勾）

| #   | 操作                                                              | 期望                                                                                                |
| --- | ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| 1   | 访问 `https://desk-web.xiangru.uk/`                               | 307/308 跳转到 `/zh`                                                                                |
| 2   | 打开 `https://desk-web.xiangru.uk/zh` 与 `/en`                    | 两语言首屏正常；`<html lang>` 分别为 zh-CN / en-US；3D 画布渲染；标题/英雄文案为对应语言            |
| 3   | 查看页面源码                                                      | canonical、3 条 hreflang（zh-CN、en-US、x-default）、OG 标签、JSON-LD（Organization + Product）齐全 |
| 4   | 选配后点击「下载规格书 PDF」                                      | 下载成功；规格书含 20 款桌架参数与颜色/控制器/手控板/配件，中英双语无豆腐块，无价格信息             |
| 5   | 检查页面无 WhatsApp 入口                                          | 页头/页脚/选配页/RFQ 区均不再出现 WhatsApp 按钮或 wa.me 链接                                        |
| 6   | 填合法 RFQ 提交                                                   | toast 显示 RFQ 编号；api 侧邮件与 QQ 通知状态见 api 冒烟清单                                        |
| 7   | 打开 api 还原链接 `https://desk-api.xiangru.uk/api/config/<configId>` | 返回 200 与提交时配置一致（由业务员据此在 3D 中还原同样配置）                                       |
| 8   | 缺 `DESK_API_BASE_URL` 压测一次                                   | `/api/rfq` 返回 500 `server_misconfigured`（部署平台健康检查应看 `/api/health`）                    |
| 9   | 移动端视口                                                        | 画布高度 320px 在上、面板在下的上下堆叠，无横向滚动                                                 |

## 5. 回滚

- 平台层面回退到上一个部署版本（Vercel/Cloudflare 均支持 instant rollback）；
- 环境变量错误导致 500 时：修正变量后重新部署即可，不涉及数据迁移；
- 表单/代理问题可临时把 `DESK_API_BASE_URL` 指向预发 api，无需回滚前端。

## 6. 本地已验证（本环境）

- `next build`（带 SITE_ORIGIN/DESK_API_BASE_URL）exit 0；
- dev server 浏览器实测：`/` 307→`/zh`；`/zh`、`/en` 首屏、SEO 标签、JSON-LD、3D 画布（682×460）；
- 本地 api（wrangler dev + 占位密钥）联调：浏览器提交 RFQ → 代理转发 → 201（rfqId/configId/snapshotKey）；`GET /api/config/<configId>` 200；
- 控制台 error 0 条；
- 2026-12-20：WhatsApp 咨询入口与 `WHATSAPP_PHONE` 环境变量已移除；`npx vitest run` 与 suite 门禁见实施记录。
- **未验证**：Cloudflare 线上部署与真实通知送达（按第 4 节人工执行）。
