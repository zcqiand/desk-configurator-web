# REQ-2026-004 报价单与规格书：中英双语 PDF（Logo/配置清单/快照/装柜/价格）与规格书下载

| 项       | 值                                                             |
| -------- | -------------------------------------------------------------- |
| 提出人   | 用户（立项计划 _work/2026-12-19-desk-configurator-plan.md B6） |
| 提出日期 | 2026-12-19                                                     |
| 优先级   | P0                                                             |
| 状态     | 已完成                                                         |
| 关联 ADR | —                                                              |

## 1. 需求描述

> 原话（计划书 B6）：D2=A：`@react-pdf/renderer` 客户端生成；**中文字体必须子集化后注册**，否则 CJK 豆腐块（与 Godot 导出同类坑）。内容：Logo、配置清单、渲染快照、装柜数、EXW/FOB 参考价、有效期、RFQ 编号。验证：生成一份中英双语 PDF，人工核版式；快照非空白。

理解：落地 web 仓 M05.F01（报价单 PDF）与 M05.F02（规格书下载）：

1. 纯逻辑模型层 `src/pdf/quotation-model.ts` / `src/pdf/spec-sheet-model.ts`（L4 可测，无 DOM）：报价单号（RFQ 编号沿用，无则 `DRAFT-<UTC时间戳>`）、签发日/有效期（PRICE_CATALOG.validityDays=30 天）、配置清单行（装配费 + 尺寸/材质/桌架/手控器 + 配件）、EXW/FOB 折后单价与总价、阶梯折扣、箱规毛重、20GP/40HQ 装柜量、快照 dataUrl、MOQ 告警；规格书覆盖尺寸/箱规/重量、桌架行程、材质/手控器/配件、集装箱参数、MOQ/币种/贸易术语；
2. 双语：每个标签 `{zh, en}` 成对出现（`中央 / English`），选项英文标签集中在 `src/pdf/labels.ts` 并与 OPTION_CATALOG 逐项对齐（缺英文标签直接抛错，不兜底）；
3. 字体：Noto Sans SC（OFL）可变字体经 `tools/subset-pdf-font.py` 按「PDF 文案字符集」子集化为 Regular/Bold 两个 TTF 存 `public/fonts/`；`src/pdf/fonts.ts` 用 `Font.register` 注册；新增文案含新字须重跑子集化；
4. 文档组件 `src/pdf/quotation-document.tsx` / `spec-sheet-document.tsx`（薄渲染，不进 L4 单测），`src/pdf/download.ts` 动态 import 生成 Blob 并触发下载（D2=A 客户端生成）；
5. /configure 页「报价单与规格书」卡片：下载报价单 PDF（自动携带当前视角快照）与下载规格书 PDF。

### 澄清记录

| 疑问                            | 澄清结论                                                                                                                                                                                                | 澄清人                       | 日期       |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- | ---------- |
| Logo 用什么资产？               | 使用品牌字标 `XR·DESK`（react-pdf 文本节点绘制，随 PDF 矢量清晰）；真实 Logo 图待品牌方提供后再替换为 Image                                                                                             | 计划书 + 未提供品牌资产      | 2026-12-19 |
| 有效期天数从哪来？              | 新增到价格目录 `validityDays: 30`（zod 校验 + 自检），不写死在模板；不构成正式报价声明进免责条款                                                                                                        | B4 数据驱动约定              | 2026-12-19 |
| 中文字体怎么子集化？            | 源字体 google/fonts NotoSansSC[wght].ttf（OFL）→ fontTools instancer 取 400/700 + Subsetter 按 src/pdf、src/pricing、src/config/catalog.ts、src/scene/lift.ts 全部非 ASCII 字符裁剪；产出约 155 KB/字重 | 计划书 B6 明确要求           | 2026-12-19 |
| 测试如何防豆腐块？              | fontkit 加载产物字体，对「所有文案字符」逐个 layout 断言 glyph id ≠ 0（含模型动态产出与静态标签）                                                                                                       | 豆腐块风险兜底               | 2026-12-19 |
| PDF 渲染要不要进单测？          | 要：`renderToBuffer` 在 Node 端真实渲染出 PDF 字节并断言 `%PDF-` 头、`%%EOF` 尾与体积；字体从本地 public 目录加载                                                                                       | Node 环境实测可行            | 2026-12-19 |
| 规格书（M05.F02）做到什么粒度？ | 与报价单共用字体/主题/下载管线，输出中英双语静态规格书 PDF（目录 + 参数，不含价格明细）                                                                                                                 | 功能树 M05.F02「规格书下载」 | 2026-12-19 |
| 无 RFQ 编号时报价单号？         | 生成 `DRAFT-YYYYMMDD-HHmmss`（UTC），RFQ 提交后（B7）沿用服务端 rfqId                                                                                                                                   | 计划书 B6 要求「RFQ 编号」   | 2026-12-19 |

