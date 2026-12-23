import { describe, expect, it } from 'vitest';
import { BUILTIN_CHIPS, ESP32_C3, INA219, MPU6050, STM32F103C8T6 } from '../../data/chips';

describe('Built-in verified hardware chip datasets', () => {
  it('contains all 4 verified chips with valid packages and register maps', () => {
    expect(BUILTIN_CHIPS.length).toBe(4);
    for (const chip of BUILTIN_CHIPS) {
      expect(chip.peripherals.length).toBeGreaterThan(0);
      expect(chip.packageSpec).toBeDefined();
      for (const p of chip.peripherals) {
        expect(p.registers.length).toBeGreaterThan(0);
        for (const r of p.registers) {
          for (const f of r.fields) {
            expect(f.bitOffset).toBeGreaterThanOrEqual(0);
            expect(f.bitOffset + f.bitWidth).toBeLessThanOrEqual(r.size);
          }
        }
      }
    }
  });

  it('verifies STM32F103C8T6 LQFP48 pinout (1..48) and RM0008 physical addresses', () => {
    const pins = STM32F103C8T6.packageSpec!.pins;
    expect(pins.length).toBe(48);
    expect(pins.map((p) => p.number)).toEqual(
      Array.from({ length: 48 }, (_, i) => i + 1)
    );
    expect(pins.find((p) => p.number === 1)?.name).toBe('VBAT');
    expect(pins.find((p) => p.number === 7)?.name).toBe('NRST');
    expect(pins.find((p) => p.number === 9)?.name).toBe('VDDA');
    expect(pins.find((p) => p.number === 34)?.defaultFunction).toBe('SWDIO');
    expect(pins.find((p) => p.number === 37)?.defaultFunction).toBe('SWCLK');
    expect(pins.find((p) => p.number === 44)?.name).toBe('BOOT0');

    const rcc = STM32F103C8T6.peripherals.find((p) => p.name === 'RCC')!;
    expect(rcc.registers.find((r) => r.name === 'APB2ENR')?.absoluteAddress).toBe(
      0x40021018
    );
  });

  it('verifies ESP32-C3 QFN32 + EPAD pinout and strapping pins GPIO2/8/9', () => {
    const pins = ESP32_C3.packageSpec!.pins;
    expect(pins.length).toBe(33); // 32 perimeter + EPAD
    expect(pins.find((p) => p.side === 'epad')?.name).toBe('GND');
    for (const gpioName of ['GPIO2', 'GPIO8', 'GPIO9']) {
      const pin = pins.find((p) => p.name === gpioName);
      expect(pin?.warnings?.some((w) => w.kind === 'strapping')).toBe(true);
    }
  });

  it('verifies INA219 (SOIC-8, 0x40) and MPU6050 (QFN24, 0x68) datasheet registers', () => {
    expect(INA219.i2cAddress).toBe(0x40);
    expect(INA219.packageSpec?.pins.length).toBe(8);
    expect(
      INA219.peripherals[0]?.registers.find((r) => r.name === 'CONFIG')?.resetValue
    ).toBe(0x399f);

    expect(MPU6050.i2cAddress).toBe(0x68);
    expect(MPU6050.packageSpec?.pins.length).toBe(25); // 24 + EPAD
    expect(
      MPU6050.peripherals[0]?.registers.find((r) => r.name === 'PWR_MGMT_1')?.resetValue
    ).toBe(0x40);
    expect(
      MPU6050.peripherals[0]?.registers.find((r) => r.name === 'WHO_AM_I')?.resetValue
    ).toBe(0x68);
  });
});
