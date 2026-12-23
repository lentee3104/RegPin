<div align="center">

# RegPin

**Offline Embedded Chip Register Bitfield Decoder & Interactive IC Package Pinout Workbench**

**English** | [简体中文](./README.zh-CN.md)

[![Live Demo](https://img.shields.io/badge/Live_Demo-GitHub_Pages-22d3ee?style=flat-square&logo=githubpages&logoColor=white)](https://lentee3104.github.io/RegPin/)
[![Deploy Status](https://img.shields.io/github/actions/workflow/status/lentee3104/RegPin/deploy.yml?branch=main&style=flat-square&label=Pages%20Deploy)](https://github.com/lentee3104/RegPin/actions/workflows/deploy.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-34d399?style=flat-square)](./LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178c6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Offline](https://img.shields.io/badge/Runtime-100%25_Offline_Client--Side-f59e0b?style=flat-square)](#)

</div>

---

## Why RegPin?

Hardware and firmware engineers spend hours cross-referencing 1,000-page reference manuals, hand-converting hex register dumps from UART/SWD logs, and chasing pin-multiplexing conflicts on spreadsheets.

**RegPin** puts a zero-backend, oscilloscope-grade engineering workbench directly in your browser:

- **100% Offline & Private** — Every `.svd` file, register dump, and board pinout is parsed and processed strictly client-side. Nothing is ever uploaded.
- **Zero Toy Data** — Every built-in address, bitfield, reset value, enum, and pin mapping is verified against official vendor datasheets and reference manuals.
- **Strictly Unsigned 32-Bit Safe** — Engineered with unsigned bitwise semantics (`>>> 0`) so Bit 31 (`0x80000000` / `2147483648`) never sign-overflows into negative numbers.

> **Live Demo:** [https://lentee3104.github.io/RegPin/](https://lentee3104.github.io/RegPin/)

---

## Core Capabilities

| Module | Highlights |
| :--- | :--- |
| **CMSIS-SVD Engine** | Drag-and-drop any `.svd` / `.xml` file. Expands `<peripheral derivedFrom="...">` chains (e.g. `TIM3 derivedFrom="TIM2"`), parses both `<bitRange>[msb:lsb]</bitRange>` and `<bitOffset>`+`<bitWidth>`, `<dim>` arrays, `<cluster>`, `RO`/`WO`/`RW`/`W1C`, and `#`/`0b`/`0x`/decimal `<enumeratedValues>`. |
| **Register Workbench** | Interactive 32 / 16 / 8-bit map with field-color grouping, hover-linked bitfield decoder, RO/Reserved click protection, instant Hex / Bin / Unsigned Dec bidirectional decoding, and **Before vs. After Hex Snapshot Diff** (XOR mask + changed bit/field table). |
| **CMSIS C Codegen** | Live generation of CMSIS-style `_Pos` / `_Msk` macros, safe Read-Modify-Write (`reg &= ~(...); reg |= (...);`) snippets, Write-Only atomic writes, and I2C register read/write frames. |
| **SVG Pinout Studio** | Precision industrial IC packages (**LQFP-48**, **QFN-32 + EPAD**, **QFN-24 + EPAD**, **SOIC-8**) with pan/zoom, Pin 1 chamfer & marker, domain color filtering, peripheral signal search (`I2C1`, `ADC`, `PWM`), and custom Net Labels. |
| **Hardware DRC Engine** | Real-time checks for duplicate peripheral signals (e.g. `I2C1_SDA` on both `PB7` and `PB9`), repurposed SWD/USB-JTAG debug pins, Boot Strapping pins (`BOOT0`, `GPIO2`/`GPIO8`/`GPIO9`), internal SPI flash pins, RTC 3 mA current limits, and C macro identifier validation. |
| **One-Click Exports** | Export production-ready `board_pins.h` (C header with port/bit/mask macros and DRC summary), GitHub-flavored Markdown pin map tables, and RFC-4180 CSV spreadsheets. |
| **Bilingual UI** | Instant English / 简体中文 switching with authentic embedded engineering terminology. |

---

## Built-in Verified Hardware Library

| Device | Package | Bus / Core | Verified Registers & Pinout Notes | Reference |
| :--- | :--- | :--- | :--- | :--- |
| **STM32F103C8T6** | `LQFP-48` | ARM Cortex-M3 (MMIO) | `RCC`, `GPIOA/B/C`, `USART1`, `SPI1`, `I2C1`, `TIM2` + full Pins 1–48 (`VBAT`, `NRST`, `VDDA`, `BOOT0`, `SWDIO`/`SWCLK`, `OSC_IN`/`OSC_OUT`, 5V-tolerant & RTC 3 mA notes) | ST RM0008 / DS5319 |
| **ESP32-C3** | `QFN-32 + EPAD` | RISC-V RV32IMC (MMIO) | `GPIO` (incl. `GPIO_STRAP_REG`), `IO_MUX`, `UART0`, `I2C0`, `SYSTEM` + Pins 1–32 & center `EPAD (GND)`, explicit Boot Strapping warnings (`GPIO2`/`GPIO8`/`GPIO9`) & Flash pins | Espressif ESP32-C3 DS / TRM |
| **INA219** | `SOIC-8` | I2C (`0x40`–`0x4F`, 16-bit) | `CONFIG` (`0x00`, reset `0x399F`), `SHUNT_V` (`0x01`), `BUS_V` (`0x02`), `POWER` (`0x03`), `CURRENT` (`0x04`), `CALIB` (`0x05`) + Pins 1–8 | TI SBOS448G |
| **MPU6050** | `QFN-24 + EPAD` | I2C (`0x68`/`0x69`, 8-bit) | `SMPLRT_DIV`, `CONFIG`, `GYRO_CONFIG` (`0x1B`), `ACCEL_CONFIG` (`0x1C`), `INT_PIN_CFG`, `INT_ENABLE`, `USER_CTRL`, `PWR_MGMT_1` (`0x6B`, reset `0x40`), `PWR_MGMT_2`, `WHO_AM_I` (`0x75` = `0x68`) + Pins 1–24 & `EPAD` | InvenSense RM-MPU-6000A-00 |

---

## Keyboard Shortcuts

| Key | Action |
| :---: | :--- |
| `1` / `2` | Switch between **Register Workbench** and **SVG Pinout Studio** |
| `/` | Focus peripheral/register search or pin/signal search |
| `R` | Reset active register to hardware reset value |
| `D` | Toggle **Before vs. After Hex Diff** mode |

---

## Architecture

RegPin separates pure, framework-free hardware logic from the React presentation layer so core engines are straightforward to test and reuse:

```text
src/
├── core/
│   ├── types.ts        # Strict TypeScript hardware domain models
│   ├── bitMath.ts      # Unsigned 32-bit safe bitwise & snapshot diff engine
│   ├── svdParser.ts    # CMSIS-SVD XML parser (derivedFrom, dim, cluster, dual bit ranges)
│   ├── pinDrc.ts       # Hardware pin multiplexing & electrical DRC engine
│   ├── codeGen.ts      # CMSIS C macros, RMW snippets, board_pins.h, Markdown, CSV
│   └── __tests__/      # Vitest unit test suites
├── data/chips/         # Datasheet-verified MCU & I2C IC datasets + sample SVD
├── components/         # Oscilloscope dark-mode workbench & SVG IC package renderers
└── i18n/               # EN / ZH bilingual dictionary
```

---

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Start local dev server
npm run dev

# 3. Run typecheck and Vitest unit tests
npx tsc --noEmit
npm test

# 4. Build production bundle (configured for /RegPin/ base path)
npm run build
npm run preview
```

---

## License

Released under the [MIT License](./LICENSE).
