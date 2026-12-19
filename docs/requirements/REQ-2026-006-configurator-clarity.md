# REQ-2026-006 选配器清晰度改版：首屏直出 3D + 价格紧贴选项 + 画布悬浮控件

| 项       | 值                                                                       |
| -------- | ------------------------------------------------------------------------ |
| 提出人   | 用户（2026-12-20 对标 FUNTE 3D 配置器后的清晰度改版要求，选 P0+P1 全量） |
| 提出日期 | 2026-12-20                                                               |
| 优先级   | P0                                                                       |
| 状态     | 已完成                                                                   |
| 关联 ADR | —                                                                        |

## 1. 需求描述

> 由来：用户对比参考站 `https://3d.funtetw.com/`（FUNTE 升降桌 3D 配置器）后提出「没有它清晰」。同视口 1264×749 实测差距：参考站首屏即 3D + 选项 + 大字总价 + 配置摘要行 + 画布悬浮旋转/2D/升降控件 + 色块选花色；我们 /zh 首屏被英雄区 + 三张亮点卡占满（画布 top=393），左侧卡片被拉到 2004px 高（画布下约 1540px 空白），价格卡在配置项下方 700px，改配置时看不到模型与价格，选项是文字胶囊 + 原生小复选框。

改版范围（用户裁定 P0 + P1 全部）：

- **P0**：① /zh 首屏直出 3D 选配器（英雄区收紧，亮点卡下移到选配器之后）；② 画布卡片 sticky + 收紧（消除空白）；③ 参考价（EXW/FOB 单价 + 装柜量）做成画布下方价格条，随 sticky 与选项同屏；④ 画布上方当前配置摘要行；⑤ 材质改语义色块 + 配件改整行可点按钮（aria-pressed）。
- **P1**：⑥ 画布内悬浮控件（视角预设、重置视角、2D 俯视/3D 互切、升降高度 ±10 mm 步进、下载快照）；⑦ 顶部品牌条（XR·DESK + 页内锚点 + WhatsApp + 中英切换）+ 页脚 + 全宽主行动按钮（下载报价单 PDF / 提交 RFQ）；⑧ 三步引导（选配参数 → 查看参考价 → 出图与询价）。

保留不动：EXW/FOB 双价与明细、MOQ/阶梯折扣、20GP/40HQ 装柜量、双语 PDF 报价单与规格书、RFQ 表单与代理、WhatsApp 带参、中英双语与 SEO 元数据/JSON-LD。

### 澄清记录

| 疑问                              | 澄清结论                                                                                                                                          | 澄清人                 | 日期       |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- | ---------- |
| 参考站的「2D」我们有没有？        | 无独立 2D 渲染；用现有 `top`（俯视）相机预设做「2D 俯视 ↔ 3D 视角」切换按钮，不新增渲染管线，挂在 M02.F04 视角控制                                | 控范围                 | 2026-12-20 |
| 材质色块颜色从哪来？              | 禁止裸色：在 `globals.css` 增加 `--swatch-oak/walnut/maple` 语义 token（`@theme inline` 映射成 `bg-swatch-*`），组件只引用 token 类               | web 铁律               | 2026-12-20 |
| 价格条放哪？                      | 画布下方（sticky 卡片内）显示 EXW/FOB 单价与 20GP/40HQ 装柜量；价格明细卡仍在右栏第二张（含数量输入、总价、箱规毛重、口径）                       | 改配置时同屏可见       | 2026-12-20 |
| 落地页要不要 PageHeader？         | 落地页英雄区已承担标题，`ConfigureClient` 增 `showHeader` 开关，落地页传 `false`；`/configure` 仍渲染 PageHeader（保持「功能页统一 PageHeader」） | 去重复标题             | 2026-12-20 |
| 升降高度还是滑块？                | 改为画布悬浮 −/+ 步进（10 mm，`stepHeight` 夹到行程区间），行程区间放 title 提示                                                                  | 对齐参考站画布悬浮控件 | 2026-12-20 |
| REQ-2026-005 的旧布局 AC 怎么办？ | AC-13/AC-14 中旧首屏顺序与旧布局取值由本需求取代（REQ-005 加替代说明）；路由/i18n/SEO/RFQ/WhatsApp 验收不变                                       | 需求流水 vs 余额       | 2026-12-20 |

## 2. 验收标准

