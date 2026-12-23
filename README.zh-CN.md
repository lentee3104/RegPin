<div align="center">

# RegPin

**别再翻 1,100 页参考手册手算 `0x001D840A` 的位域，也别等 PCB 打样回来才发现 `SWDIO` 或 `GPIO2` 引脚撞车。**

*纯前端、100% 离线零后端的嵌入式芯片寄存器位域解码（CMSIS-SVD）与交互式封装引脚规划 + 实时硬件 DRC 工作台。*

[English](./README.md) | **简体中文**

[![中文在线体验](https://img.shields.io/badge/▶_立即在线使用-简体中文版-22d3ee?style=for-the-badge&logo=githubpages&logoColor=white)](https://lentee3104.github.io/RegPin/?lang=zh)
[![English Live Demo](https://img.shields.io/badge/▶_Live_Demo-English-34d399?style=for-the-badge&logo=githubpages&logoColor=white)](https://lentee3104.github.io/RegPin/?lang=en)

[![Deploy Status](https://img.shields.io/github/actions/workflow/status/lentee3104/RegPin/deploy.yml?branch=main&style=flat-square&label=Pages%20部署)](https://github.com/lentee3104/RegPin/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/开源协议-MIT-34d399?style=flat-square)](./LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-严格模式-3178c6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Offline](https://img.shields.io/badge/隐私安全-100%25_纯本地离线解析-f59e0b?style=flat-square)](#)

</div>

<p align="center">
  <img src="./docs/workbench-zh.png" alt="RegPin 中文寄存器工作台 — 粘贴 0x001D840A 瞬间解码 STM32 72MHz PLL 配置并生成 CMSIS C 代码" width="100%" />
  <br />
  <em>把串口 / GDB 抓出的任意 Hex 值（如 STM32 72 MHz PLL 的 <code>0x001D840A</code>）直接粘贴进去 → 瞬间拆解每一位域与中文枚举含义，右侧同步生成安全 CMSIS C 代码。</em>
</p>

<p align="center">
  <img src="./docs/pinout-zh.png" alt="RegPin 中文封装引脚规划 — ESP32-C3 QFN32+EPAD 实时拦截片内 SPI Flash 脚与 Boot Strapping 脚冲突" width="100%" />
  <br />
  <em>在真实工业封装图（LQFP-48、QFN-32+EPAD、QFN-24、SOIC-8）上规划复用功能与网络名 → 实时硬件 DRC 拦截总线重复映射、启动脚、调试脚与片内 Flash 冲突，一键导出 <code>board_pins.h</code>。</em>
</p>

---

## 你在哪些真实开发场景下，明天就会立刻用到 RegPin？

嵌入式软硬件工程师每天都要在 **上千页英文 PDF 手册 + 程序员计算器 + 混乱的 Excel 引脚表** 之间来回切换。**RegPin 把这整套高出错率的流程浓缩到一个 1 秒打开的离线网页里**，直接解决以下 5 个高频痛点：

### 场景 1：凌晨 2 点调不通 I2C / UART / SPI，3 秒解码串口/GDB 抓出来的十六进制数
> **痛点：** 串口或 GDB 打出一句 `I2C1->SR1 = 0x00000400` 或 `USART1->SR = 0x00000008`，还得开计算器转二进制、翻手册从 Bit 0 往上数到底是哪个错误标志置位了。
>
> **用 RegPin：** 打开 `I2C1->SR1` 粘贴 `0x00000400` → Bit 10 **`AF`（应答失败 / 收到 NACK）** 立刻高亮；打开 `USART1->SR` 粘贴 `0x00000008` → Bit 3 **`ORE`（过载溢出错误）** 一眼定位，彻底告别手数比特位。

### 场景 2：对比「正常 vs 异常」两份寄存器快照（`快照 Diff` 调试模式）
> **痛点：** 调用某个 HAL 库函数、进出低功耗休眠或经过 Bootloader 跳转后，外设突然不工作了，手里有变更前后的两个 32 位 Hex 快照，人工肉眼找差异极易看花眼。
>
> **用 RegPin：** 按快捷键 `D` 进入 **快照 Diff**，分别粘贴「变更前 (A)」与「变更后 (B)」→ 自动算出 **XOR 异或掩码**、列出全部**变化位索引**，并在位域表中并排高亮前后枚举状态变化（如 `SW: HSI → PLL`、`SLEEP: SLEEP → AWAKE`）。

### 场景 3：写裸机 / LL 驱动与 I2C 传感器初始化，不再手写难懂的“魔法数字”
> **痛点：** 代码里一行 `INA219_Write(0x00, 0x399F)` 或 `MPU6050_Write(0x6B, 0x01)`，过两周自己都看不懂；手写移位掩码又容易算错位宽、漏清旧位导致破坏相邻保留位。
>
> **用 RegPin：** 点选位图或下拉选择中文枚举（如 `BRNG = 32V 满量程`、`PG = ±320 mV`、`CLKSEL = X 轴陀螺仪 PLL`）→ 一键复制标准 **CMSIS `_Pos` / `_Msk` 宏 + 安全读-改-写（Read-Modify-Write）C 代码**，直接粘贴进工程。

### 场景 4：画原理图前做硬件/固件引脚评审，把“打板返工坑”拦在画图之前
> **痛点：** 硬件和软件靠 Excel 对引脚，打样回来才发现 `I2C1_SDA` 同时配给了 `PB7` 和 `PB9`、`PA13 (SWDIO)` 被挪作按键导致 ST-Link 连不上、ESP32-C3 的 `GPIO2/8/9` 启动配置脚被外设拉低导致开不了机，或者误用了 `GPIO12–17` 片内 Flash 脚导致上电就崩。
>
> **用 RegPin：** 直接在真实物理封装图上配置复用功能与网络名（如 `NET_I2C_SDA`、`PWM_FAN_CTRL`），**实时硬件 DRC 引擎**立刻标红/标黄告警；确认无误后一键导出 **`board_pins.h`** 给固件、导出 **Markdown / CSV** 给原理图评审与 Git 文档。

### 场景 5：公司内网 / 保密芯片调试，拖入任意厂商 `.svd` 文件即刻离线解析
> **痛点：** 公司研发机断网或涉及 NDA，手里有 ST / 兆易创新 GD32 / NXP / Nordic / 树莓派 RP2040 / TI 等任意芯片的官方 `.svd` 文件，不敢上传云端在线工具。
>
> **用 RegPin：** 直接把任意 `.svd` / `.xml` 文件拖拽进页面——**100% 本地浏览器解析，零网络请求**；完整展开 `<peripheral derivedFrom="...">` 继承链（如 `TIM3` 自动继承 `TIM2` 并重算物理基址），同时兼容 `<bitRange>` 与 `<bitOffset>`+`<bitWidth>`、`<dim>`、`<cluster>`、`W1C`，且严格无符号处理 **Bit 31（`0x80000000` = `2147483648`）** 绝不出现 JS 负数溢出。

---

## 30 秒亲手体验（零安装，打开网页即试）

直接点开 **[中文版在线 Demo](https://lentee3104.github.io/RegPin/?lang=zh)**，按下面 3 步立刻感受它的工程顺手度：

1. **一秒反解 STM32 72 MHz 主频 PLL 配置：**
   - 左侧选中 `RCC` → `CFGR`；
   - 在 **HEX 十六进制** 框粘贴 **`0x001D840A`** → 立刻看到 `PLLMUL = MUL9（8 MHz HSE → 72 MHz）`、`ADCPRE = DIV6（12 MHz）`、`PPRE1 = DIV2（36 MHz）`、`SW/SWS = PLL` 全部高亮，右侧实时生成可直接编译的 C 代码。
2. **触发实时硬件 DRC 告警 & 导出 `board_pins.h`：**
   - 按快捷键 `2` 切换到 **封装引脚规划**，点击 **载入示例连线**；
   - 点击 46 号脚 `PB9` 并把复用功能改为 `I2C1_SDA` → 右下角 **实时硬件 DRC 检查** 瞬间标红报错：`外设信号 "I2C1_SDA" 重复映射到 2 个引脚`；
   - 点击右下角 **`board_pins.h`** 即可预览/复制/下载标准 C 头文件。
3. **验证 CMSIS-SVD `derivedFrom` 与 Bit 31 无符号边界：**
   - 点击顶部 **示例 SVD** → 选中自动展开继承的 `TIM3`（基址自动重映射到 `0x40000400`）→ 点击 `CNT` → 确认 Bit 31 正确显示为 `0x80000000` / `2147483648`（无符号不溢出）。

---

## 真实代码生成效果预览

<details open>
<summary><strong>自动生成的 CMSIS 读-改-写 C 代码（以 STM32 <code>RCC->CFGR = 0x001D840A</code> 为例）</strong></summary>

```c
/* STM32F103C8T6 RCC->CFGR @ 0x40021004 (32-bit) */
/* Target: 0x001D840A | Reset: 0x00000000 */

#define RCC_CFGR_PLLMUL_Pos  (18U)
#define RCC_CFGR_PLLMUL_Msk  (0xFUL << RCC_CFGR_PLLMUL_Pos) /* 0x003C0000 */
#define RCC_CFGR_PLLSRC_Pos  (16U)
#define RCC_CFGR_PLLSRC_Msk  (0x1UL << RCC_CFGR_PLLSRC_Pos) /* 0x00010000 */
#define RCC_CFGR_ADCPRE_Pos  (14U)
#define RCC_CFGR_ADCPRE_Msk  (0x3UL << RCC_CFGR_ADCPRE_Pos) /* 0x0000C000 */
#define RCC_CFGR_PPRE1_Pos   (8U)
#define RCC_CFGR_PPRE1_Msk   (0x7UL << RCC_CFGR_PPRE1_Pos)  /* 0x00000700 */
#define RCC_CFGR_SW_Pos      (0U)
#define RCC_CFGR_SW_Msk      (0x3UL << RCC_CFGR_SW_Pos)     /* 0x00000003 */

/* Safe Read-Modify-Write (preserves unrelated & reserved bits) */
uint32_t reg = RCC->CFGR;
reg &= ~(RCC_CFGR_PLLMUL_Msk | RCC_CFGR_PLLSRC_Msk | RCC_CFGR_ADCPRE_Msk | RCC_CFGR_PPRE1_Msk | RCC_CFGR_SW_Msk);
reg |= (
    ((0x7UL << RCC_CFGR_PLLMUL_Pos) & RCC_CFGR_PLLMUL_Msk) | /* PLLMUL = 0x7 (MUL9) */
    ((0x1UL << RCC_CFGR_PLLSRC_Pos) & RCC_CFGR_PLLSRC_Msk) | /* PLLSRC = 0x1 (HSE) */
    ((0x2UL << RCC_CFGR_ADCPRE_Pos) & RCC_CFGR_ADCPRE_Msk) | /* ADCPRE = 0x2 (DIV6) */
    ((0x4UL << RCC_CFGR_PPRE1_Pos)  & RCC_CFGR_PPRE1_Msk)  | /* PPRE1 = 0x4 (DIV2) */
    ((0x2UL << RCC_CFGR_SW_Pos)     & RCC_CFGR_SW_Msk)       /* SW = 0x2 (PLL) */
);
RCC->CFGR = reg;
```

</details>

<details>
<summary><strong>一键导出的 <code>board_pins.h</code> 头文件（可直接放入嵌入式工程）</strong></summary>

```c
#ifndef BOARD_PINS_H
#define BOARD_PINS_H

#include <stdint.h>

#define BOARD_MCU_NAME        "STM32F103C8T6"
#define BOARD_MCU_PACKAGE     "LQFP48"

/* Pin 30: PA9 -> USART1_TX */
#define PIN_UART_DBG_TX_PKG_NUM    (30U)
#define PIN_UART_DBG_TX_NAME       "PA9"
#define PIN_UART_DBG_TX_FUNC       "USART1_TX"
#define PIN_UART_DBG_TX_PORT       GPIOA
#define PIN_UART_DBG_TX_BIT        (9U)
#define PIN_UART_DBG_TX_MASK       (1UL << 9U)

/* Pin 42: PB6 -> I2C1_SCL — 外接 4.7 kΩ 上拉至 3.3V */
#define PIN_SENS_I2C_SCL_PKG_NUM   (42U)
#define PIN_SENS_I2C_SCL_NAME      "PB6"
#define PIN_SENS_I2C_SCL_FUNC      "I2C1_SCL"
#define PIN_SENS_I2C_SCL_PORT      GPIOB
#define PIN_SENS_I2C_SCL_BIT       (6U)
#define PIN_SENS_I2C_SCL_MASK      (1UL << 6U)

#endif /* BOARD_PINS_H */
```

</details>

---

## 与日常工具的定位对比

| 使用需求 | 翻手册 PDF + 计算器 | 原厂重型工具 (CubeMX / SysConfig) | **RegPin** |
| :--- | :---: | :---: | :---: |
| 打开速度 | 每次手动查找翻页 | 30–60 秒启动，占数 GB 磁盘 | **浏览器 1 秒即开** |
| 内网离线 / 零账号 | 支持 | 常需登录账号或在线下包 | **100% 纯离线，免登录** |
| 跨厂商 MCU + I2C 外设芯片 | 纯手工 | 仅限单一芯片厂商 | **任意 `.svd` + 内置 MCU / I2C 芯片** |
| 抓包 Hex 反向解码与快照 Diff | 极易算错 | 不面向调试抓包反解 | **实时双向解码 + Before/After Diff** |
| 轻量引脚评审 + DRC + 导出头文件 | Excel 人工核对 | 强制生成庞大 HAL 工程 | **可视化实时 DRC + 单文件 C/MD/CSV** |

---

## 内置核验硬件芯片库（零玩具假数据）

全部地址、复位值、位域、枚举与封装引脚均逐项核验自原厂官方手册，且提供 **100% 中文功能说明**：

| 芯片型号 | 封装规格 | 总线 / 内核 | 核验寄存器与硬件防护细节 | 参考手册 |
| :--- | :--- | :--- | :--- | :--- |
| **STM32F103C8T6** | `LQFP-48` | ARM Cortex-M3 (MMIO) | `RCC`、`GPIOA/B/C`、`USART1`、`SPI1`、`I2C1`、`TIM2` + 完整 1–48 脚（`VBAT`、`NRST`、`VDDA`、`BOOT0`、`SWDIO`/`SWCLK`、`OSC_IN`/`OSC_OUT`、5V 耐压与 RTC 3 mA 限流提示） | ST RM0008 / DS5319 |
| **ESP32-C3** | `QFN-32 + EPAD` | RISC-V RV32IMC (MMIO) | `GPIO`（含 `GPIO_STRAP_REG`）、`IO_MUX`、`UART0`、`I2C0`、`SYSTEM` + 1–32 脚与中心 `EPAD (GND)`，启动配置脚（`GPIO2/8/9`）与片内 Flash 脚（`GPIO12–17`）告警 | Espressif DS v1.8 / TRM |
| **INA219** | `SOIC-8` | I2C (`0x40`–`0x4F`, 16-bit) | `CONFIG`（`0x00`，复位 `0x399F`）、`SHUNT_V`、`BUS_V`、`POWER`、`CURRENT`、`CALIB` + 1–8 脚（含 `A0/A1` 地址配置） | TI SBOS448G |
| **MPU6050** | `QFN-24 + EPAD` | I2C (`0x68`/`0x69`, 8-bit) | `PWR_MGMT_1`（`0x6B`，复位默认 `0x40` 休眠陷阱！）、`PWR_MGMT_2`、`SMPLRT_DIV`、`CONFIG`、`GYRO_CONFIG`、`ACCEL_CONFIG`、`INT_PIN_CFG`、`INT_ENABLE`、`USER_CTRL`、`WHO_AM_I`（`0x75` = `0x68`）+ 1–24 脚与 `EPAD` | InvenSense RM-MPU-6000A-00 |

> 右上角内置 **`中文 | EN`** 一键分段切换器，支持中/英双语全量实时切换。

---

## 键盘快捷键

| 快捷键 | 功能说明 |
| :---: | :--- |
| `1` / `2` | 切换 **寄存器工作台** / **封装引脚规划** |
| `/` | 聚焦外设/寄存器搜索框或引脚/信号搜索框 |
| `R` | 将当前寄存器恢复为硬件复位值 |
| `D` | 开启 / 退出 **Before vs After 快照 Diff** 模式 |

---

## 工程架构与本地运行

纯 TypeScript 硬件计算核心位于 `src/core/`，与 React UI 彻底解耦，并配备完整 Vitest 单元测试：

```text
src/
├── core/
│   ├── types.ts        # 严格类型定义的芯片、寄存器、封装与 DRC 领域模型
│   ├── bitMath.ts      # 无符号 32-bit 安全位运算与快照 Diff 引擎
│   ├── svdParser.ts    # 标准 CMSIS-SVD XML 解析器（derivedFrom、dim、cluster、双位域格式）
│   ├── pinDrc.ts       # 引脚复用冲突与硬件电气约束 DRC 检查引擎（支持中/英）
│   ├── codeGen.ts      # CMSIS C 宏 / RMW 代码段 / board_pins.h / Markdown / CSV 导出器
│   └── __tests__/      # 26 项 Vitest 单元测试（含 Bit 31、SVD 继承、DRC、100% 中文译文覆盖）
├── data/chips/         # 手册核验的 STM32F103、ESP32-C3、INA219、MPU6050 数据集与示例 SVD
├── components/         # 示波器暗色工作台 UI 与工业级 SVG 封装渲染器
└── i18n/               # 完整中/英双语界面与硬件功能说明词典
```

```bash
git clone https://github.com/lentee3104/RegPin.git
cd RegPin
npm install
npm run dev          # 启动本地开发服务
npx tsc --noEmit     # TypeScript 严格类型检查
npm test             # 运行全部 26 项 Vitest 单元测试
npm run build        # 构建生产包（已适配 GitHub Pages /RegPin/ 子路径）
```

---

## 参与贡献 & 点赞支持

- 希望内置更多高频芯片（如 **STM32F407 / G030**、**RP2040**、**nRF52840**、**BMP280 / BME280**、**SSD1306**）？欢迎提 Issue 或直接向 `src/data/chips/` 提交经手册核验的 PR！
- 如果 RegPin 帮你省下了哪怕 10 分钟翻手册数位域的时间，或在打样前拦住了一次引脚冲突，欢迎点一颗 **Star**，让更多嵌入式软硬件工程师看到它。

## 开源协议

本项目基于 [MIT License](./LICENSE) 开源。
