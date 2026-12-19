import type { ElectronicDetail } from "./catalog";

/**
 * 控制器 / 手控板官网详情数据（可人工维护，按目录 id 索引）。
 *
 * 数据来源：余姚兴欧特传动设备有限公司（KINGAUT）官网控制器与手控板产品详情页，
 * https://gb.kingaut.com/ （2026-12-20 抓取；页面快照与原始解析见根仓 _work/kingaut-product/）。
 * 口径：
 * - 文本保持官网中文原文（不翻译、不改写，含官网原笔误如 XK02「可接4个推杆和个操作器」）；
 * - specs 为官网「技术参数」表，保持官网顺序与原文；XK01/XK04「扩展功能」跨行单元格合并为
 *   「内置电池功能、RF接收器内置」；XSJ01/XSJ02 为官网双型号对照表；
 * - 同名多详情页取舍：XK03 取首个详情页（IP20/UL），XS08A 取首个详情页（黑色/七键/LED屏 145×33×35mm）；
 * - XS02 base 官网详情页无参数，三类数组均为空（不编造）。
 * - summary 为官网卖点/摘要；description 为官网产品描述；官网无对应内容时为空数组。
 */
export const CONTROLLER_DETAILS = {
  xc01: {
    summary: ["黑色/控制一台电机"],
    specs: [],
    description: [
      "控制器+电机是可升降办公桌的核心部分。 具有良好的启动、运行和停止功能。 我们可以根据您的办公需求，为每张桌子配置合理的电源控制系统。",
      "功能上，主要为单电机、双电机和三电机提供配套的控制器。",
      "外观方面，具有简洁紧凑、外观时尚等特点。",
      "节能方面，控制器应用于智能办公的驱动控制系统，功耗低，环保省电。",
    ],
  },
  xc02: {
    summary: ["黑色/控制两个电机"],
    specs: [],
    description: [
      "控制器+电机是可升降办公桌的核心部分。 具有良好的启动、运行和停止功能。 我们可以根据您的办公需求，为每张桌子配置合理的电源控制系统。",
      "功能上，主要为单电机、双电机和三电机提供配套的控制器。",
      "外观方面，具有简洁紧凑、外观时尚等特点。",
      "节能方面，控制器应用于智能办公的驱动控制系统，功耗低，环保省电。",
    ],
  },
  xc03: {
    summary: ["黑色/控制三电机"],
    specs: [],
    description: [
      "控制器+电机是可升降办公桌的核心部分。 具有良好的启动、运行和停止功能。 我们可以根据您的办公需求，为每张桌子配置合理的电源控制系统。",
      "功能上，主要为单电机、双电机和三电机提供配套的控制器。",
      "外观方面，具有简洁紧凑、外观时尚等特点。",
      "节能方面，控制器应用于智能办公的驱动控制系统，功耗低，环保省电。",
    ],
  },
  xc04: {
    summary: ["黑色/控制四电机"],
    specs: [],
    description: [
      "控制器+电机是可升降办公桌的核心部分。 具有良好的启动、运行和停止功能。 我们可以根据您的办公需求，为每张桌子配置合理的电源控制系统。",
      "功能上，主要为单电机、双电机和三电机提供配套的控制器。",
      "外观方面，具有简洁紧凑、外观时尚等特点。",
      "节能方面，控制器应用于智能办公的驱动控制系统，功耗低，环保省电。",
    ],
  },
  "xk01-xk01a": {
    summary: [
      "可控制最多2个推杆和1个操作器",
      "最大50W电源功率",
      "适合于家具市场的经济型设计",
    ],
    specs: [
      { label: "推杆数量", value: "1-2个推杆" },
      { label: "过载保护", value: "PTC保护" },
      { label: "输出电压 (VDC)", value: "24/29" },
      { label: "保险丝", value: "内置或外置" },
      { label: "输入电压(VAC)", value: "110或230" },
      { label: "电线长度", value: "3m" },
      { label: "变压器功率(W)", value: "50W" },
      { label: "防护等级", value: "IP43" },
      { label: "推杆插头", value: "4芯弯插" },
      { label: "环境温度", value: "+5 °C~+40 °C" },
      { label: "操作器插头", value: "弯插" },
      { label: "认证标准", value: "UL60601 /CE" },
      { label: "电源插头", value: "可选" },
      { label: "扩展功能", value: "内置电池功能、RF接收器内置" },
      { label: "颜色", value: "黑色或灰白色" },
      { label: "使用频率", value: "10%，最多2分钟连续工作" },
    ],
    description: [],
  },
  xk02: {
    summary: ["可接4个推杆和个操作器", "有外置备用电池可选、IP54"],
    specs: [
      { label: "推杆数量", value: "1-4个推杆" },
      { label: "使用频率", value: "10%，最多2分钟连续工作" },
      { label: "输出电压(VDC)", value: "24" },
      { label: "过载保护", value: "分路保护或总路保护（可选）" },
      { label: "输入电压 (VDC)", value: "110或230" },
      { label: "保险丝", value: "可从外面更换" },
      { label: "变压器功率(W)", value: "86/150/200" },
      { label: "电线长度", value: "3m" },
      { label: "推杆插头", value: "4芯弯插/弯插" },
      { label: "防护等级", value: "IP54" },
      { label: "操作器插头", value: "直插/弯插" },
      { label: "环境温度", value: "+5°C~+40°C" },
      { label: "电源插头", value: "可选" },
      { label: "认证标准", value: "CE" },
      { label: "颜色", value: "黑色或灰白色" },
    ],
    description: [],
  },
  xk03: {
    summary: ["可接1-5个推杆和1-2个操作器", "IP20,通过UL认证"],
    specs: [
      { label: "推杆数量", value: "1-5个推杆" },
      { label: "使用频率", value: "10%，最多2分钟连续工作" },
      { label: "输出电压 (VDC)", value: "24" },
      { label: "过载保护", value: "保险丝" },
      { label: "输入电压 (VDC)", value: "110或230" },
      { label: "保险丝", value: "可以从外面更换" },
      { label: "变压器功率 (W)", value: "86/150/200/360" },
      { label: "电线长度", value: "3m" },
      { label: "推杆插头", value: "4芯弯插" },
      { label: "防护等级", value: "IP20" },
      { label: "操作器插头", value: "直插" },
      { label: "环境温度", value: "+5°C~+40°C" },
      { label: "电源插头", value: "可选" },
      { label: "认证标准", value: "EN60601/UL60601/CE" },
      { label: "颜色", value: "黑色或灰白色" },
    ],
    description: [],
  },
  "xk04-xk04a": {
    summary: [
      "可控制最多2个推杆和1个操作器",
      "最大50W电源功率",
      "适合于家具市场的经济型设计",
    ],
    specs: [
      { label: "推杆数量", value: "1-2个推杆" },
      { label: "过载保护", value: "PTC保护" },
      { label: "输出电压(VDC)", value: "24/29" },
      { label: "保险丝", value: "内置或外置" },
      { label: "输入电压(VDC)", value: "110 或230" },
      { label: "电线长度", value: "3m" },
      { label: "变压器功率(W)", value: "50W" },
      { label: "防护等级", value: "IP43" },
      { label: "推杆插头", value: "4芯弯插" },
      { label: "环境温度", value: "+5 °C~+40 °C" },
      { label: "操作器插头", value: "弯插" },
      { label: "认证标准", value: "UL60601 /CE" },
      { label: "电源插头", value: "可选" },
      { label: "扩展功能", value: "内置电池功能、RF接收器内置" },
      { label: "颜色", value: "黑色或灰白色" },
      { label: "使用频率", value: "10%，最多2分钟连续工作" },
    ],
    description: [],
  },
  "xk05-xk06": {
    summary: ["可接1个推杆和1个操作器", "IP43，通过UL认证"],
    specs: [
      { label: "推杆数量", value: "1个推杆" },
      { label: "使用频率", value: "10%，最多2分钟连续工作" },
      { label: "输出电压 (VDC)", value: "24" },
      { label: "过载保护", value: "保险丝" },
      { label: "输入电压(VDC)", value: "110或230" },
      { label: "保险丝", value: "内置" },
      { label: "变压器功率(W)", value: "50W" },
      { label: "电线长度", value: "3m" },
      { label: "推杆插头", value: "4芯直插" },
      { label: "防护等级", value: "IP43" },
      { label: "操作器插头", value: "直插" },
      { label: "环境温度", value: "+5°C~+40°C" },
      { label: "电源插头", value: "可选" },
      { label: "认证标准", value: "UL/CE" },
      { label: "颜色", value: "黑色或灰白色" },
    ],
    description: [],
  },
} satisfies Record<string, ElectronicDetail>;