| 编号  | 场景（给定）                | 操作（当）                              | 预期（则）                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ----- | --------------------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| AC-1  | LANDING_LAYOUT 新契约       | 断言布局类                              | splitGrid 含 grid/items-start/lg:grid-cols-[minmax(0,1fr)_400px]；canvasCard 含 py-0/lg:sticky/lg:top-20；canvasStage 含 relative；canvasOverlay 含 absolute/pointer-events-none 且组含 pointer-events-auto；snapshotButton 含 absolute；summaryBar 含 border-b；priceStrip 含 grid；header 含 sticky 且 headerInner 含 h-14；footer 含 border-t；steps 含 grid；anchorTarget 含 scroll-mt-；canvasOrder/panelOrder 仍为 order-1/order-2；canvasHeight 仍含 h-[320px]/sm:h-[460px]；page 仍含 max-w-6xl/px-4 |
| AC-2  | LIFT_STEP_MM 与 stepHeight  | 逐档步进与越界                          | LIFT_STEP_MM=10；+10/−10 正常步进；1170 再升仍 1170、710 再降仍 710（frame-single-2s）；frame-dual-3s 580 再降仍 580；未知桌架抛错                                                                                                                                                                                                                                                                                                                                                                           |
| AC-3  | describeSelection           | 中英摘要与配件                          | 默认配置 zh「1400×700 mm · 橡木 · 双电机两节柱 · 基础手控器」、en「1400×700 mm · Oak · Dual motor, 2-stage column · Basic handset」；配件按顺序追加在末尾且无尾部分隔符；未知选项抛错                                                                                                                                                                                                                                                                                                                        |
| AC-4  | materialSwatchClass         | 遍历材质目录                            | 每个材质返回 `bg-swatch-*` 语义 token 类且不含 `#`；未知材质抛错（对应 globals.css 的 --swatch-* token）                                                                                                                                                                                                                                                                                                                                                                                                     |
| AC-5  | swapLocalePath              | 各路径切换语言                          | /zh→/en；/zh/configure→/en/configure；/en/configure→/zh/configure；/→/en；null→/zh；/configure→/en/configure                                                                                                                                                                                                                                                                                                                                                                                                 |
| AC-6  | 浏览器 /zh 首屏（1264×749） | 打开 /zh                                | 页头（XR·DESK、选配/询价锚点、WhatsApp 咨询、中文/EN，sticky 高 57）；英雄区 + 三步引导；配置摘要行「当前配置 1400×700 mm · 橡木 · 双电机两节柱 · 基础手控器」；画布 662×460 且顶 283（整幅落在首屏 749 内）；材质 3 个色块按钮；配件为整行按钮；页脚存在                                                                                                                                                                                                                                                    |
| AC-7  | 浏览器 /zh 滚动             | 滚到 scrollY=900                        | 左侧画布卡片 sticky 保持可见（canvas top=126），摘要行 + 画布 + 价格条（EXW 单价（折后）/FOB 单价（折后）/20GP 装柜/40HQ 装柜）同屏；右栏滚到价格明细/报价单/RFQ                                                                                                                                                                                                                                                                                                                                             |
| AC-8  | 浏览器 /zh 交互             | 选材质、加配件、步进高度、2D 切换、重置 | 胡桃木 → 摘要变胡桃木且 EXW 238.00→250.00；理线槽 → 摘要追加「· 理线槽」且 262.00；+10/−10 正常、连降夹到 710 mm；2D 俯视 ↔ 3D 视角 按钮互切；重置配置恢复默认（橡木/238.00）；控制台 0 error                                                                                                                                                                                                                                                                                                                |
| AC-9  | 浏览器 /en                  | 打开 /en                                | lang=en-US；title 本地化；摘要英文；三步英文；3 个英文材质色块按钮；页头语言链接 中文→/zh（无 aria-current）、EN→/en（aria-current=page）                                                                                                                                                                                                                                                                                                                                                                    |
| AC-10 | 浏览器 /zh/configure        | 打开 /zh/configure                      | 保留 PageHeader（3D 选配演示 + 描述）；不渲染三步引导；页头语言切换链接保留子路径（/zh/configure、/en/configure）                                                                                                                                                                                                                                                                                                                                                                                            |
| AC-11 | 带三 env 执行 next build    | 查看产物                                | exit 0；/[locale] 与 /[locale]/configure 仍 SSG（zh/en 共 4 页）+ /_not-found；/api/health、/api/rfq 动态；middleware 34.3 kB                                                                                                                                                                                                                                                                                                                                                                                |

