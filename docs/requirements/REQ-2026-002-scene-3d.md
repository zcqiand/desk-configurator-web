# REQ-2026-002 3D 画布：占位装配、材质切换、升降动画、视角与快照

| 项       | 值                                                             |
| -------- | -------------------------------------------------------------- |
| 提出人   | 用户（立项计划 _work/2026-12-19-desk-configurator-plan.md B3） |
| 提出日期 | 2026-12-19                                                     |
| 优先级   | P0                                                             |
| 状态     | 已完成                                                         |
| 关联 ADR | —                                                              |

## 1. 需求描述

> 原话（计划书 B3）：R3F + drei 组件拆分（桌板/桌腿/电机/手控器/配件），挂点命名契约写进 `assets/manifest.json`（glb 节点名 ↔ 配置项）。`useFrame` + `ref` 做升降动画，**禁止把每帧状态塞进 React setState**。快照：`gl.domElement.toDataURL('image/png')` —— 必须 `preserveDrawingBuffer: true` 或同帧截取，否则截出空白图（已知坑）。3D 资产（Blender → glb，Draco + KTX2，整套 ≤5MB）属内容生产，不在门禁面；代码侧只需 manifest + 占位 glb。资产到位前用程序化几何体占位。验证：门禁 + 浏览器人工看一次三档配置切换与升降。

理解：在 B2 配置内核之上落地「3D 画布」功能（M02），交付可交互的 `/configure` 演示页：

1. 挂点/节点命名契约文件 `assets/manifest.json` + 解析与自洽校验（zod）；
2. 程序化占位装配：纯 TS 布局函数由配置 + 高度算出所有部件几何与颜色，R3F 组件只做薄渲染；
3. 材质与颜色切换：桌面颜色取自材质配色表；
4. 升降动画：纯 TS 升降步进，`useFrame` + `ref` 驱动，无每帧 setState；
5. 视角控制（front / iso / side / top 预设 + OrbitControls）与快照截取（`preserveDrawingBuffer: true`）。

### 澄清记录

| 疑问                     | 澄清结论                                                                                            | 澄清人               | 日期       |
| ------------------------ | --------------------------------------------------------------------------------------------------- | -------------------- | ---------- |
| glb 资产未到位怎么办？   | 先落 `assets/manifest.json` 契约 + 程序化占位几何体；资产到位后按 manifest 节点名替换，不改渲染入口 | 计划书 B3 原文       | 2026-12-19 |
| 3D 测试深度？            | D4=A：布局/升降/相机/快照/manifest 抽纯 TS 单测；R3F 组件薄渲染不进 L4                              | 计划书 §2 D4=A       | 2026-12-19 |
| 快照空白坑怎么防？       | Canvas GL 选项导出为常量 `SNAPSHOT_GL_OPTIONS`（`preserveDrawingBuffer: true`）并被单测锁定         | 计划书 B3 已知坑     | 2026-12-19 |
| 3D 颜色用 CSS token 吗？ | 否：3D 材质颜色来自 `src/scene/palette.ts` 数据表；UI 样式仍只用 globals.css 语义 token             | 项目 CLAUDE.md 铁律  | 2026-12-19 |
| 测试挂什么粒度 ID？      | 挂 M02 的 F 级 ID（M02.F01–F04）；I 级子项待 UI 交付单元稳定后另提 tree-change                      | 与 REQ-2026-001 一致 | 2026-12-19 |
| 新增依赖？               | `three` + `@react-three/fiber` + `@react-three/drei` + `@types/three`，走 npmmirror                 | 计划书 B3            | 2026-12-19 |

## 2. 验收标准

