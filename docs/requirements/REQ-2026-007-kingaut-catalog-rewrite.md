# REQ-2026-007 Kingaut 升降桌整桌数据替换：只保留选配参数、3D 出图与询价（隐藏参考价）

| 项       | 值                                       |
| -------- | ---------------------------------------- |
| 提出人   | 用户（2026-12-19 / 2026-12-20 两条指令） |
| 提出日期 | 2026-12-20                               |
| 优先级   | P0                                       |
| 状态     | 已完成                                   |
| 关联 ADR | —                                        |

## 1. 需求描述

用户原话（2026-12-19）："我第一目标客户是这家公司，你可以在他的产品系列中做吗？http://gb.kingaut.com/products_list/967345262288629760.html"；"只做升降桌整桌（20 款 + 控制器/手控板/配件），在现有 demo 上直接换数据，隐藏只留 RFQ，品牌条先用中性占位"。
用户原话（2026-12-20）："不要查看参考价，只保留选配参数和出图与询价"。

理解与范围：

1. **数据源**：余姚兴欧特传动设备有限公司（KINGAUT）官网升降桌整桌产品线 `http://gb.kingaut.com/products_list/967345262288629760.html`（2026-12-19 抓取，中文站为主、`www.kingaut.com` 补全手控板第 2 页与控制器列表）：
   - 桌架 20 款：单腿 2（XDZ-05-2 / XDZ-05-3）、双腿 9（XD04-3-2T、XD04S-3-2T、XD04-2-2T、XD04S-2-2T、XD05-2-2T、XD05-3-2T、XD06-3-2T、XD01、XDSY02）、三腿 8（90° 4 款 + 120° 4 款）、四腿 1（XD04-3-2TT）；
   - 颜色 4：白色 / 黑色 / 灰色 / OEM 定制色（官网「常规白/黑/灰 + 定制」）；
   - 控制器 9：XC01–XC04、XK01/XK01A、XK02、XK03、XK04/XK04A、XK05/XK06（官网重复的 XK03 项去重）；
   - 手控板 30：XS08C、XS08A、WN18H32-W2、WN18H45-W2、XS01–XS09B 系列、XSJ01/XSJ02（官网两页 31 项去重 XS08A 重复）；
   - 配件 3：线槽、电脑主机托架、蛇形管（电源线缆系列不在本次范围）。
2. **参数口径**：完全按官网原文落库，官网未列字段置 null（单腿无框架可调范围/推荐桌面；手摇 XDSY02 无最大速度/噪音/输入功率）；官网未公开桌架 × 控制器 × 手控板兼容矩阵，`COMPATIBILITY_RULES` 置空不编造，规则引擎保留并允许注入规则测试。
3. **手摇桌架**：`activeElectronics(selection)` 统一判定——手摇（XDSY02）时控制器/手控板视为未选；UI 禁用这两组按钮并提示；摘要、WhatsApp 消息省略两行；RFQ 载荷 `config.controller/handset` 置 null（api `config` 为 `record<string, unknown>`，无需改 api 仓）。
4. **价格与报价单彻底移出**：删除 `src/pricing/*`、`src/pdf/quotation-model.ts`、`src/pdf/quotation-document.tsx` 及对应测试（移至 `_work/stale-kingaut-rewrite/` 不入库）；界面移除价格条、价格明细卡、数量输入（并入 RFQ 数量）、报价单 PDF 按钮；i18n 移除 `price.*`、`doc.quotation`、`toast.quotation*`；布局契约 `priceStrip*` 改为 `specStrip*`。
5. **保留并改造**：
   - 画布下方改为「选配参数带」4 格：可调高度 / 行程 / 最大负荷 / 推荐桌面尺寸（随所选桌架与升降切换）；
   - 右栏原价格明细卡改为「选配参数」卡：型号、腿数、节数、驱动、速度、噪音、输入功率、框架可调范围、控制器、手控板、颜色、配件；
   - 规格书 PDF 重写为 Kingaut 参数版：20 款桌架参数 + 颜色/控制器/手控板/配件清单，中英双语，无价格/MOQ/装柜字段；PDF 中文字体子集重跑（413 chars，Regular 161,484 B / Bold 162,280 B）；
   - 3D 占位装配重写：按所选桌架的腿数（1/2/3/4）、节数、形状（矩/方/圆/工字梁）、布局（标准/倒装/90°/120°/四腿）、驱动（单/双/多电机/手摇摇把）、颜色与配件生成几何；桌面尺寸为占位渲染口径（非官网参数）。
