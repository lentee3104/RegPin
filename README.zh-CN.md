<div align="center">

# RegPin

**纯前端、离线零后端的嵌入式芯片寄存器位域解码 & 交互式封装引脚规划工作台**

[English](./README.md) | **简体中文**

[![Live Demo](https://img.shields.io/badge/在线体验-GitHub_Pages-22d3ee?style=flat-square&logo=githubpages&logoColor=white)](https://lentee3104.github.io/RegPin/)
[![Deploy Status](https://img.shields.io/github/actions/workflow/status/lentee3104/RegPin/deploy.yml?branch=main&style=flat-square&label=Pages%20部署)](https://github.com/lentee3104/RegPin/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/开源协议-MIT-34d399?style=flat-square)](./LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-严格模式-3178c6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Offline](https://img.shields.io/badge/运行模式-100%25_纯本地离线-f59e0b?style=flat-square)](#)

</div>

---

## 为什么做 RegPin？

嵌入式硬件与固件工程师日常调试时，经常要在上千页芯片参考手册中来回翻找寄存器位域、手动拆分串口/SWD 抓出的十六进制快照、或在表格里人工核对引脚复用冲突与启动配置脚（Boot Strapping）约束。

**RegPin** 提供了一个开箱即用、示波器/逻辑分析仪实验室暗色风格的浏览器端硬核工作台：

- **100% 纯离线、零后端依赖** — 所有 `.svd` 解析、寄存器计算、DRC 规则校验和文件导出均在浏览器本地完成，不上传任何工程数据。
- **拒绝玩具级假数据** — 内置全部芯片物理地址、位域定义、复位值、枚举项与引脚封装均严格核验自原厂官方数据手册与参考手册。
- **严格无符号 32-bit 位运算安全** — 全链路无符号运算（`>>> 0`），Bit 31（`0x80000000` / `2147483648`）绝不发生 JavaScript 有符号负数溢出。

> **在线 Demo（中文版直达）：** [https://lentee3104.github.io/RegPin/?lang=zh](https://lentee3104.github.io/RegPin/?lang=zh)（右上角可随时一键切换 `中文 | EN`）

---

## 核心功能矩阵

| 功能模块 | 工程特性 |
| :--- | :--- |
| **CMSIS-SVD 解析引擎** | 支持拖拽或选择任意 `.svd` / `.xml` 文件；完整展开 `<peripheral derivedFrom="...">` 继承链（如 `TIM3 derivedFrom="TIM2"` 并自动重算物理基址）；同时兼容 `<bitRange>[msb:lsb]</bitRange>`、`bitOffset`+`bitWidth`、`lsb`+`msb`、`<dim>` 寄存器数组、`<cluster>`、访问权限（`RO`/`WO`/`RW`/`W1C`）及十进制/`0x`/`0b`/`#` 枚举值。 |
| **双向寄存器工作台** | 32 / 16 / 8 位交互式位图，按位域精准着色并与下方位域明细悬停联动；支持点击翻转 Bit、枚举下拉选择、直接输入 Hex / Bin / 无符号十进制瞬间反向拆解；支持 `RO` / 保留位修改防护提示与 **Before vs After 寄存器快照 Hex Diff** 模式（XOR 掩码 + 变化位/位域对比）。 |
| **CMSIS C 代码生成** | 一键生成符合 CMSIS 规范的 `_Pos` / `_Msk` 宏定义、安全的 Read-Modify-Write（读-改-写）C 代码片段、Write-Only 原子写语句，以及针对 I2C 器件的读写辅助模板。 |
| **交互式 SVG 封装引脚图** | 工业级 SVG 封装渲染（**LQFP-48**、**QFN-32 + 中心散热焊盘 EPAD**、**QFN-24 + EPAD**、**SOIC-8**），含一脚倒角/激光圆点、平移缩放、按功能域着色过滤、外设/信号模糊高亮（如搜 `I2C1`、`ADC`、`PWM`）以及自定义网络名（Net Label）。 |
| **实时硬件 DRC 检查** | 自动检测外设总线信号重复映射（如 `I2C1_SDA` 同时占用 `PB7` 与 `PB9`）、SWD/USB-JTAG 调试脚被占用、Boot Strapping 启动配置脚（`BOOT0`、`GPIO2`/`GPIO8`/`GPIO9`）、内部 SPI Flash 引脚冲突、RTC 备份域 3 mA 限流提示以及 C 宏命名合法性检查。 |
| **生产级一键导出** | 支持一键预览、复制与下载可直接编入工程的 **`board_pins.h`** 头文件（含端口/位掩码宏与 DRC 摘要注释）、**Pin Map Markdown 表格** 与 **CSV 表格**。 |
| **中/英双语即时切换** | 右上角醒目 `中文 \| EN` 分段切换器，支持 `?lang=zh` / `?lang=en` 直达与本地偏好记忆；界面控件、寄存器/位域功能说明、枚举含义、引脚硬件提示及 DRC 告警均提供完整中文翻译。 |

---

## 内置核验硬件芯片库

| 芯片型号 | 封装规格 | 总线 / 内核 | 核验寄存器与封装细节 | 参考手册 |
| :--- | :--- | :--- | :--- | :--- |
| **STM32F103C8T6** | `LQFP-48` | ARM Cortex-M3 (MMIO) | `RCC`、`GPIOA/B/C`、`USART1`、`SPI1`、`I2C1`、`TIM2` + 完整 1–48 号引脚（`VBAT`、`NRST`、`VDDA`、`BOOT0`、`SWDIO`/`SWCLK`、`OSC_IN`/`OSC_OUT`、5V 耐压与 RTC 3 mA 提示） | ST RM0008 / DS5319 |
| **ESP32-C3** | `QFN-32 + EPAD` | RISC-V RV32IMC (MMIO) | `GPIO`（含 `GPIO_STRAP_REG`）、`IO_MUX`、`UART0`、`I2C0`、`SYSTEM` + 1–32 号引脚与中心 `EPAD (GND)`，明确标注 Boot Strapping 脚（`GPIO2`/`GPIO8`/`GPIO9`）与内部 Flash 脚告警 | Espressif ESP32-C3 DS / TRM |
| **INA219** | `SOIC-8` | I2C (`0x40`–`0x4F`, 16-bit) | `CONFIG`（`0x00`，复位值 `0x399F`）、`SHUNT_V`（`0x01`）、`BUS_V`（`0x02`）、`POWER`（`0x03`）、`CURRENT`（`0x04`）、`CALIB`（`0x05`）+ 1–8 号引脚 | TI SBOS448G |
| **MPU6050** | `QFN-24 + EPAD` | I2C (`0x68`/`0x69`, 8-bit) | `SMPLRT_DIV`、`CONFIG`、`GYRO_CONFIG`（`0x1B`）、`ACCEL_CONFIG`（`0x1C`）、`INT_PIN_CFG`、`INT_ENABLE`、`USER_CTRL`、`PWR_MGMT_1`（`0x6B`，复位值 `0x40`）、`PWR_MGMT_2`、`WHO_AM_I`（`0x75` = `0x68`）+ 1–24 号引脚与 `EPAD` | InvenSense RM-MPU-6000A-00 |

---

## 键盘快捷键

| 快捷键 | 功能说明 |
| :---: | :--- |
| `1` / `2` | 切换 **寄存器工作台** / **封装引脚规划** |
| `/` | 聚焦外设/寄存器搜索框或引脚/信号搜索框 |
| `R` | 将当前寄存器恢复为硬件复位值 |
| `D` | 开启 / 退出 **Before vs After 快照 Diff** 模式 |

---

## 工程分层架构

项目严格拆分纯 TypeScript 核心计算引擎与 React 交互界面层，确保核心硬件逻辑零框架耦合、可独立单元测试与复用：

```text
src/
├── core/
│   ├── types.ts        # 严格类型定义的芯片、寄存器、封装与 DRC 领域模型
│   ├── bitMath.ts      # 无符号 32-bit 安全位运算与快照 Diff 引擎
│   ├── svdParser.ts    # 标准 CMSIS-SVD XML 解析器（derivedFrom、dim、cluster、双位域格式）
│   ├── pinDrc.ts       # 引脚复用冲突与硬件电气约束 DRC 检查引擎
│   ├── codeGen.ts      # CMSIS C 宏 / RMW 代码段 / board_pins.h / Markdown / CSV 导出器
│   └── __tests__/      # Vitest 单元测试套件
├── data/chips/         # 经手册核验的内置芯片数据集与标准示例 SVD
├── components/         # 示波器暗色工作台 UI 与工业级 SVG 封装渲染器
└── i18n/               # 中/英双语词典
```

---

## 本地运行与测试

```bash
# 1. 安装依赖
npm install

# 2. 启动本地开发服务器
npm run dev

# 3. 执行 TypeScript 类型检查与 Vitest 单元测试
npx tsc --noEmit
npm test

# 4. 构建生产产物（已适配 GitHub Pages /RegPin/ 子路径）
npm run build
npm run preview
```

---

## 开源协议

本项目基于 [MIT License](./LICENSE) 开源。
