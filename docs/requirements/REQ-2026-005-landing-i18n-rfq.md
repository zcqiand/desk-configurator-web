# REQ-2026-005 落地页 / i18n / SEO 与前端 RFQ、WhatsApp 接入

| 项       | 值                                                             |
| -------- | -------------------------------------------------------------- |
| 提出人   | 用户（立项计划 _work/2026-12-19-desk-configurator-plan.md B7） |
| 提出日期 | 2026-12-19                                                     |
| 优先级   | P0                                                             |
| 状态     | 已完成                                                         |
| 关联 ADR | —                                                              |

## 1. 需求描述

> 原话（计划书 B7）：`[locale]` 路由 + i18next（中/英，可扩德/法/日）；hreflang、OG、结构化数据。3D 画布按需挂载（dynamic import），移动端不首屏卡死。验证：门禁 + 两语言各跑一次首屏。
>
> 关联功能树（B1 登记）：M04.F01 RFQ 表单（邮箱/国家/数量/插头标准/OEM 贴牌，经 Next route handler 代理 api，D3=A）；M04.F02 WhatsApp 一键带参；M06.F01 多语言路由（中/英）；M06.F02 SEO 元数据与结构化数据；M06.F03 响应式双栏布局。

理解与落地：

1. 路由：`src/app/[locale]/`（zh/en，`generateStaticParams`），根布局迁到 `[locale]/layout.tsx`（html lang、JSON-LD）；`src/middleware.ts` 把无前缀路径（/、/configure）307 到 `/zh`；
2. i18n：i18next（v27）按 locale 各建一个同步实例，双语扁平静态词典 `src/i18n/resources.ts`（key 集合两侧严格一致）；选配页全部 UI 文案、按钮、toast、表单校验错误均双语；选项标签复用 `src/pdf/labels.ts` 的中英标签（单一来源）；
3. SEO：`buildSeoMetadata(locale, origin)` 产出 title/description/canonical/hreflang（zh-CN、en-US、x-default）/OG；`buildJsonLd(locale, origin)` 产出 Organization + Product JSON-LD；origin 来自 `SITE_ORIGIN`（fail-fast，无默认值）；
4. RFQ（M04.F01）：zod 表单校验（错误返回 i18n key）+ `buildRfqRequest`（与 api rfqRequestSchema 对齐）+ 客户端幂等键 `rfq-<uuid>`；`src/app/api/rfq/route.ts` 经 `DESK_API_BASE_URL` 代理到 api，缺失 env 500 `server_misconfigured` 不出站、上游不可达 502、其余状态透传；提交成功后报价单号沿用服务端 rfqId；
5. WhatsApp（M04.F02）：`buildWhatsAppUrl` 生成 `https://wa.me/<digits>?text=...`，消息含本地化问候、配置摘要与配置短链（序列化 query 仅 5 字段），手机号来自 `WHATSAPP_PHONE`（fail-fast）；
6. 响应式（M06.F03）：`LANDING_LAYOUT` 布局契约（移动端画布 320px 高在上、桌面 `lg:grid-cols-[minmax(0,1fr)_380px]` 双栏），3D 画布保持 `next/dynamic` ssr:false 按需挂载。

### 澄清记录

| 疑问                                                                | 澄清结论                                                                                                                                             | 澄清人               | 日期       |
| ------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------- | ---------- |
| i18next 在 App Router 怎么用？                                      | 不用 react-i18next provider：按 locale 建同步实例（资源内置），RSC 与客户端共用 `getTranslator(locale)`，零客户端初始化闪烁                          | RSC 优先 + 可测      | 2026-12-19 |
| `SITE_ORIGIN` / `WHATSAPP_PHONE` / `DESK_API_BASE_URL` 缺失怎么办？ | 全部 fail-fast（`requireEnv` 抛 ConfigError / 路由 500 指名键），不写默认值兜底                                                                      | suite-hard-rules §1  | 2026-12-19 |
| WhatsApp 带参会不会太长？                                           | 配置短链用 B2 的 URL 序列化（v=1&size&material&frame&motor&acc，约 60 字符），不发全量 JSON；configId 还原链接留待 B8 视业务需要接                   | 计划书 §6 风险条     | 2026-12-19 |
| 功能树里配置告警/报价告警仍是中文？                                 | 核心层（B2/B4）告警 message 保持中文原文（纯逻辑层，L4 已锁定语义）；本批只做 UI/SEO/表单双语，告警文案本地化留后续 tree-change 批次                 | 控范围               | 2026-12-19 |
| 落地页与 /configure 什么关系？                                      | 落地页 `/[locale]` = 英雄区 + 完整选配器（含 RFQ/PDF/WhatsApp）；`/[locale]/configure` 保留为纯选配器深链（WhatsApp 链接指向它）                     | 共用 ConfigureClient | 2026-12-19 |
| 模板遗留 `/api/health` 与 SQLite                                    | 模板 health 在模块加载时打开 `data/dev.db`，无该目录时 `next build` 失败；改为无副作用存活探针（DB schema/单测保留），并在部署文档注明 SQLite 仅本地 | 上线构建阻塞项       | 2026-12-19 |