6. **范围外**：电动推杆 / 升降立柱 / 电源线缆独立产品线；不新建项目；不抓取与不使用客户图片素材；品牌条维持中性占位 `XR·DESK`；api 仓不改；suite 根 `scripts/`、`.claude/hooks/` 不改。

### 澄清记录

| 疑问                                                                | 澄清结论                                                                                                                                                                                                   | 澄清人                   | 日期       |
| ------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------ | ---------- |
| 「不要查看参考价」怎么落？                                          | 不展示参考价：价格条/价格明细/报价单 PDF 全部移除，只保留选配参数、3D 出图（含快照与规格书 PDF）与询价（RFQ + WhatsApp）                                                                                   | 用户原话                 | 2026-12-20 |
| 旧选项集（尺寸/材质/桌架/电机/配件）怎么办？                        | 整体替换为 Kingaut 五类选项：桌架/颜色/控制器/手控板/配件；旧选项 id、定价 JSON、报价单模块移出源码（`_work/stale-kingaut-rewrite/`）                                                                      | 范围收口                 | 2026-12-20 |
| 手摇 XDSY02 要不要配控制器/手控板？                                 | 官网无配套约束数据；不编造互斥规则，走 `activeElectronics`：UI 禁用 + 提示 + 摘要/消息/载荷省略或置 null                                                                                                   | 不编造原则               | 2026-12-20 |
| 功能树废弃（M03.F01–F04、M05.F01）能否模型直接改？                  | 不能。废弃属人裁项：只产出 `.state/tree-change.json` 提案（`approved: false`），待人工执行 `py -3 scripts/tree_change.py -p desk-configurator-web --approve` 后回写（2026-12-20 已由人工批准并回写功能树） | suite 硬约束（ADR-0003） | 2026-12-20 |
| 官网个别参数异常（XD06-2-3T120 标注两节却 610–1260/650/32）怎么办？ | 保留官网原文口径，不在模型层改写；由业务员人工核对客户资料                                                                                                                                                 | 数据忠实性               | 2026-12-20 |

## 2. 验收标准

