<div align="center">

# RegPin

**Stop hand-decoding `0x001D840A` in a 1,100-page PDF — and stop catching `SWDIO` / `GPIO2` pin conflicts after the PCB comes back.**

*A 100% offline, zero-backend browser workbench for embedded register bitfield decoding (CMSIS-SVD) and interactive IC package pinout planning with real-time Hardware DRC.*

**English** | [简体中文](./README.zh-CN.md)

[![Try Live Demo](https://img.shields.io/badge/▶_Open_Live_Demo-English-22d3ee?style=for-the-badge&logo=githubpages&logoColor=white)](https://lentee3104.github.io/RegPin/?lang=en)
[![中文在线版](https://img.shields.io/badge/▶_在线体验-简体中文版-34d399?style=for-the-badge&logo=githubpages&logoColor=white)](https://lentee3104.github.io/RegPin/?lang=zh)

[![Deploy Status](https://img.shields.io/github/actions/workflow/status/lentee3104/RegPin/deploy.yml?branch=main&style=flat-square&label=Pages%20Deploy)](https://github.com/lentee3104/RegPin/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-34d399?style=flat-square)](./LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178c6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Offline](https://img.shields.io/badge/Privacy-100%25_Client--Side_Offline-f59e0b?style=flat-square)](#)

</div>

<p align="center">
  <img src="./docs/workbench-en.png" alt="RegPin Register Workbench — Decoding STM32 RCC->CFGR 0x001D840A (72 MHz PLL) with live CMSIS C codegen" width="100%" />
  <br />
  <em>Paste any raw hex dump (like <code>0x001D840A</code> for STM32 72 MHz PLL) → instantly decode every bitfield, enum, and copy safe CMSIS Read-Modify-Write C code.</em>
</p>

<p align="center">
  <img src="./docs/pinout-en.png" alt="RegPin SVG Pinout Studio — STM32F103C8T6 LQFP48 catching duplicate I2C1_SDA and PA13 SWDIO conflict in real time" width="100%" />
  <br />
  <em>Plan IC package pinouts visually (LQFP-48, QFN-32+EPAD, QFN-24, SOIC-8) → catch duplicate bus signals, SWD/strapping/flash conflicts live, and export <code>board_pins.h</code>.</em>
</p>

---

## Where Will You Actually Use RegPin Tomorrow?

Most embedded engineers keep three things open all day: a 1,000-page reference manual PDF, a programmer calculator, and a messy Excel pinout sheet. **RegPin replaces that entire error-prone loop** in 5 everyday scenarios:

### 1. Decoding Raw Register Dumps from GDB / RTT / UART Logs in 3 Seconds
> **Real pain:** Your I2C sensor isn't responding. You print `I2C1->SR1 = 0x00000400` or `USART1->SR = 0x00000008` in GDB/serial logs and have to convert hex → binary → count bit positions in the datasheet.
>
> **In RegPin:** Paste `0x00000400` into `I2C1->SR1` → Bit 10 **`AF` (Acknowledge Failure / NACK)** lights up immediately. Paste `0x00000008` into `USART1->SR` → Bit 3 **`ORE` (Overrun Error)** stands out at a glance.

### 2. Diffing "Working vs. Broken" Register Snapshots (`Hex Diff` Mode)
> **Real pain:** After a HAL call, sleep-wake cycle, or bootloader handoff, a peripheral silently misbehaves — you have two hex dumps (`Before` vs. `After`), and spotting which 2 bits flipped across a 32-bit register is painful.
>
> **In RegPin:** Press `D` to enter **Hex Diff**, paste Snapshot A and Snapshot B → RegPin computes the **XOR mask**, lists every **changed bit index**, and shows side-by-side **enum transitions** (e.g. `SW: HSI → PLL`, `SLEEP: SLEEP → AWAKE`).

### 3. Writing Bare-Metal / LL & I2C Sensor Drivers Without "Magic Hex"
> **Real pain:** Writing `INA219_Write(0x00, 0x399F)` or `MPU6050_Write(0x6B, 0x01)` leaves unreadable magic numbers in code review — or worse, accidentally overwrites reserved/unrelated bits when doing bit-shifts by hand.
>
> **In RegPin:** Click bits or pick human-readable enums (`BRNG = 32V`, `PG = ±320 mV`, `CLKSEL = PLL_XGYRO`) → copy production-ready **CMSIS `_Pos` / `_Msk` macros + safe Read-Modify-Write C snippets** directly into your firmware.

### 4. Schematic Kickoff & Pinout Review Before Sending Gerbers
> **Real pain:** Hardware and firmware teams pass Excel tables back and forth — and still discover *after* board assembly that `I2C1_SDA` was routed to both `PB7` and `PB9`, `PA13/SWDIO` was repurposed (locking out ST-Link), or ESP32-C3 strapping pins (`GPIO2`/`GPIO8`/`GPIO9`) or internal Flash pins (`GPIO12`–`GPIO17`) were wired to loads.
>
> **In RegPin:** Assign Alternate Functions and custom Net Labels (`NET_I2C_SDA`, `PWM_FAN_CTRL`) directly on the physical package drawing. **Real-Time Hardware DRC** flags errors & warnings on the spot, and one click exports **`board_pins.h`**, **Markdown**, and **CSV** for both firmware repos and schematic reviews.

### 5. Air-Gapped / NDA Projects with Any Vendor MCU (`.SVD` Drag & Drop)
> **Real pain:** You're debugging an STM32H7, GD32, nRF52840, RP2040, or NXP i.MX RT on an air-gapped lab PC and can't upload vendor files to a random cloud web tool.
>
> **In RegPin:** Drag any standard **CMSIS-SVD (`.svd` / `.xml`)** straight onto the page. It parses 100% locally in your browser (zero bytes leave your machine), automatically expands `<peripheral derivedFrom="...">` chains (e.g. `TIM3` from `TIM2`), supports `<bitRange>` & `<bitOffset>`+`<bitWidth>`, `<dim>`, `<cluster>`, `W1C`, and handles **Bit 31 unsigned (`0x80000000` = `2147483648`)** with zero JS negative overflow bugs.

---

## Try It in 30 Seconds (Zero Install)

Open the **[Live Demo](https://lentee3104.github.io/RegPin/?lang=en)** and run these 3 quick tests right now:

1. **Decode a real STM32 72 MHz PLL clock config:**
   - Select `RCC` → `CFGR` in the left sidebar.
   - Paste **`0x001D840A`** into the **HEX** box → watch `PLLMUL = MUL9 (8 MHz HSE → 72 MHz)`, `ADCPRE = DIV6 (12 MHz)`, `PPRE1 = DIV2 (36 MHz)`, `SW/SWS = PLL` light up and generate copy-ready C code.
2. **Trigger real-time Hardware DRC & export `board_pins.h`:**
   - Press `2` to switch to **SVG Pinout Studio**, click **Load Example**.
   - Click Pin `#46 (PB9)` and pick `I2C1_SDA` → watch **Hardware DRC** immediately flag `Duplicate peripheral signal "I2C1_SDA"` in red.
   - Click **`board_pins.h`** at the bottom-right to preview/download the C header.
3. **Test CMSIS-SVD `derivedFrom` + Unsigned Bit 31:**
   - Click **Sample SVD** in the top bar → select `TIM3` (auto-derived from `TIM2` at `0x40000400`) → click `CNT` → verify Bit 31 shows `0x80000000` / `2147483648` (never `-2147483648`).

---

## Real Output Preview

<details open>
<summary><strong>Generated CMSIS Read-Modify-Write C Snippet (from STM32 <code>RCC->CFGR = 0x001D840A</code>)</strong></summary>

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
    ((0x7UL << RCC_CFGR_PLLMUL_Pos) & RCC_CFGR_PLLMUL_Msk) | /* PLLMUL = 0x7 (MUL9: PLL input clock x9) */
    ((0x1UL << RCC_CFGR_PLLSRC_Pos) & RCC_CFGR_PLLSRC_Msk) | /* PLLSRC = 0x1 (HSE) */
    ((0x2UL << RCC_CFGR_ADCPRE_Pos) & RCC_CFGR_ADCPRE_Msk) | /* ADCPRE = 0x2 (DIV6) */
    ((0x4UL << RCC_CFGR_PPRE1_Pos)  & RCC_CFGR_PPRE1_Msk)  | /* PPRE1 = 0x4 (DIV2) */
    ((0x2UL << RCC_CFGR_SW_Pos)     & RCC_CFGR_SW_Msk)       /* SW = 0x2 (PLL) */
);
RCC->CFGR = reg;
```

</details>

<details>
<summary><strong>Exported <code>board_pins.h</code> Header (from SVG Pinout Studio)</strong></summary>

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

/* Pin 42: PB6 -> I2C1_SCL — 4.7k pull-up to 3V3 */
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

## How RegPin Complements Your Toolchain

| Workflow | Datasheet PDF + Calc | Vendor IDE (CubeMX / SysConfig) | **RegPin** |
| :--- | :---: | :---: | :---: |
| Startup time | Manual search | 30–60s heavy desktop app | **< 1s in any browser** |
| Works offline / air-gapped | Yes | Partial (login / packs) | **100% offline, zero login** |
| Multi-vendor MCUs + I2C sensors | Manual | Single-vendor locked | **Any `.svd` + built-in MCU & I2C ICs** |
| Hex dump → Bitfield decode & Diff | Error-prone by hand | Not designed for log dumps | **Instant bidirectional + Hex Diff** |
| Lightweight pinout + DRC + `board_pins.h` | Excel spreadsheets | Generates huge HAL trees | **Clean visual DRC + 1-file C/MD/CSV** |

---

## Built-in Verified Hardware Library

Every built-in address, reset value, bitfield, enum, and physical pin mapping is hand-verified against official vendor datasheets:

| Device | Package | Bus / Core | Included Peripherals & Hardware Safeguards | Datasheet Ref |
| :--- | :--- | :--- | :--- | :--- |
| **STM32F103C8T6** | `LQFP-48` | ARM Cortex-M3 (MMIO) | `RCC`, `GPIOA/B/C`, `USART1`, `SPI1`, `I2C1`, `TIM2` + Pins 1–48 (`VBAT`, `NRST`, `VDDA`, `BOOT0`, `SWDIO`/`SWCLK`, `OSC_IN`/`OSC_OUT`, 5V-tolerant & RTC 3 mA limits) | ST RM0008 / DS5319 |
| **ESP32-C3** | `QFN-32 + EPAD` | RISC-V RV32IMC (MMIO) | `GPIO` (incl. `GPIO_STRAP_REG`), `IO_MUX`, `UART0`, `I2C0`, `SYSTEM` + Pins 1–32 & center `EPAD (GND)`, Boot Strapping (`GPIO2`/`8`/`9`) & internal SPI Flash (`GPIO12`–`17`) warnings | Espressif DS v1.8 / TRM |
| **INA219** | `SOIC-8` | I2C (`0x40`–`0x4F`, 16-bit) | `CONFIG` (`0x00`, reset `0x399F`), `SHUNT_V`, `BUS_V`, `POWER`, `CURRENT`, `CALIB` + Pins 1–8 (`IN+`, `IN-`, `A0`/`A1` address strapping) | TI SBOS448G |
| **MPU6050** | `QFN-24 + EPAD` | I2C (`0x68`/`0x69`, 8-bit) | `PWR_MGMT_1` (`0x6B`, reset `0x40` sleep flag!), `PWR_MGMT_2`, `SMPLRT_DIV`, `CONFIG`, `GYRO_CONFIG`, `ACCEL_CONFIG`, `INT_PIN_CFG`, `INT_ENABLE`, `USER_CTRL`, `WHO_AM_I` (`0x75` = `0x68`) + Pins 1–24 & `EPAD` | InvenSense RM-MPU-6000A-00 |

> Plus **full bilingual UI (`中文 | EN`)** in the top-right corner — including translated register descriptions, bitfield/enum explanations, pin notes, and Hardware DRC messages.

---

## Keyboard Shortcuts

| Key | Action |
| :---: | :--- |
| `1` / `2` | Switch between **Register Workbench** and **SVG Pinout Studio** |
| `/` | Focus peripheral/register search or pin/signal search |
| `R` | Reset active register to hardware reset value |
| `D` | Toggle **Before vs. After Hex Diff** mode |

---

## Architecture & Local Development

Pure, framework-free TypeScript hardware engines live in `src/core/` with full Vitest unit test coverage:

```text
src/
├── core/
│   ├── types.ts        # Strict TypeScript hardware domain models
│   ├── bitMath.ts      # Unsigned 32-bit safe bitwise & snapshot diff engine
│   ├── svdParser.ts    # CMSIS-SVD XML parser (derivedFrom, dim, cluster, dual bit ranges)
│   ├── pinDrc.ts       # Hardware pin multiplexing & electrical DRC engine
│   ├── codeGen.ts      # CMSIS C macros, RMW snippets, board_pins.h, Markdown, CSV
│   └── __tests__/      # Vitest suites (bit31, SVD derivedFrom, DRC, codegen, 100% i18n)
├── data/chips/         # Datasheet-verified STM32F103, ESP32-C3, INA219, MPU6050 + sample SVD
├── components/         # Oscilloscope dark-mode workbench & SVG IC package renderers
└── i18n/               # Complete EN / ZH UI + hardware description dictionary
```

```bash
git clone https://github.com/lentee3104/RegPin.git
cd RegPin
npm install
npm run dev          # Local dev server
npx tsc --noEmit     # Strict TypeScript check
npm test             # Run all 26 Vitest unit tests
npm run build        # Production bundle (GitHub Pages /RegPin/ ready)
```

---

## Contributing & Star

- Want another chip built in (e.g. **STM32F407 / G030**, **RP2040**, **nRF52840**, **BMP280 / BME280**, **SSD1306**)? Open an Issue or PR adding a verified file under `src/data/chips/`!
- If RegPin saved you even 10 minutes of datasheet bit-counting or caught one hardware pin conflict before tape-out, consider giving it a **Star** so more embedded engineers can find it.

## License

Released under the [MIT License](./LICENSE).