## 2. 验收标准

> 2026-12-20 替代说明：AC-13 的旧布局契约取值与 AC-14 的旧首屏结构，已由 REQ-2026-006（选配器清晰度改版：首屏直出选配器、画布卡片 sticky、价格条紧贴画布）取代；本表保留为历史流水，路由/i18n/SEO/RFQ/WhatsApp 验收不变。

| 编号  | 场景（给定）              | 操作（当）                                           | 预期（则）                                                                                                                                                     |
| ----- | ------------------------- | ---------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-1  | 语言清单与路径工具        | localePath/isLocale/htmlLang                         | 仅 zh/en；默认 zh；"/configure"→"/en/configure"；"/"→"/zh"；htmlLang 为 zh-CN / en-US                                                                          |
| AC-2  | 双语词典                  | getTranslator("zh"                                   | "en") 取同一 key 与插值                                                                                                                                        | 中英返回各自文案；`{{moq}}` 等变量正确插值；同 locale 复用实例 |
| AC-3  | 两套词典                  | 比较 key 集合                                        | zh 与 en key 集合完全一致、数量 > 40、每个值 trim 后非空                                                                                                       |
| AC-4  | origin 与 locale          | buildSeoMetadata                                     | title/description 本地化；canonical=`<origin>/<locale>`；hreflang 含 zh-CN、en-US、x-default=默认语言；OG locale zh_CN/en_US；origin 尾斜杠去重                |
| AC-5  | origin 与 locale          | buildJsonLd                                          | 合法 JSON，@context=schema.org，@graph 含 Organization(name=XR·DESK,url=origin) 与 Product(本地化名称,url=`<origin>/<locale>`)                                 |
| AC-6  | 表单输入                  | validateRfqForm                                      | 合法值 trim 后返回 ok（空 OEM 字段被省略）；邮箱/国家/数量/插头逐项返回对应 i18n key；缺失字段四项全报错                                                       |
| AC-7  | 表单值 + selection + 快照 | buildRfqRequest                                      | 字段与 api 契约一致（requestId、config、buyer、可选 snapshotDataUrl）；空 oemBranding/无快照时不出现对应键                                                     |
| AC-8  | 连续两次                  | createRequestId                                      | 以 `rfq-` 开头、长度 ≥ 12、两次不同                                                                                                                            |
| AC-9  | zh/en + 配置（含配件）    | buildWhatsAppUrl                                     | 以 `https://wa.me/<纯数字>?text=` 开头；解码后含本地化问候、选项本地化标签、`<origin>/<locale>/configure?v=1&size=...`；手机号不足 8 位抛错；URL 不含空格/换行 |
| AC-10 | 代理 route handler        | 缺失 DESK_API_BASE_URL                               | 500 `server_misconfigured`，message 含键名，不调用 fetch                                                                                                       |
| AC-11 | 代理 route handler        | 合法 JSON 且上游 201                                 | 转发到 `<base>/api/rfq`（method POST、body 原样），响应状态与体原样回传                                                                                        |
| AC-12 | 代理 route handler        | 非法 JSON / 上游抛错 / 上游 400                      | 分别 400 `invalid_json` / 502 `upstream_unreachable` / 400 `validation_error` 透传                                                                             |
| AC-13 | LANDING_LAYOUT            | 布局契约断言                                         | splitGrid 含 lg 双栏；canvasHeight 含移动端 320 与 sm 460；canvas 移动端 order-1、面板 order-2                                                                 |
| AC-14 | 浏览器（dev + 3 个 env）  | 打开 /zh 与 /en                                      | lang=zh-CN / en-US；title 本地化；canonical 与 3 条 hreflang 正确；JSON-LD 存在；英雄文案与本地化选项可见；canvas 渲染 682×460                                 |
| AC-15 | 浏览器 /zh                | 点击提交 RFQ（空表单）→ 填合法值再提交（api 未启动） | 空表单显示三条本地化校验错误；WhatsApp 链接为 wa.me 且解码含配置参数；提交显示「提交失败：upstream_unreachable」toast；控制台 0 error                          |
| AC-16 | 浏览器访问 /              | 跟随重定向                                           | 307 到 /zh                                                                                                                                                     |
| AC-17 | 带 env 执行 next build    | 查看产物                                             | exit 0；/[locale] 与 /[locale]/configure 生成为 SSG（zh/en 共 4 页）；/api/health、/api/rfq 为动态路由                                                         |