| 编号  | 场景（给定）       | 操作（当）                                          | 预期（则）                                                                                                                                                                                                                                                                                                                                           |
| ----- | ------------------ | --------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AC-1  | Kingaut 选配目录   | 检查 `OPTION_CATALOG` 与 `validateCatalog()`        | frame=20、color=4、controller=9、handset=30、accessories=3；id 类内唯一、桌架 model 唯一且 id=model.toLowerCase()；`validateCatalog()` 为 `[]`；`COMPATIBILITY_RULES` 为 `[]`（不编造）                                                                                                                                                              |
| AC-2  | 手摇桌架 XDSY02    | 调用 `activeElectronics`、选桌架、提交 RFQ          | `activeElectronics({frame:"xdsy02"})` = `{controller:null, handset:null}`；UI 控制器/手控板按钮 disabled 且出现「手摇桌架无需配置控制器与手控板」；摘要只 2 段；WhatsApp 无电子件行；`toRfqConfig` 的 controller/handset 为 null                                                                                                                     |
| AC-3  | 配置摘要与颜色色块 | 调 `describeSelection` / `colorSwatchClass`         | 默认 zh 为「两腿三节双电机矩形桌架 · 黑色 · XC01 · XS08C」，en 为对应英文；配件追加；手摇为「两腿两节手摇矩形桌架 · 黑色」；每个颜色返回 `bg-swatch-*` 且不含 `#`；未知选项抛错                                                                                                                                                                      |
| AC-4  | URL 序列化         | 往返 / 非法 / 冲突                                  | query 字段 `v,frame,color,controller,handset,acc`；往返无告警；空 query 回默认；v 缺失/不符报 unsupported-version；未知选项 invalid-option 并回退该类默认；注入规则冲突报 conflict-fallback                                                                                                                                                          |
| AC-5  | 行程与默认高度     | 检查 `LIFT_RANGES` / `clampHeight` / `stepHeight`   | 20 款桌架均有区间且等于官网 heightRangeMm；`DEFAULT_HEIGHT_MM=750` 落在全部区间内；xd04-3-2t 夹到 610/1260；xdsy02 夹到 710/1190；xd04-3-2tt 夹到 620/1270；未知桌架抛错；步进 ±10 mm 且越界夹住                                                                                                                                                     |
| AC-6  | 3D 占位装配        | 调 `buildDeskLayout`                                | 默认：顶板 1、立柱 2、脚座 2、电机 2、控制器 1、摇把 0、配件 0；xdz-05-2 立柱/脚座/电机各 1；xd01 电机 1；xdsy02 电机 0 控制器 0 摇把 1；三腿有 3 立柱 + `top-return` 顶板 2；四腿 4 立柱 + 2 脚轨 + 4 电机；颜色切换改变立柱颜色；升降时光板 y 与立柱高同步；3 个配件各生成 1 件；未知桌架/颜色抛错                                                 |
| AC-7  | 规格书 PDF         | 调 `buildSpecSheetModel` 并渲染 `SpecSheetDocument` | 20 款桌架参数与官网一致（XD04-3-2T：可调高度 610–1260 mm、行程 650 mm、最大速度 32 mm/s、最大负荷 1000 N、噪音 <50、输入功率 AC100~220V@50~60Hz、框架范围 1007–1800、推荐桌面 (1000–1800) × (600–800)）；手摇/单腿缺项显示 `—`；无价格/MOQ/装柜字段；渲染 PDF 头部 `%PDF-`、≥20 KB、含 `%%EOF`；字体子集覆盖全部字符无豆腐块                         |
| AC-8  | 价格与报价单下线   | 全仓 grep + 测试                                    | `src/` 无 `pricing`/`quotation` 引用；`LANDING_LAYOUT` 无 `priceStrip`、有 `specStrip`；i18n 无 `price.*`/`doc.quotation`/`toast.quotation*`；界面文案无 EXW/FOB/参考价/报价单/20GP/40HQ                                                                                                                                                             |
| AC-9  | 质量门             | 运行格式/静态/类型/测试/构建/门禁                   | prettier 0；eslint 0 error（仅模板 db 既有 1 warning）；tsc exit 0；`TRACE_MAP=1 vitest run` 19 files / 80 tests 全过并刷新 trace；`next build` exit 0（4 SSG + 2 动态路由）；web 门禁 L0–L5 exit 0；api 门禁 L0–L5 exit 0                                                                                                                           |
| AC-10 | 浏览器实测         | /zh、/en、交互与 RFQ                                | /zh 首屏含画布、摘要、选配参数带，无价格词；切三腿参数带显示 1500 N；切白色摘要更新；切手摇后 XC01/XS08C 按钮 disabled、提示与「手摇，无需配置」出现、摘要省略电子件；勾选线槽摘要追加；高度 750→760；2D 切换按钮变「3D 视角」；下载规格书出现 toast；重置回默认；/en 为 en-US 与英文摘要且无价格词；RFQ 提交返回 201 并显示询盘编号；控制台无 error |

## 3. 任务拆解

