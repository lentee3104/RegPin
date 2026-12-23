import { describe, expect, it } from 'vitest';
import { BUILTIN_CHIPS, STM32F103C8T6 } from '../../data/chips';
import { SAMPLE_CMSIS_SVD } from '../../data/chips/sampleSvd';
import { localizeHwText, localizeNumericError } from '../../i18n/hardwareZh';
import { runPinDrc } from '../pinDrc';
import { parseSvdXml } from '../svdParser';

const HAS_CJK = /[\u4e00-\u9fff]/;

describe('i18n — 100% Chinese localization coverage for built-in hardware & DRC', () => {
  it('translates every built-in chip peripheral, register, field, enum, pin note, and warning into Chinese', () => {
    const untranslated: string[] = [];

    const check = (context: string, text: string | undefined) => {
      if (!text || !text.trim()) return;
      const zh = localizeHwText(text, 'zh');
      // Pure formula like "fPCLK / 2" is intentionally kept universal; everything else must have Chinese
      if (/^fPCLK\s*\/\s*\d+$/.test(text)) return;
      if (!HAS_CJK.test(zh)) {
        untranslated.push(`${context}: "${text}" -> "${zh}"`);
      }
    };

    for (const chip of BUILTIN_CHIPS) {
      check(`${chip.name}.description`, chip.description);

      for (const p of chip.peripherals) {
        check(`${chip.name}.${p.name}.description`, p.description);
        if (p.i2cAddressRange) {
          check(`${chip.name}.${p.name}.i2cAddressRange`, p.i2cAddressRange);
        }
        for (const r of p.registers) {
          check(`${chip.name}.${p.name}.${r.name}.description`, r.description);
          for (const f of r.fields) {
            check(
              `${chip.name}.${p.name}.${r.name}.${f.name}.description`,
              f.description
            );
            for (const ev of f.enumeratedValues) {
              check(
                `${chip.name}.${p.name}.${r.name}.${f.name}.${ev.name}.description`,
                ev.description
              );
            }
          }
        }
      }

      if (chip.packageSpec) {
        for (const pin of chip.packageSpec.pins) {
          check(`${chip.name}.Pin${pin.number}.electricalNote`, pin.electricalNote);
          for (const w of pin.warnings ?? []) {
            check(`${chip.name}.Pin${pin.number}.warn.title`, w.title);
            check(`${chip.name}.Pin${pin.number}.warn.detail`, w.detail);
          }
        }
      }

      if (chip.exampleAssignments) {
        for (const [pinNum, assign] of Object.entries(chip.exampleAssignments)) {
          check(`${chip.name}.example.Pin${pinNum}.note`, assign.note);
        }
      }
    }

    expect(untranslated).toEqual([]);
  });

  it('translates Sample CMSIS-SVD descriptions and generic external SVD patterns into Chinese', () => {
    const parsed = parseSvdXml(SAMPLE_CMSIS_SVD, 'STM32F4_SAMPLE.svd');
    expect(HAS_CJK.test(localizeHwText(parsed.chip.description, 'zh'))).toBe(true);
    for (const p of parsed.chip.peripherals) {
      expect(HAS_CJK.test(localizeHwText(p.description, 'zh'))).toBe(true);
      for (const r of p.registers) {
        expect(HAS_CJK.test(localizeHwText(r.description, 'zh'))).toBe(true);
        for (const f of r.fields) {
          expect(HAS_CJK.test(localizeHwText(f.description, 'zh'))).toBe(true);
        }
      }
    }

    expect(localizeHwText('SPI3 clock enable', 'zh')).toBe('SPI3 时钟使能');
    expect(localizeHwText('Timer 4 control register 1', 'zh')).toBe(
      'Timer 4 控制寄存器 1'
    );
    expect(localizeNumericError('Empty numeric input', 'zh')).toBe(
      '数值输入不能为空'
    );
  });

  it('emits localized Chinese Hardware DRC titles and details when locale is zh', () => {
    const issues = runPinDrc(
      STM32F103C8T6.packageSpec,
      {
        34: { pinNumber: 34, selectedFunction: 'PA13', netLabel: 'BTN_USER' },
        43: { pinNumber: 43, selectedFunction: 'I2C1_SDA', netLabel: 'SDA_1' },
        46: { pinNumber: 46, selectedFunction: 'I2C1_SDA', netLabel: 'SDA_2' },
      },
      'zh'
    );

    expect(issues.length).toBeGreaterThanOrEqual(2);
    for (const issue of issues) {
      expect(HAS_CJK.test(issue.title)).toBe(true);
      expect(HAS_CJK.test(issue.detail)).toBe(true);
    }
  });
});
