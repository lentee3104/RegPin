import { describe, expect, it } from 'vitest';
import { INA219, MPU6050, STM32F103C8T6 } from '../../data/chips';
import {
  generateBoardPinsHeader,
  generatePinMapCsv,
  generatePinMapMarkdown,
  generateRegisterCCode,
} from '../codeGen';
import { runPinDrc } from '../pinDrc';
import type { PinAssignment } from '../types';

describe('codeGen — CMSIS C macros, RMW snippets, board_pins.h, Markdown, CSV', () => {
  it('generates CMSIS _Pos/_Msk macros and safe RMW snippet for STM32 RCC->APB2ENR', () => {
    const rcc = STM32F103C8T6.peripherals.find((p) => p.name === 'RCC')!;
    const apb2enr = rcc.registers.find((r) => r.name === 'APB2ENR')!;

    // Enable IOPAEN (bit 2), IOPBEN (bit 3), USART1EN (bit 14) => 0x0000400C
    const code = generateRegisterCCode(STM32F103C8T6, rcc, apb2enr, 0x0000400c, {
      scope: 'changed',
    });

    expect(code).toContain('RCC->APB2ENR @ 0x40021018');
    expect(code).toContain('#define RCC_APB2ENR_USART1EN_Pos  (14U)');
    expect(code).toContain('#define RCC_APB2ENR_IOPAEN_Msk  (0x1UL << RCC_APB2ENR_IOPAEN_Pos)');
    expect(code).toContain('uint32_t reg = RCC->APB2ENR;');
    expect(code).toContain('reg &= ~(');
    expect(code).toContain('RCC->APB2ENR = reg;');
  });

  it('handles Bit 31 safely in Write-Only GPIOA->BSRR atomic write generation', () => {
    const gpioa = STM32F103C8T6.peripherals.find((p) => p.name === 'GPIOA')!;
    const bsrr = gpioa.registers.find((r) => r.name === 'BSRR')!;

    const code = generateRegisterCCode(STM32F103C8T6, gpioa, bsrr, 0x80000001, {
      scope: 'changed',
    });
    expect(code).toContain('0x80000000');
    expect(code).toContain('GPIOA_BSRR_BR15_Pos  (31U)');
    expect(code).not.toMatch(/0x-|-\d/);
  });

  it('generates I2C register helper snippets for INA219 and Read-Only decode for MPU6050 WHO_AM_I', () => {
    const inaP = INA219.peripherals[0]!;
    const configReg = inaP.registers.find((r) => r.name === 'CONFIG')!;
    const inaCode = generateRegisterCCode(INA219, inaP, configReg, 0x019f, {
      scope: 'changed',
    });
    expect(inaCode).toContain('#define INA219_I2C_ADDR          (0x40U)');
    expect(inaCode).toContain('#define INA219_CONFIG_REG_ADDR  (0x00U)');
    expect(inaCode).toContain('i2c_write_reg16');

    const mpuP = MPU6050.peripherals[0]!;
    const whoAmI = mpuP.registers.find((r) => r.name === 'WHO_AM_I')!;
    const mpuCode = generateRegisterCCode(MPU6050, mpuP, whoAmI, 0x68);
    expect(mpuCode).toContain('Read-Only (RO)');
    expect(mpuCode).toContain('i2c_read_reg8');
  });

  it('exports board_pins.h, Markdown, and RFC-4180 CSV with sanitized macros and DRC notes', () => {
    const assignments: Record<number, PinAssignment> = {
      30: { pinNumber: 30, selectedFunction: 'USART1_TX', netLabel: 'NET_DBG_TX', note: '115200, 8N1' },
      43: { pinNumber: 43, selectedFunction: 'I2C1_SDA', netLabel: 'NET_I2C_SDA' },
      46: { pinNumber: 46, selectedFunction: 'I2C1_SDA', netLabel: 'NET_I2C_SDA_DUP' },
    };
    const issues = runPinDrc(STM32F103C8T6.packageSpec, assignments);

    const header = generateBoardPinsHeader(STM32F103C8T6, assignments, issues);
    expect(header).toContain('#ifndef BOARD_PINS_H');
    expect(header).toContain('#define PIN_NET_DBG_TX_PORT       GPIOA');
    expect(header).toContain('#define PIN_NET_DBG_TX_BIT        (9U)');
    expect(header).toContain('[ERROR] Duplicate peripheral signal');

    const md = generatePinMapMarkdown(STM32F103C8T6, assignments, true);
    expect(md).toContain('| 30 | `PA9` | `USART1_TX` |');
    expect(md).toContain('`NET_DBG_TX`');

    const csv = generatePinMapCsv(STM32F103C8T6, assignments);
    expect(csv).toContain('"115200, 8N1"');
  });
});