| 任务 ID | 任务描述                                                                   | 类型 | 负责人 | 预估   | 状态                       |
| ------- | -------------------------------------------------------------------------- | ---- | ------ | ------ | -------------------------- |
| T-1     | 抓取/整理 Kingaut 20 款桌架、控制器、手控板与配件清单与参数                | 调研 | 模型   | 1 天   | 完成                       |
| T-2     | 重写配置内核（types/catalog/rules/url/store/summary）与 i18n 词典/布局契约 | 实现 | 模型   | 0.5 天 | 完成                       |
| T-3     | 重写 3D 占位装配/行程/配色/挂点 manifest                                   | 实现 | 模型   | 0.5 天 | 完成                       |
| T-4     | 移除价格与报价单模块，重写规格书模型/文档并重跑字体子集                    | 实现 | 模型   | 0.5 天 | 完成                       |
| T-5     | 重写选配器界面（参数带 + 参数卡 + 手摇禁用提示）与 RFQ/WhatsApp 载荷       | 实现 | 模型   | 0.5 天 | 完成                       |
| T-6     | 测试重写（红→绿）、trace 刷新、格式化/类型/lint/构建/门禁                  | 验证 | 模型   | 0.5 天 | 完成                       |
| T-7     | 回写 REQ-2026-007 与需求台账，产出功能树变更提案待人工批准                 | 文档 | 模型   | 0.2 天 | 完成（已批准并回写功能树） |

## 4. 功能影响（需求与功能对齐的唯一位置）

| 功能 ID | 功能名称                                     | 影响类型 | 说明                                                                                                                                                         | 关联任务 |
| ------- | -------------------------------------------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------- |
| M01.F01 | 配置状态与互斥规则                           | 变更     | 规则表清空不编造；`activeElectronics` / `frameNeedsElectronics` 处理手摇款电子件；`selectOption`/`toggleAccessory`/`createConfigStore` 支持注入规则          | T-2      |
| M01.F02 | URL 序列化与还原                             | 变更     | query 字段改为 `v,frame,color,controller,handset,acc`；`deserializeSelection` 支持注入规则                                                                   | T-2      |
| M01.F03 | 选项集（桌架·颜色·控制器·手控板·配件）       | 变更     | 替换为 Kingaut 数据（20/4/9/30/3）；摘要与颜色色块改版                                                                                                       | T-2      |
| M02.F01 | glb 加载与挂点装配                           | 变更     | 占位装配按腿数/节数/形状/布局/驱动重写；manifest 类别改 frame/controller/handset/accessories；挂点改 mount_top/mount_controller/mount_handset + 3 个配件挂点 | T-3      |
| M02.F02 | 材质与颜色切换                               | 变更     | 颜色选项（白/黑/灰/OEM 占位色）切桌架配色；桌面用固定占位木色（`TOP_COLOR`）                                                                                 | T-3      |
| M02.F03 | 升降动画                                     | 变更     | 行程区间由 20 款桌架官网可调高度驱动；默认高度 750 mm                                                                                                        | T-3      |
| M02.F04 | 视角控制与快照截取                           | 变更     | 快照命名改 `desk-config-<frame>-<color>-<ts>.png`；文案/用途去掉「供报价单 PDF 使用」                                                                        | T-5      |
| M03.F01 | 阶梯价与 MOQ                                 | 删除     | 价格整体移出（`src/pricing/*` 与测试移至 `_work/stale-kingaut-rewrite/`）；功能树 M03 模块与 M03.F01–F04 已标已废弃（2026-12-20 人工批准回写）               | T-4      |
| M03.F02 | 装柜量（20GP/40HQ）                          | 删除     | 同上                                                                                                                                                         | T-4      |
| M03.F03 | EXW/FOB 参考价                               | 删除     | 同上                                                                                                                                                         | T-4      |
| M03.F04 | 包装尺寸与毛重                               | 删除     | 同上                                                                                                                                                         | T-4      |
| M04.F01 | RFQ 表单（邮箱/国家/数量/插头标准/OEM 贴牌） | 变更     | 请求 `config` 改为 Kingaut 五字段（手摇电子件置 null）；表单字段不变                                                                                         | T-5      |
| M04.F02 | WhatsApp 一键带参                            | 变更     | 消息改五类标签；手摇桌架省略控制器/手控板行；短链参数改新 query 字段                                                                                         | T-5      |
| M05.F01 | PDF 生成（Logo/配置清单/快照/装柜/价格）     | 删除     | 报价单 PDF 模型/文档/下载函数/测试移出；功能树 M05.F01 已标已废弃（2026-12-20 人工批准回写）                                                                 | T-4      |
| M05.F02 | 规格书下载                                   | 变更     | 重写为 Kingaut 参数规格书（20 桌架参数 + 颜色/控制器/手控板/配件；无价格/MOQ/装柜）；字体子集重跑                                                            | T-4      |
| M06.F01 | 多语言路由（中/英）                          | 变更     | i18n 词典替换为选配参数/出图/询价口径（109 key），移除 price.*/doc.quotation/quotation toast                                                                 | T-2      |
| M06.F02 | SEO 元数据与结构化数据                       | 变更     | seo.title/description 去掉 EXW/FOB 参考价口径，保留 canonical/hreflang/JSON-LD 结构                                                                          | T-2      |
| M06.F03 | 响应式双栏布局                               | 变更     | `priceStrip*` 改为 `specStrip*`（选配参数带）；sticky 画布、悬浮控件、sticky 页头/页脚不变                                                                   | T-2      |