## 3. 任务拆解

| 任务 ID | 任务描述                                                                                                                                                                                                       | 类型 | 负责人 | 预估 | 状态 |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- | ------ | ---- | ---- |
| T-1     | 红阶段：改 tests/landing/layout.test.ts（3 条）+ 新增 tests/config/summary.test.ts（3 条）+ lift/translator 各补 1 条                                                                                          | 测试 | 模型   | 0.3h | 完成 |
| T-2     | 纯逻辑：locales.ts（swapLocalePath/LOCALE_LABELS）、lift.ts（LIFT_STEP_MM/stepHeight）、config/summary.ts（describeSelection/materialSwatchClass）、globals.css --swatch-* token                               | 实现 | 模型   | 0.5h | 完成 |
| T-3     | 词典：zh/en 各新增 18 key（steps/summary/footer/nav/price.detailTitle/view.reset/view.toggle2d/toggle3d/config.heightUp/Down）                                                                                 | 实现 | 模型   | 0.2h | 完成 |
| T-4     | UI：SiteHeader/SiteFooter/LocaleSwitch；[locale]/layout 壳层；page 首屏重排；ConfigureClient 重写（sticky 卡 + 摘要行 + 悬浮控件 + 价格条 + 材质色块 + 配件整行按钮 + 全宽主按钮）；RfqForm 提交按钮改 lg 全宽 | 实现 | 模型   | 1.2h | 完成 |
| T-5     | 验证：vitest 全量 + TRACE_MAP 刷 trace + prettier/eslint/tsc + next build + 浏览器实测 + 门禁 L0–L5                                                                                                            | 验证 | 模型   | 0.5h | 完成 |

## 4. 功能影响

| 功能 ID | 功能名称                           | 影响类型 | 说明                                                             | 关联任务        |
| ------- | ---------------------------------- | -------- | ---------------------------------------------------------------- | --------------- |
| M01.F03 | 选项集（尺寸·材质·桌架·电机·配件） | 修改     | 配置摘要（describeSelection）与材质色块映射（语义 token）        | T-1 / T-2       |
| M02.F03 | 升降动画                           | 修改     | 新增画布悬浮高度步进纯函数 stepHeight（±10 mm、夹行程）          | T-1 / T-2 / T-4 |
| M02.F04 | 视角控制与快照截取                 | 修改     | 视角预设/重置视角/2D 俯视切换/下载快照移入画布悬浮控件           | T-4             |
| M03.F03 | EXW/FOB 参考价                     | 修改     | 画布下价格条（EXW/FOB 单价 + 20GP/40HQ）与价格明细卡分区展示     | T-4             |
| M04.F01 | RFQ 表单                           | 修改     | 提交按钮改全宽 lg 主行动按钮；WhatsApp 入口进页头/RFQ 卡         | T-4             |
| M06.F01 | 多语言路由（中/英）                | 修改     | swapLocalePath 语言切换保留子路径；页头语言切换                  | T-1 / T-2 / T-4 |
| M06.F03 | 响应式双栏布局                     | 修改     | 首屏直出选配器、画布卡片 sticky、页头/页脚壳层、三步引导、价格条 | T-1 / T-2 / T-4 |

## 5. 流程影响

落地页（/[locale]）首屏流程改为：品牌条 → 英雄区一行 → 三步引导 → 3D 画布（摘要 / 悬浮视角·高度·快照 / 价格条）｜右栏配置项 → 价格明细 → 报价单与规格书 → RFQ；亮点卡下移到选配器之后。WhatsApp 配置短链仍指向 `/[locale]/configure`。

## 6. 风险与回滚