## 2. 验收标准

| 编号  | 场景（给定）                                      | 操作（当）                  | 预期（则）                                                                                                                                                                                                             |
| ----- | ------------------------------------------------- | --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-1  | 默认配置、数量 20、给定 rfqNo 与签发日 2026-12-19 | buildQuotationModel         | quotationNo=rfqNo；issuedAt=2026-12-19；validUntil=2027-01-18；validDays=30；明细 5 行（base/size/material/frame/motor）；EXW/FOB 与 computeQuote 完全一致；箱规 1500×780×90 mm；装柜量 20GP/40HQ 与 computeQuote 一致 |
| AC-2  | 带配件配置、数量 100、带 snapshotDataUrl          | buildQuotationModel         | 明细 7 行（含 2 配件）；折扣 6%；snapshotDataUrl 原样；无 MOQ 告警；数量 5 时带 1 条含 MOQ 数字的告警                                                                                                                  |
| AC-3  | rfqNo 为 null/空串/纯空白 vs 正常编号             | resolveQuotationNo          | 正常编号去空白沿用；其余返回 `DRAFT-YYYYMMDD-HHmmss`                                                                                                                                                                   |
| AC-4  | 数量为 0 或 1.5                                   | buildQuotationModel         | 抛错（不产出报价单）                                                                                                                                                                                                   |
| AC-5  | 固定时间                                          | buildSpecSheetModel         | 全部尺寸/桌架/材质/手控器/配件条数与 OPTION_CATALOG 一致；每个桌架行程文本含 LIFT_RANGES 上下限；集装箱参数与价格目录一致                                                                                              |
| AC-6  | 遍历选项集                                        | optionLabel / OPTION_LABELS | 每个选项都有中英非空标签，英文标签不含 CJK；未知选项抛错                                                                                                                                                               |
| AC-7  | public/fonts 子集字体                             | 检查文件与体积              | Regular/Bold 均存在，大小在 10KB–2MB 之间（子集而非完整字库）                                                                                                                                                          |
| AC-8  | PDF 全部文案字符（静态标签 + 模型动态文本）       | fontkit 对两字重逐字 layout | 所有字符 glyph id ≠ 0；CJK 字符数 > 40                                                                                                                                                                                 |
| AC-9  | 报价单模型（含快照图）                            | renderToBuffer              | 输出以 `%PDF-` 开头、含 `%%EOF`、体积 > 20KB                                                                                                                                                                           |
| AC-10 | 规格书模型                                        | renderToBuffer              | 输出以 `%PDF-` 开头、体积 > 20KB                                                                                                                                                                                       |
| AC-11 | 浏览器打开 /configure                             | 点击「下载报价单 PDF」      | 触发 PDF 下载，文件名 `quotation-<单号>.pdf`，PDF 内含快照图像对象，toast 提示成功                                                                                                                                     |

## 3. 任务拆解