## 5. 流程影响

无（`docs/design/flow-function-map.md` 仍为空模板，未引用本需求）。

## 6. 风险与回滚

| 风险                                                                              | 影响面                                      | 缓解                                                                                                                                                                   | 回滚方式                                               |
| --------------------------------------------------------------------------------- | ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------ |
| 功能树仍登记 M03.F01–F04、M05.F01 为规划状态（已关闭）                            | 功能树与实现短期不一致；废弃须人裁          | 2026-12-20 人工 `--approve` 后已回写功能树（M03 模块与 M03.F01–F04、M05.F01 → 已废弃；M05 模块名同步为「规格书」），令牌已消费并归档 `.state/tree-change.applied.json` | 丢弃提案即保持原树                                     |
| 官网参数个别异常（XD06-2-3T120 与 XD05-2-3T90 等两节款标注与三节款相同行程/速度） | 规格书展示可能与实物有出入                  | 保留官网原文不擅改；REQ 澄清记录留痕，交付后由业务员用客户资料复核                                                                                                     | 改 catalog 数据单点即可                                |
| 3D 桌面尺寸与 OEM 色为占位渲染值（非官网参数）                                    | 视觉与实物尺寸/颜色存在偏差                 | 代码注释与 REQ 明示「占位渲染口径」；官网推荐桌面范围按原文展示在参数区                                                                                                | 调整 `desk-layout.ts` 占位表或 `palette.ts`            |
| 官网 60 个产品 ID 中手控板/控制器仅取名称与数量，未抓详情参数                     | 规格书只列型号清单，无控制器/手控板电气参数 | 与用户范围一致（只列清单）；后续需要时补抓后加字段                                                                                                                     | 追加 catalog 字段与 PDF 行                             |
| 移除价格/报价单被外部引用                                                         | 旧文档/部署清单提到报价单                   | 已更新 `docs/conventions/deploy.md` 冒烟项与旧 REQ 变更说明；代码与测试全量 grep 无残留                                                                                | git 回滚 + `_work/stale-kingaut-rewrite/` 可恢复旧模块 |

## 7. 后续变更（2026-12-20）：规格书 PDF 按当前选配输出

用户反馈「下载规格 PDF 没有按选中的配件出 PDF」——根因是 `buildSpecSheetModel(now)` 未接收当前 `selection`，PDF 只输出固定目录。改为「全目录 + 本次选配区块」：