| 风险                      | 影响面         | 缓解                                                                                                        | 回滚方式                               |
| ------------------------- | -------------- | ----------------------------------------------------------------------------------------------------------- | -------------------------------------- |
| sticky 卡片在矮屏盖住内容 | 桌面小高度窗口 | 卡片约 590px 高（摘要 37 + 画布 460 + 价格条 90），视口 ≥ 670px 可完整展示；移动端不启用 sticky（lg: 前缀） | 去掉 canvasCard 的 lg:sticky/lg:top-20 |
| 悬浮控件挡住画布拖拽      | 交互           | 覆盖层 pointer-events-none，仅按钮组 pointer-events-auto；浏览器实测视角/材质/高度可点                      | 调整 overlay 类                        |
| 新色块引入裸色            | L0/L2 规则     | 颜色只写进 globals.css 语义 token（--swatch-_），单测断言只出现 bg-swatch-_                                 | 回退 token 与映射                      |
| 步骤条过长挤压首屏        | 首屏           | 三步为 grid 3 列，浏览器实测画布整幅在首屏内（top 283 + 460 = 743 < 749）                                   | 收短 steps 文案或改单行                |
| 词典两侧缺 key            | 全站 UI        | 既有测试锁 zh/en key 集合一致；本次新增 18 key 已两侧同步                                                   | 补 key                                 |

## 7. 实施记录

- 2026-12-20 红阶段：更新 `tests/landing/layout.test.ts`（3 条新契约断言），新增 `tests/config/summary.test.ts`（摘要 2 条 + 色块 1 条），`tests/scene/lift.test.ts` 加 stepHeight 1 条，`tests/i18n/translator.test.ts` 加 swapLocalePath 1 条；
  `npx --no -- vitest run tests/landing/layout.test.ts tests/config/summary.test.ts tests/scene/lift.test.ts tests/i18n/translator.test.ts` 红：4 files failed / 5 failed + summary 模块缺失。
- 2026-12-20 实现：`src/i18n/locales.ts`（swapLocalePath、LOCALE_LABELS）、`src/scene/lift.ts`（LIFT_STEP_MM、stepHeight）、`src/config/summary.ts`（SUMMARY_SEPARATOR、describeSelection、materialSwatchClass）、`src/app/globals.css`（--swatch-oak/walnut/maple + @theme inline --color-swatch-*）、`src/landing/layout.ts`（重写布局契约）、`src/i18n/resources.ts`（zh/en 各 +18 key）。
- 2026-12-20 组件：新增 `src/components/app/{site-header,site-footer,locale-switch}.tsx`；`src/app/[locale]/layout.tsx` 挂页头页脚；`src/app/[locale]/page.tsx` 首屏重排（英雄区收紧 + 三步引导 + ConfigureClient showHeader=false + 亮点卡下移）；重写 `src/components/configure/configure-client.tsx`（sticky 卡 + 摘要行 + 画布悬浮视角/高度/快照 + 价格条 + 材质色块 + 配件整行按钮 + 价格明细/文档/RFQ 全宽主按钮）；`rfq-form.tsx` 提交按钮 size=lg w-full。
- 2026-12-20 绿阶段：同上 4 个测试文件 16 条全绿。
- 2026-12-20 静态检查：`tsc --noEmit` 修一处 `segments[0]` 收窄后 exit 0；eslint 0 error（仅模板 src/db 既有 warning 1 条）；prettier --write src tests。
- 2026-12-20 trace 刷新：`TRACE_MAP=1 npx --no -- vitest run` → **23 files / 100 tests 全过**（新增 tests/config/summary.test.ts）。
- 2026-12-20 next build（三 env）：exit 0；/[locale] 与 /[locale]/configure 仍 SSG（zh/en 共 4 页）+ /_not-found；/api/health、/api/rfq 动态；middleware 34.3 kB。
- 2026-12-20 浏览器实测（headless Chrome @ http://127.0.0.1:3100，api 127.0.0.1:8787 在跑）：
  - /zh 首屏：header 高 57 sticky、canvas 662×460 top=283、摘要行/三步引导/页脚/3 个材质色块按钮均在；scrollH 2342；
  - 滚动 scrollY=900：canvas top=126（卡片 sticky），EXW 单价标签可见（top≈599），价格条与画布同屏；
  - 交互：胡桃木→摘要「胡桃木」+ EXW 250.00；理线槽→摘要追加「· 理线槽」+ 262.00；高度 750→760→770→（连降夹到 710 mm），行程提示「行程 710–1170 mm」；2D 俯视 ↔ 3D 视角切换正常；重置配置恢复「橡木」/EXW 238.00；控制台 error 0；
  - /en：lang=en-US、title 本地化、摘要「1400×700 mm · Oak · Dual motor, 2-stage column · Basic handset」、三步英文、3 个英文色块按钮、语言切换 EN=aria-current=page；
  - /zh/configure：保留 PageHeader、无三步引导、语言切换 href 保留子路径（/zh/configure、/en/configure）。