| 编号  | 场景（给定）                                         | 操作（当）                                         | 预期（则）                                                                                                 |
| ----- | ---------------------------------------------------- | -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| AC-1  | `assets/manifest.json`                               | 调用 parseManifest 与 validateManifest(catalog)    | 解析成功（schema=1、unit=mm），问题列表为空                                                                |
| AC-2  | 选项集中每个 size / frame / motor / accessories 选项 | 调用 resolveAssetNode                              | 均解析出非空 glb 节点名；缺失覆盖、重名节点、未知父级、未知挂点选项均被 validateManifest 报出              |
| AC-3  | 默认配置                                             | 调用 buildDeskLayout                               | 包含 1 桌面、2 立柱、2 脚座、2 电机盒（双电机）、1 手控器；未选配件时不出现配件几何                        |
| AC-4  | 切换尺寸选项 / 调整高度                              | 调用 buildDeskLayout                               | 桌面尺寸的宽深等于所选尺寸选项 widthMm/depthMm；高度增加 Δ 时桌面 y 与立柱高同增 Δ                         |
| AC-5  | 切换材质选项                                         | 调用 buildDeskLayout                               | 桌面颜色等于该材质配色；选项集每个材质都在配色表中有值                                                     |
| AC-6  | 勾选配件                                             | 调用 buildDeskLayout                               | 理线槽 1 件、显示器支架 1 件、脚轮 4 件，各自 id 稳定                                                      |
| AC-7  | 各桌架行程区间                                       | 调用 clampHeight / createLiftState / setLiftTarget | 低于下限取 min、高于上限取 max、区间内原样；未知桌架抛错；每个 catalog 桌架都有行程区间                    |
| AC-8  | 升降状态距离目标若干 mm                              | 调用 stepLift                                      | 每次逼近 speed×dt，到达目标精确停下且不越过；dt ≤ 0 时不动                                                 |
| AC-9  | 视角预设 front / iso / side / top                    | 调用 resolveCameraPreset / cycleCameraPreset       | 四个预设位置互不相同；resolve 返回副本（改它不影响常量）；cycle 按固定顺序循环                             |
| AC-10 | 快照源                                               | 调用 captureSnapshot 与读取 SNAPSHOT_GL_OPTIONS    | null 源返回 null；合法 data url 原样返回；非 png data url 返回 null；GL 选项 preserveDrawingBuffer 为 true |
| AC-11 | 浏览器打开 `/configure`                              | 切换三档配置 + 升降 + 切换视角 + 点击快照          | 画布渲染、配置切换实时反映、升降平滑过渡、快照能下载出非空白 PNG（人工浏览器验收）                         |

## 3. 任务拆解