- `src/pdf/labels.ts` 新增双语标签 `selectionTitle`（本次选配 / Current Selection）、`selectedBadge`（已选 / Selected）、`manualElectronics`（手摇款，无需此电子件 / Manual crank — not applicable）、`noneSelected`（未选配件 / None selected）。
- `src/pdf/spec-sheet-model.ts`：`buildSpecSheetModel(now, selection = DEFAULT_SELECTION)` 新增 `selectionRows`（桌架型号+名称 / 颜色 / 控制器 / 手控板 / 配件，配件为空显示「未选配件」，手摇桌架电子件显示「手摇款，无需此电子件」）、`selectedIds`、`selectedFrameModel`；未知选配 id 直接抛错不回落。
- `src/pdf/spec-sheet-document.tsx`：intro 后渲染「本次选配」区块；桌架/颜色/控制器/手控板/配件清单中当前选中项加粗并高亮，选中桌架行加「已选」徽标。
- `src/pdf/download.ts`：`downloadSpecSheetPdf(selection, now)` 透传当前选配，文件名改为 `desk-spec-sheet-<桌架型号>-<日期>.pdf`；`ConfigureClient.handleSpecSheetPdf` 传入当前 `selection`。
- 字体子集重跑：423 chars（Regular 164,044 B / Bold 164,836 B）。
- 测试先红后绿：`tests/pdf/spec-sheet-model.test.ts` 新增 3 条（选配区块逐项对应、手摇/未选配件/默认选配、未知选配抛错）；`tests/pdf/render.test.ts` 新增按选配（手摇 + 线槽 + 蛇形管）渲染合法 PDF。全量 19 files / 87 tests 全过；`tsc --noEmit` exit 0；eslint 0 error（仅模板既有 warning 1）。
- 浏览器实测（/zh，api 127.0.0.1:8787 + web 127.0.0.1:3100）：选「灰色」+「线槽」+「电脑主机托架」→ 点「下载规格书 PDF」→ toast 显示文件名 `desk-spec-sheet-XD04-3-2T-2026-12-19.pdf`，无失败提示；无新增 console error（仅 three.js 既有弃用 warning）。
- 样张验证：用同一选配渲染 PDF 到 `_work/spec-sheet-selection-sample.pdf`，解析 PDF 文本确认含「本次选配 / Current Selection」及 XD04-3-2T、灰色 / Gray、XC02、XS04A、线槽、电脑主机托架 / Cable tray, CPU holder 与「已选」标记。

## 8. 后续变更（2026-12-20）：桌板选配与 2D 官网尺寸图（REQ-2026-008）

同一批迭代（详见 `REQ-2026-008-desktop-options-and-2d-drawing.md`）对本需求已回写功能做增量调整：

- M01.F03 选项集：新增 桌板形状 7 / 桌板尺寸 7 / 桌板花色 11（取自参考站 3d.funtetw.com，非 Kingaut 官网参数）；「颜色」显示名改为「桌脚颜色」，category id 与 URL 字段仍为 `color`。
- M02.F02 材质与颜色切换：桌面不再用固定占位木色 `TOP_COLOR`，改由所选桌板花色（`TOP_FINISH_COLORS`）驱动；桌面宽深由桌板尺寸驱动；桌面轮廓由桌板形状驱动（`desk-model.tsx` ExtrudeGeometry 占位近似）；本节的「桌面用固定占位木色」已被本变更取代。
- M02.F04 视角控制与快照截取：2D 模式（俯视）覆盖显示当前所选桌架的 Kingaut 官网带尺寸示意图（`public/frames/drawings/<frame-id>.jpg`，`FrameOption.drawingSrc`）；快照命名不变。
- M04.F01 / M04.F02 / M05.F02：RFQ config、WhatsApp 消息与规格书 PDF（本次选配 8 行 + 桌板三节目录节）同步新增 topShape/topSize/topFinish，颜色标签改桌脚颜色；字体子集重跑 461 chars。
- 测试基线由 19 files / 87 tests 扩展为 19 files / 93 tests 全过；门禁见 REQ-2026-008 第 7 节。