- 2026-12-20 门禁：`py -3 scripts/gate.py -p desk-configurator-web` exit 0（见最终回报）。
- 未做/未验证：移动端断点未在真机/缩窄视口下实测（仅 Tailwind 断点类 + flex-wrap 兜底）；参考站为 B2C（无 B2B 价/FOB/PDF/RFQ），未对齐购物车与 2D 出图。

## 后续变更（2026-12-20）

REQ-2026-007 取代本文的参考价相关部分：画布下方 `priceStrip`（EXW/FOB/装柜）改为选配参数带 `specStrip*`（可调高度/行程/最大负荷/推荐桌面）；右栏价格明细卡改为「选配参数」卡；材质色块改为颜色色块（`colorSwatchClass`，token `--swatch-white/black/gray/oem`）；报价单 PDF 按钮移除，仅保留规格书 PDF。sticky 画布、悬浮控件、摘要行、三步引导、页头页脚与响应式双栏均保留。

用户追加指令（2026-12-20）「选配参数 / 3D 出图 / 提交询价 与 为什么用 3D 选配 这两块界面上可以不需要，专注中间那块；另外 3D 展示那块区域高度可以稍微少一点，给底部给一点留白」：落地页 `/zh`、`/en` 移除三步引导与亮点卡区块（`src/app/[locale]/page.tsx` 仅保留英雄区 + `ConfigureClient`）；删除 `LANDING_LAYOUT.steps` / `step` / `highlightGrid` 与词典 `steps.*` / `highlight.*`；`CANVAS_BOTTOM_GAP_PX = 16`，`fitCanvasCardHeight` 底部留 16px（`canvasCard` 回退高度 `calc(100vh-6rem)`）；测试先红后绿同步断言。浏览器实测（1264×749）：`/zh`、`/en` 均无三步/亮点文案；卡片滚动前 top=153/h=580、滚动后 top=80/h=653，bottom 均 733（底边留白 16px）。

用户追加指令（2026-12-20）「右边桌架可以分成两部分，一部分是单腿，两腿等，点击单腿后在出来单腿两节，单腿三节等」：`src/config/catalog.ts` 新增 `FRAME_LEGS_ORDER = [1,2,3,4]` 与 `framesByLegs(legs)`；`ConfigureClient` 右栏桌架改为两级——先选腿数组（单腿/双腿/三腿/四腿，复用 `spec.legs.*` 文案），再展示该组具体型号；点击腿数组切换时自动选中该组首款。测试 `tests/config/catalog.test.ts` 先红后绿新增分组覆盖断言（单腿 2 / 双腿 9 / 三腿 8 / 四腿 1 = 20）。浏览器实测：默认双腿 9 款；点「单腿」出「单腿两节矩形桌架 / 单腿三节矩形桌架」并选中首款；点单腿三节摘要更新；点三腿出 8 款、点四腿出 1 款，摘要与参数带同步。

用户追加指令（2026-12-20）「页面不要限制宽度，应该最大化，那样 3D 展示内容可以更加详细」「3d 展示部分高度没有顶到底」：`LANDING_LAYOUT.page` / `headerInner` / `footerInner` 去掉 `mx-auto max-w-6xl` 改为 `w-full`；桌面端 `canvasCard` 改为 `lg:flex lg:flex-col lg:h-[var(--canvas-card-h,calc(100vh-5rem))]`，新增纯函数 `fitCanvasCardHeight(viewportHeight, cardTop)`（顶部取 `max(cardTop, 80)`，底边始终恰好贴视口底且不超出；`ConfigureClient` 在挂载/滚动/resize 时以 rAF 写入 CSS 变量），画布区 `canvasHeight` 为 `lg:h-auto lg:min-h-0 lg:flex-1` 吃满卡片剩余高度（移动端仍 `h-[320px] sm:h-[460px]`）；`tests/landing/layout.test.ts` 先红后绿同步断言（含 `fitCanvasCardHeight` 7 组边界）。浏览器实测 1264×749 视口：main/headerInner/footerInner 均 1249 宽、`maxWidth: none`；滚动 0/50/200/500px 时卡片 top=237/187/80/80、高 512/562/669/669、bottom 均为 749（bottomGap=0，不超出）。
