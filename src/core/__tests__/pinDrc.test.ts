import { describe, expect, it } from 'vitest';
import { ESP32_C3, MPU6050, STM32F103C8T6 } from '../../data/chips';
import { getPinWorstSeverity, runPinDrc } from '../pinDrc';
import type { PinAssignment } from '../types';

describe('pinDrc — Hardware pin multiplexing & electrical DRC engine', () => {
  it('passes cleanly for non-conflicting STM32F103C8T6 assignments', () => {
    const assignments: Record<number, PinAssignment> = {
      30: { pinNumber: 30, selectedFunction: 'USART1_TX', netLabel: 'UART_TX' },
      31: { pinNumber: 31, selectedFunction: 'USART1_RX', netLabel: 'UART_RX' },
      42: { pinNumber: 42, selectedFunction: 'I2C1_SCL', netLabel: 'I2C_SCL' },
      43: { pinNumber: 43, selectedFunction: 'I2C1_SDA', netLabel: 'I2C_SDA' },
    };
    const issues = runPinDrc(STM32F103C8T6.packageSpec, assignments);
    expect(issues.length).toBe(0);
  });

  it('detects duplicate peripheral signal conflicts (I2C1_SDA on PB7 and PB9)', () => {
    const assignments: Record<number, PinAssignment> = {
      43: { pinNumber: 43, selectedFunction: 'I2C1_SDA', netLabel: 'BUS_SDA_A' },
      46: { pinNumber: 46, selectedFunction: 'I2C1_SDA', netLabel: 'BUS_SDA_B' },
    };
    const issues = runPinDrc(STM32F103C8T6.packageSpec, assignments);
    const dup = issues.find((i) => i.code === 'DUPLICATE_SIGNAL');
    expect(dup).toBeDefined();
    expect(dup?.severity).toBe('error');
    expect(dup?.pinNumbers).toEqual([43, 46]);
    expect(getPinWorstSeverity(43, issues)).toBe('error');
    expect(getPinWorstSeverity(46, issues)).toBe('error');
  });

  it('warns when SWDIO (PA13) is repurposed to GPIO, but stays quiet when kept as SWDIO', () => {
    const keptAsSwd = runPinDrc(STM32F103C8T6.packageSpec, {
      34: { pinNumber: 34, selectedFunction: 'SWDIO', netLabel: 'SWD_IO' },
    });
    expect(keptAsSwd.some((i) => i.code === 'DEBUG_PIN_USED')).toBe(false);

    const repurposed = runPinDrc(STM32F103C8T6.packageSpec, {
      34: { pinNumber: 34, selectedFunction: 'PA13', netLabel: 'USER_BTN' },
    });
    expect(repurposed.some((i) => i.code === 'DEBUG_PIN_USED')).toBe(true);
    expect(getPinWorstSeverity(34, repurposed)).toBe('warning');
  });

  it('flags ESP32-C3 Boot Strapping pins (GPIO2, GPIO8, GPIO9) and internal SPI Flash pins', () => {
    const assignments: Record<number, PinAssignment> = {
      6: { pinNumber: 6, selectedFunction: 'GPIO2', netLabel: 'RELAY_CTRL' },
      14: { pinNumber: 14, selectedFunction: 'I2C0_SDA', netLabel: 'SENS_SDA' },
      15: { pinNumber: 15, selectedFunction: 'I2C0_SCL', netLabel: 'SENS_SCL' },
      19: { pinNumber: 19, selectedFunction: 'GPIO12', netLabel: 'BAD_FLASH_PIN' },
    };
    const issues = runPinDrc(ESP32_C3.packageSpec, assignments);
    const strapIssues = issues.filter((i) => i.code === 'STRAPPING_PIN_USED');
    expect(strapIssues.length).toBe(3);
    expect(issues.some((i) => i.code === 'FLASH_PIN_USED' && i.severity === 'error')).toBe(
      true
    );
  });

  it('detects duplicate Net Labels, invalid C identifiers, and MPU6050 reserved pins', () => {
    const stmIssues = runPinDrc(STM32F103C8T6.packageSpec, {
      10: { pinNumber: 10, selectedFunction: 'PA0', netLabel: '123-BAD' },
      11: { pinNumber: 11, selectedFunction: 'PA1', netLabel: '123-BAD' },
    });
    expect(stmIssues.some((i) => i.code === 'INVALID_NET_IDENTIFIER')).toBe(true);
    expect(stmIssues.some((i) => i.code === 'DUPLICATE_NET_LABEL')).toBe(true);

    const mpuIssues = runPinDrc(MPU6050.packageSpec, {
      19: { pinNumber: 19, selectedFunction: 'RESV', netLabel: 'DO_NOT_WIRE' },
    });
    expect(mpuIssues.some((i) => i.code === 'RESERVED_PIN_ASSIGNED')).toBe(true);
  });
});