## 3. 任务拆解

| 任务 ID | 任务描述                                                                                         | 类型 | 负责人 | 预估 | 状态 |
| ------- | ------------------------------------------------------------------------------------------------ | ---- | ------ | ---- | ---- |
| T-1     | i18n 基础：locales/resources/translator（i18next 同步实例）+ seo.ts                              | 实现 | 模型   | 0.8h | 完成 |
| T-2     | RFQ 前端契约：form-schema（校验/请求构造/幂等键）、whatsapp.ts、/api/rfq 代理路由、env fail-fast | 实现 | 模型   | 0.8h | 完成 |
| T-3     | 路由重构：app/[locale]/{layout,page,configure/page}、middleware 重定向、旧根页面移出             | 实现 | 模型   | 0.8h | 完成 |
| T-4     | 选配器本地化 + RFQ 表单组件 + WhatsApp 按钮 + 布局契约 LANDING_LAYOUT                            | 实现 | 模型   | 0.8h | 完成 |
| T-5     | 先红后绿测试 tests/{i18n,rfq,landing}/*（挂 M04.F01/F02、M06.F01/F02/F03）                       | 测试 | 模型   | 1h   | 完成 |
| T-6     | 模板 health 去 DB 依赖 + next.config typedRoutes 清理，跑通 next build                           | 实现 | 模型   | 0.3h | 完成 |

## 4. 功能影响（需求与功能对齐的唯一位置）

| 功能 ID | 功能名称                                     | 影响类型 | 说明                                                               | 关联任务              |
| ------- | -------------------------------------------- | -------- | ------------------------------------------------------------------ | --------------------- |
| M04.F01 | RFQ 表单（邮箱/国家/数量/插头标准/OEM 贴牌） | 新增     | 表单校验、请求构造、代理 route handler、提交后报价单号沿用 rfqId   | T-2 / T-4 / T-5       |
| M04.F02 | WhatsApp 一键带参                            | 新增     | 本地化预填消息 + 配置短链 + 手机号 fail-fast                       | T-2 / T-4 / T-5       |
| M06.F01 | 多语言路由（中/英）                          | 新增     | [locale] 路由、middleware 默认语言重定向、i18next 词典与选配器双语 | T-1 / T-3 / T-4 / T-5 |
| M06.F02 | SEO 元数据与结构化数据                       | 新增     | canonical/hreflang/OG + Organization/Product JSON-LD               | T-1 / T-3 / T-5       |
| M06.F03 | 响应式双栏布局                               | 新增     | LANDING_LAYOUT 契约（移动端堆叠/桌面双栏）+ 3D 动态挂载            | T-4 / T-5             |

## 5. 流程影响

主流程成型：落地页（/[locale]）→ 3D 选配 → 参考价/装柜 → 报价单 PDF/规格书 → RFQ 提交（代理 api）/WhatsApp 咨询。

## 6. 风险与回滚

| 风险                                  | 影响面        | 缓解                                                                       | 回滚方式               |
| ------------------------------------- | ------------- | -------------------------------------------------------------------------- | ---------------------- |
| env 缺失导致页面 500                  | 落地页/元数据 | 明确 fail-fast（无默认值）；`.env.example` 列全四键；部署文档逐键说明      | 补齐环境变量           |
| 词典缺 key 导致界面露 key             | 全站 UI       | 单测锁 zh/en key 集合一致且非空；插值文案有单测                            | 补 key 后重跑测试      |
| [locale] 重构影响旧链接（/configure） | 路由          | middleware 307 保留路径；浏览器实测 / 重定向                               | 回退到根路由（git）    |
| 3D 体积拖慢移动首屏                   | 移动端        | 画布 ssr:false + 动态 import；移动端高度 320px；PDF 渲染器仅点击时动态加载 | 调整 dynamic 拆分      |
| 代理路由暴露 api 地址                 | 安全          | api 地址只在服务端 env；浏览器只见同源 /api/rfq                            | 改为 api 侧限流/鉴权   |
| 模板 SQLite 不适用于边缘部署          | 构建/部署     | health 探针去 DB 依赖；部署文档注明 SQLite 仅本地，生产不启用              | 移除 src/db 或改远端库 |

## 7. 实施记录

- 2026-12-19 红阶段：先写 `tests/i18n/{translator,seo}.test.ts`、`tests/rfq/{form-schema,whatsapp,proxy-route}.test.ts`、`tests/landing/layout.test.ts`（18 条 fnTest，挂 M04.F01/F02、M06.F01/F02/F03），
  `npx --no -- vitest run i18n rfq landing` 红：6 套件全部 `Cannot find package '@/...'`。
- 2026-12-19 新增依赖：`i18next@^27.2.15`（registry.npmmirror.com）。
- 2026-12-19 绿阶段：实现 `src/i18n/{locales,resources,translator,seo}.ts`、`src/rfq/{form-schema,whatsapp}.ts`、`src/config/env.ts`、`src/landing/layout.ts`、`src/app/api/rfq/route.ts`，同命令 6 套件 18 测试全绿。
- 2026-12-19 路由与 UI：新增 `src/app/[locale]/{layout,page,configure/page}.tsx` 与 `src/middleware.ts`；旧 `src/app/{page,layout}.tsx`、`src/app/configure/page.tsx` 移出到 `_work/old-web-app/`（保留可回溯）；
  重写 `configure-client.tsx` 为双语 + `LANDING_LAYOUT` 契约 + `RfqForm` 卡片 + WhatsApp 按钮；新增 `src/components/configure/rfq-form.tsx`。
- 2026-12-19 构建修复：模板 `/api/health` 原先在模块加载时打开 `data/dev.db`（无 `data/` 目录时 `next build` 报 `Cannot open database because the directory does not exist`），改为无副作用存活探针；`next.config.ts` 清理 `experimental.typedRoutes` 警告。
- 2026-12-19 门禁：`py -3 scripts/gate.py -p desk-configurator-web` exit 0（L0–L5 全绿；25 个功能条目，软告警 0）。
- 2026-12-19 `next build`（带 SITE_ORIGIN/WHATSAPP_PHONE/DESK_API_BASE_URL）：exit 0；产物 /[locale] 与 /[locale]/configure 为 SSG（zh、en 各 2 页），/api/health、/api/rfq 动态，middleware 34.3 kB。
- 2026-12-19 浏览器实测（headless Chrome @ http://127.0.0.1:3100，dev server 已停）：
  - `/zh`：lang=zh-CN，title「升降桌 3D 选配询盘站｜XR·DESK」，canonical=/zh，hreflang（zh-CN、en-US、x-default），JSON-LD 存在，英雄文案与「橡木」可见，canvas 682×460；
  - `/en`：lang=en-US，title「Height-Adjustable Desk 3D Configurator | XR·DESK」，canonical=/en，同 3 条 hreflang，JSON-LD 存在，英文英雄文案与「Oak」可见，canvas 682×460；
  - `/`：307 → `/zh`；
  - WhatsApp 链接：`https://wa.me/8613800000000?text=...`，解码含 `size=top-1400x700` 与「橡木」；
  - RFQ：空表单提交显示「请输入有效邮箱 / 国家/地区至少 2 个字符 / 请选择插头标准」；填合法值提交（api 未起）显示「提交失败：upstream_unreachable」；控制台 error 0 条。
- 新增 `.env.example`（SITE_ORIGIN / WHATSAPP_PHONE / DESK_API_BASE_URL / DB_PATH）。
- 未实测项（如实登记）：真实 api 端到端提交（需先起 wrangler dev，留 B8 冒烟）；RFQ 成功路径的浏览器提交（由 api 侧单测 + 代理测试覆盖）。