| 任务 ID | 任务描述                                                                        | 类型 | 负责人 | 预估 | 状态 |
| ------- | ------------------------------------------------------------------------------- | ---- | ------ | ---- | ---- |
| T-1     | 挂点契约 assets/manifest.json + src/scene/manifest.ts（zod 解析/解析节点/自检） | 实现 | 模型   | 0.5h | 完成 |
| T-2     | 配色表 src/scene/palette.ts + 占位布局 src/scene/desk-layout.ts                 | 实现 | 模型   | 0.5h | 完成 |
| T-3     | 升降纯逻辑 src/scene/lift.ts                                                    | 实现 | 模型   | 0.3h | 完成 |
| T-4     | 相机预设 src/scene/camera.ts + 快照 src/scene/snapshot.ts                       | 实现 | 模型   | 0.3h | 完成 |
| T-5     | R3F 薄渲染组件（DeskScene / DeskModel / CameraRig）+ /configure 交互页          | 实现 | 模型   | 1h   | 完成 |
| T-6     | 先红后绿测试 tests/scene/*.test.ts（挂 M02.F01–F04）                            | 测试 | 模型   | 1h   | 完成 |

## 4. 功能影响（需求与功能对齐的唯一位置）

| 功能 ID | 功能名称           | 影响类型 | 说明                                                                   | 关联任务              |
| ------- | ------------------ | -------- | ---------------------------------------------------------------------- | --------------------- |
| M02.F01 | glb 加载与挂点装配 | 新增     | manifest 解析/节点解析/自检 + 程序化占位装配布局（glb 文件待内容生产） | T-1 / T-2 / T-5 / T-6 |
| M02.F02 | 材质与颜色切换     | 新增     | 桌面材质配色表 + 布局按配置输出颜色 + R3F 材质绑定                     | T-2 / T-5 / T-6       |
| M02.F03 | 升降动画           | 新增     | 纯 TS 升降步进/夹取 + useFrame/ref 动画（无每帧 setState）             | T-3 / T-5 / T-6       |
| M02.F04 | 视角控制与快照截取 | 新增     | 相机预设 + OrbitControls + preserveDrawingBuffer 快照下载              | T-4 / T-5 / T-6       |

## 5. 流程影响

无（B3 为画布与演示页；主流程 / 落地页布局与 i18n 归 B7）。

## 6. 风险与回滚

| 风险                                      | 影响面                    | 缓解                                                                           | 回滚方式                           |
| ----------------------------------------- | ------------------------- | ------------------------------------------------------------------------------ | ---------------------------------- |
| R3F/drei 与 React 19 + Next 15 版本不兼容 | L3/L1/L2 门禁或浏览器运行 | 用 fiber 9.x + drei 10.x（React 19 支持线），走 npmmirror；tsc/eslint 门禁兜底 | 回退 package.json 与 scene 组件    |
| 快照截出空白图                            | M02.F04                   | preserveDrawingBuffer: true 常量 + 单测锁定；同帧截取                          | 保留常量，改调用时机               |
| 每帧 setState 造成卡顿                    | M02.F03                   | useFrame + ref 直接改 mesh 变换；高度目标才走 props                            | 回退 DeskModel 为静态渲染          |
| 程序化占位与未来 glb 资产命名漂移         | M02.F01                   | manifest 节点名契约 + validateManifest 覆盖校验（catalog 选项全覆盖）          | 资产接入时以 manifest 为准调节点名 |
| 新增 three 依赖体积大                     | 首屏                      | B7 按需 dynamic import 画布（当前 /configure 已使用 ssr:false 动态导入）       | 回退依赖                           |

## 7. 实施记录

- 2026-12-19 红阶段：先写 `tests/scene/{manifest,desk-layout,lift,camera-snapshot}.test.ts`（23 条 fnTest，挂 M02.F01–F04），
  `npx --no -- vitest run scene` 红：4 个套件全部 `Cannot find package '@/scene/...'`（实现未写）。
- 2026-12-19 绿阶段：实现 `src/scene/{palette,desk-layout,lift,camera,snapshot,manifest}.ts` + `assets/manifest.json`，
  同命令 4 文件 23 测试全绿；`TRACE_MAP=1 vitest run` 全量 50 测试（9 文件）全绿，trace 锚点：
  M02.F01 11 / M02.F02 1 / M02.F03 6 / M02.F04 5，inert 0。
- 2026-12-19 渲染层：`src/scene/{desk-scene,desk-model,camera-rig}.tsx` + `src/store/config.ts` + `/configure` 页面
  （`next/dynamic` ssr:false 挂载画布；useFrame + ref 驱动升降，无每帧 setState）。
- 2026-12-19 门禁：`py -3 scripts/gate.py -p desk-configurator-web` exit 0（L0–L5 全绿）。
- 2026-12-19 浏览器实测（headless Chrome @ /configure）：canvas 698×460 渲染成功；默认双电机两节柱下选「蓝牙 App 手控器」
  出现互斥提示，改选三节柱后提示消失且可选中；切胡桃木材质、勾显示器支架、切换视角到正面、点击「下载快照」
  出现「已生成配置快照」toast。控制台仅 three 内部 `THREE.Clock` 弃用 warning 与模板自带 favicon 404。
- 2026-12-19 打包：`npm run build` 编译与类型检查通过；失败点在预置模板的 `/api/health` 收集页面数据时
  `Cannot open database because the directory does not exist`（`data/` 目录缺失，属模板遗留，非 B3 范围）。
- 依赖：`three@^0.187.0`、`@react-three/fiber@^9.8.2`、`@react-three/drei@^10.7.9`、`@types/three@^0.187.0`（npmmirror）。

## 后续变更（2026-12-20）

用户反馈「3d 图像可以往上移动一点，目前放大时上面还有一大片空白」：`src/scene/camera.ts` 新增 `CAMERA_TARGET_Y = 400`，`iso`/`front`/`side` 相机与目标同步下移 300mm（iso `[2200,1400,2600]`、front `[0,800,3200]`、side `[3200,800,0]`，target 均 `[0,400,0]`；视角方向不变、桌体整体上移），`top` 改为 `[0,3200,1]` 保持视距 2800mm；`camera-rig.tsx` 的 OrbitControls 默认 target 同步为 `[0,CAMERA_TARGET_Y,0]`；`tests/scene/camera-snapshot.test.ts` 先红后绿增加 target 断言。浏览器实测：画布内桌体上移约 55px，上方空白由约 234px 降到约 181px，上下留白更均衡。

用户反馈（2026-12-20）「3d 与 http://gb.kingaut.com/products_detail/979692750935621632.html 产品展示图区别还是挺大的」：对照官网 XD04-3-2T 8 张展示图（两腿三节双电机矩形桌架）重写 `src/scene/desk-layout.ts` 占位装配——① 立柱改为三节伸缩（`COLUMN_STAGES` 高度比 0.46/0.32/0.22，宽度比 1/0.82/0.66，下粗上细）；② 脚座加高到 28mm、宽 45mm，并在前后端加 6mm 脚垫（`pad`）；③ 新增横梁 `crossbar` 与每腿顶部支撑轨 `top-rail-*`（`rail`）；④ 电机盒放大到 170×75×95 并向柱内偏移；⑤ 控制盒放大到 200×55×110 挂桌底；⑥ 电子款新增右前手控板 `handset`（150×18×55）；⑦ `palette.ts` 桌面改浅木色 `#d6bb8f`、灰色改银灰 `#b6bbc2`、白色 `#eef0f2`、电机/控制盒/手控板/脚垫调深。`tests/scene/desk-layout.test.ts` 先红后绿重写（三节柱比例与贴合、脚垫落地、横梁顶轨数量、手控板位置）。浏览器实测灰色款截图：浅木色桌面 + 银灰三节柱 + 宽脚座脚垫 + 横梁 + 控制盒 + 手控板，与官网样图构图一致。