| 任务 ID | 任务描述                                                                                       | 类型 | 负责人 | 预估 | 状态 |
| ------- | ---------------------------------------------------------------------------------------------- | ---- | ------ | ---- | ---- |
| T-1     | 字体管线：tools/subset-pdf-font.py + public/fonts 子集 TTF（Regular/Bold）+ OFL 许可           | 实现 | 模型   | 0.5h | 完成 |
| T-2     | 纯逻辑模型：src/pdf/{theme,labels,quotation-model,spec-sheet-model}.ts 与价格目录 validityDays | 实现 | 模型   | 0.8h | 完成 |
| T-3     | 文档组件与下载：src/pdf/{fonts,quotation-document,spec-sheet-document,download}.ts(x)          | 实现 | 模型   | 0.8h | 完成 |
| T-4     | /configure 页「报价单与规格书」卡片接入                                                        | 实现 | 模型   | 0.3h | 完成 |
| T-5     | 先红后绿测试 tests/pdf/*（挂 M05.F01/F02）                                                     | 测试 | 模型   | 1h   | 完成 |

## 4. 功能影响（需求与功能对齐的唯一位置）

| 功能 ID | 功能名称                                 | 影响类型 | 说明                                                  | 关联任务                    |
| ------- | ---------------------------------------- | -------- | ----------------------------------------------------- | --------------------------- |
| M05.F01 | PDF 生成（Logo/配置清单/快照/装柜/价格） | 新增     | 双语报价单模型 + 文档渲染 + 字体子集覆盖 + 客户端下载 | T-1 / T-2 / T-3 / T-4 / T-5 |
| M05.F02 | 规格书下载                               | 新增     | 双语规格书模型 + 文档渲染 + 客户端下载                | T-1 / T-2 / T-3 / T-4 / T-5 |

## 5. 流程影响

无（报价单/规格书挂在 /configure 演示页；落地页主流程归 B7）。

## 6. 风险与回滚

| 风险                            | 影响面   | 缓解                                                                                | 回滚方式                      |
| ------------------------------- | -------- | ----------------------------------------------------------------------------------- | ----------------------------- |
| 新增文案含子集外的新字 → 豆腐块 | M05 全部 | tests/pdf/font-coverage.test.ts 逐字断言覆盖；改文案后重跑 tools/subset-pdf-font.py | 重跑子集化脚本即可            |
| 完整 CJK 字体拖慢首屏           | 全站     | 子集字体约 155KB/字重，仅在点击下载时按需注册加载（动态 import）                    | 移除按钮即卸载管线            |
| react-pdf 与 React 19 兼容性    | M05      | 安装在 4.9.2 实测渲染通过（Node + 浏览器）；如升级 React 需重跑测试                 | 锁定 @react-pdf/renderer 版本 |
| PDF 版式为固定坐标，长文案溢出  | M05      | 双语标签与字段均为短文本；超长字段用 wrap（默认）；人工核版式                       | 调整 styles 或换页段          |
| 快照空白                        | M05.F01  | B3 已用 preserveDrawingBuffer 保证 toDataURL 非空；浏览器验证断言 PDF 含图像对象    | 复查 canvas 选项              |

## 7. 实施记录

- 2026-12-19 红阶段：先写 `tests/pdf/{quotation-model,spec-sheet-model,font-coverage,render}.test.ts`（11 条 fnTest，挂 M05.F01/F02），
  `npx --no -- vitest run pdf` 红：4 套件全部 `Cannot find package '@/pdf/...'`。
- 2026-12-19 字体管线：`tools/subset-pdf-font.py` 扫描 `src/pdf`、`src/pricing`、`src/config/catalog.ts`、`src/scene/lift.ts` 的非 ASCII 字符 + ASCII 可打印区，字符集 391 字；
  fontTools instancer 取 wght=400/700 后 Subsetter 裁剪，产出 `public/fonts/NotoSansSC-Regular.ttf`（155,408 B）与 `NotoSansSC-Bold.ttf`（156,224 B），并落 OFL.txt。
- 2026-12-19 绿阶段：实现 `src/pdf/` 全部模块；vitest 需在 `vitest.config.ts` 配 `oxc: { jsx: { runtime: "automatic" } }`（tsconfig 保持 next 需要的 jsx preserve，
  Vite 8/vitest 4 走 oxc 忽略 esbuild 选项）；`renderToBuffer` Node 端渲染通过（含 1×1 快照图与中文子集字体）。
- 2026-12-19 类型修正：`pdf()`/`renderToBuffer` 只接受 `ReactElement<DocumentProps>`，调用处用类型断言收窄（无 any / @ts-ignore）；fontkit node 入口类型按实际 API 收窄。
- 2026-12-19 页面：/configure 新增「报价单与规格书」卡片（下载报价单 PDF / 下载规格书 PDF，禁用态防重复点击，toast 提示文件名）。
- 2026-12-19 门禁：`py -3 scripts/gate.py -p desk-configurator-web` exit 0（L0–L5 全绿；25 个功能条目，软告警 0）。
- 2026-12-19 数据：`src/pricing/price-catalog.json` 增 `validityDays: 30`（zod schema + validatePriceCatalog 校验），供报价单有效期使用。
- 2026-12-19 浏览器实测（headless Chrome @ http://127.0.0.1:3100/configure，dev server 已停）：
  - 点击「下载报价单 PDF」→ `quotation-DRAFT-20261219-121530.pdf` 50,572 B，头部 `%PDF-1.3`，含 `/Subtype /Image`（`/Width 698 /Height 460`，即画布快照，非空白），toast「已生成报价单 PDF」；
  - 点击「下载规格书 PDF」→ `desk-spec-sheet-2026-12-19.pdf` 44,276 B，`%PDF-1.3`，toast「已生成规格书 PDF」；
  - 控制台 error 0 条；`URL.createObjectURL` 拦截只收到 2 个 PDF Blob，无异常出站。
  - 样例文件（过程件）：`_work/pdf-samples/quotation-sample.pdf`（50,560 B）与 `desk-spec-sheet-sample.pdf`（44,276 B），供人工核版式。

## 后续变更（2026-12-20）

REQ-2026-007 按用户「不要查看参考价，只保留选配参数和出图与询价」指令：M05.F01 报价单 PDF 整体移出（`quotation-model.ts` / `quotation-document.tsx` / `downloadQuotationPdf` 与对应测试存 `_work/stale-kingaut-rewrite/`）；M05.F02 规格书改为 Kingaut 参数版（20 款桌架参数 + 颜色/控制器/手控板/配件，无价格/MOQ/装柜）。本文档保留为历史流水。