export const HANDSET_DETAILS = {
  xs08c: {
    summary: ["黑色/两键", "60×30.7×12.5mm"],
    specs: [],
    description: [
      "通过与控制器连接，手控板可以调节桌子的高度。 并且办公桌的高度可以通过LED屏幕数字显示。 此外，还有四个记忆位置。 客户可以通过这四个键设置自己想要的高度。",
      "风格上，我们提供各种风格的手控器。",
      "功能上，我们有两键、六键、七键、智能触摸屏等不同功能的手控器。",
    ],
  },
  xs08a: {
    summary: ["黑色/七键/LED屏", "145×33×35mm"],
    specs: [],
    description: [
      "通过与控制器连接，手控板可以调节桌子的高度。 并且办公桌的高度可以通过LED屏幕数字显示。 此外，还有四个记忆位置。 客户可以通过这四个键设置自己想要的高度。",
      "风格上，我们提供各种风格的手控器。",
      "功能上，我们有两键、六键、七键、智能触摸屏等不同功能的手控器。",
    ],
  },
  "wn18h32-w2": {
    summary: ["黑色/六键/LED屏", "120×20×17mm"],
    specs: [],
    description: [
      "通过与控制器连接，手控板可以调节桌子的高度。 并且办公桌的高度可以通过LED屏幕数字显示。 此外，还有四个记忆位置。 客户可以通过这四个键设置自己想要的高度。",
      "风格上，我们提供各种风格的手控器。",
      "功能上，我们有两键、六键、七键、智能触摸屏等不同功能的手控器。",
    ],
  },
  "wn18h45-w2": {
    summary: ["带儿童锁功能/LED屏", "120×20×17mm"],
    specs: [],
    description: [
      "通过与控制器连接，手控板可以调节桌子的高度。 并且办公桌的高度可以通过LED屏幕数字显示。 此外，还有四个记忆位置。 客户可以通过这四个键设置自己想要的高度。",
      "风格上，我们提供各种风格的手控器。",
      "功能上，我们有两键、六键、七键、智能触摸屏等不同功能的手控器。",
    ],
  },
  xs01: {
    summary: ["1-2个推杆", "黑色或灰白色"],
    specs: [],
    description: [],
  },
  xs02: {
    summary: ["1-2个推杆", "黑色或灰白色", "带LED灯"],
    specs: [],
    description: [],
  },
  xs02a: {
    summary: ["1-2个推杆", "黑色或灰白色"],
    specs: [],
    description: [],
  },
  "xs02a-2": {
    summary: ["1-2个推杆", "黑色或灰白色"],
    specs: [],
    description: [],
  },
  xs02u: {
    summary: ["1个推杆", "黑色或灰白色", "带USB接口"],
    specs: [],
    description: [],
  },
  "xs02-base": {
    summary: [],
    specs: [],
    description: [],
  },
  xs03: {
    summary: ["1-2个推杆", "黑色或灰白色"],
    specs: [],
    description: [],
  },
  xs04a: {
    summary: ["1个推杆", "黑色"],
    specs: [],
    description: [],
  },
  xs04b: {
    summary: ["1个推杆", "灰白色"],
    specs: [],
    description: [],
  },
  xs04c: {
    summary: ["1个推杆", "铝拉丝抛光"],
    specs: [],
    description: [],
  },
  xs04d: {
    summary: ["1个推杆", "黑色", "带LED灯"],
    specs: [],
    description: [],
  },
  xs04u: {
    summary: ["1个推杆", "黑色", "带USB接口"],
    specs: [],
    description: [],
  },
  xs05a: {
    summary: ["1个推杆", "铝拉丝抛光"],
    specs: [],
    description: [],
  },
  xs05b: {
    summary: ["2个推杆", "铝拉丝抛光"],
    specs: [],
    description: [],
  },
  xs06a: {
    summary: ["1-5个推杆", "黑色或灰白色"],
    specs: [],
    description: [],
  },
  xs06b: {
    summary: ["1-2个推杆", "黑色或灰白色"],
    specs: [],
    description: [],
  },
  xs06c: {
    summary: ["1-3个推杆", "黑色或灰白色"],
    specs: [],
    description: [],
  },
  xs06d: {
    summary: ["1-5个推杆", "黑色或灰白色"],
    specs: [],
    description: [],
  },
  xs07a: {
    summary: ["1-4个推杆", "黑色或灰白色"],
    specs: [],
    description: [],
  },
  xs07b: {
    summary: ["1-4个推杆", "黑色或灰白色"],
    specs: [],
    description: [],
  },
  xs07c: {
    summary: ["1-5个推杆", "黑色或灰白色"],
    specs: [],
    description: [],
  },
  xs07d: {
    summary: ["1-5个推杆", "黑色或灰白色"],
    specs: [],
    description: [],
  },
  xs08: {
    summary: ["适合于升降桌的手控器", "1-4个推杆", "黑色或灰白色"],
    specs: [],
    description: [],
  },
  xs09a: {
    summary: ["采用无线遥控设计", "1-5个推杆", "黑色或灰白色"],
    specs: [],
    description: [],
  },
  xs09b: {
    summary: ["采用无线遥控设计", "1-4个推杆", "黑色或灰白色"],
    specs: [],
    description: [],
  },
  "xsj01-xsj02": {
    summary: ["脚踏开关控制电动推杆"],
    specs: [
      { label: "推杆数量", value: "1-4个推杆" },
      { label: "插头和电线", value: "可选" },
      { label: "颜色", value: "黑色" },
      { label: "防护等级", value: "IP90" },
      { label: "控制器配套", value: "同兴欧特所有控制器配套" },
      { label: "其他可选特征", value: "可接无继电器系统" },
    ],
    description: [],
  },
} satisfies Record<string, ElectronicDetail>;
