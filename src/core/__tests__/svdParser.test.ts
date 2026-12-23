import { describe, expect, it } from 'vitest';
import { SAMPLE_CMSIS_SVD } from '../../data/chips/sampleSvd';
import { parseSvdXml, searchPeripherals } from '../svdParser';

describe('svdParser — CMSIS-SVD XML engine', () => {
  it('parses derivedFrom peripherals, dual bitfield formats, enums, W1C, and Bit 31 reset values', () => {
    const res = parseSvdXml(SAMPLE_CMSIS_SVD, 'STM32F4_SAMPLE.svd');

    expect(res.chip.name).toBe('STM32F4_SAMPLE');
    expect(res.chip.source).toBe('svd');
    expect(res.stats.peripheralCount).toBe(2);
    expect(res.stats.derivedPeripheralsResolved).toBe(1);

    const tim2 = res.chip.peripherals.find((p) => p.name === 'TIM2');
    const tim3 = res.chip.peripherals.find((p) => p.name === 'TIM3');
    expect(tim2).toBeDefined();
    expect(tim3).toBeDefined();

    // TIM3 inherits TIM2 registers and rebases absolute physical addresses
    expect(tim3?.derivedFrom).toBe('TIM2');
    expect(tim3?.baseAddress).toBe(0x40000400);
    expect(tim3?.registers.length).toBe(tim2?.registers.length);

    const tim3Cnt = tim3?.registers.find((r) => r.name === 'CNT');
    expect(tim3Cnt?.addressOffset).toBe(0x24);
    expect(tim3Cnt?.absoluteAddress).toBe(0x40000424);
    expect(tim3Cnt?.resetValue).toBe(0x80000000);

    // Check <bitRange>[31:31]</bitRange> & read-only access
    const uifcpy = tim3Cnt?.fields.find((f) => f.name === 'UIFCPY');
    expect(uifcpy?.bitOffset).toBe(31);
    expect(uifcpy?.bitWidth).toBe(1);
    expect(uifcpy?.access).toBe('RO');

    // Check <bitRange>[9:8]</bitRange> and #00 / #01 / 0b10 enums
    const tim2Cr1 = tim2?.registers.find((r) => r.name === 'CR1');
    const ckd = tim2Cr1?.fields.find((f) => f.name === 'CKD');
    expect(ckd?.bitOffset).toBe(8);
    expect(ckd?.bitWidth).toBe(2);
    expect(ckd?.enumeratedValues.map((e) => [e.name, e.value])).toEqual([
      ['DIV1', 0],
      ['DIV2', 1],
      ['DIV4', 2],
    ]);

    // Check <bitOffset> + <bitWidth> format
    const uifremap = tim2Cr1?.fields.find((f) => f.name === 'UIFREMAP');
    expect(uifremap?.bitOffset).toBe(11);
    expect(uifremap?.bitWidth).toBe(1);

    // Check <modifiedWriteValues>oneToClear</modifiedWriteValues> -> W1C
    const tim2Sr = tim2?.registers.find((r) => r.name === 'SR');
    const uif = tim2Sr?.fields.find((f) => f.name === 'UIF');
    expect(uif?.access).toBe('W1C');
  });

  it('supports chained derivedFrom, dim arrays, clusters, and guards against circular inheritance', () => {
    const complexSvd = `<?xml version="1.0" encoding="utf-8"?>
    <device>
      <name>CHAIN_TEST</name>
      <size>32</size>
      <peripherals>
        <peripheral>
          <name>BASE_TIM</name>
          <baseAddress>0x40000000</baseAddress>
          <registers>
            <register>
              <dim>3</dim>
              <dimIncrement>4</dimIncrement>
              <dimIndex>1-3</dimIndex>
              <name>CCR%s</name>
              <addressOffset>0x34</addressOffset>
              <fields>
                <field>
                  <name>VAL</name>
                  <lsb>0</lsb>
                  <msb>15</msb>
                </field>
              </fields>
            </register>
            <cluster>
              <name>CH</name>
              <addressOffset>0x80</addressOffset>
              <register>
                <name>CFG</name>
                <addressOffset>0x04</addressOffset>
                <size>16</size>
                <fields>
                  <field>
                    <name>EN</name>
                    <bitOffset>0</bitOffset>
                    <bitWidth>1</bitWidth>
                  </field>
                </fields>
              </register>
            </cluster>
          </registers>
        </peripheral>
        <peripheral derivedFrom="BASE_TIM">
          <name>MID_TIM</name>
          <baseAddress>0x40000400</baseAddress>
        </peripheral>
        <peripheral derivedFrom="MID_TIM">
          <name>LEAF_TIM</name>
          <baseAddress>0x40000800</baseAddress>
        </peripheral>
        <peripheral derivedFrom="CYCLE_B">
          <name>CYCLE_A</name>
          <baseAddress>0x50000000</baseAddress>
        </peripheral>
        <peripheral derivedFrom="CYCLE_A">
          <name>CYCLE_B</name>
          <baseAddress>0x50000400</baseAddress>
        </peripheral>
      </peripherals>
    </device>`;

    const res = parseSvdXml(complexSvd);
    const leaf = res.chip.peripherals.find((p) => p.name === 'LEAF_TIM');
    expect(leaf?.registers.map((r) => r.name)).toEqual([
      'CCR1',
      'CCR2',
      'CCR3',
      'CH_CFG',
    ]);
    expect(leaf?.registers.find((r) => r.name === 'CCR3')?.absoluteAddress).toBe(
      0x4000083c
    );
    expect(leaf?.registers.find((r) => r.name === 'CH_CFG')?.absoluteAddress).toBe(
      0x40000884
    );
    expect(leaf?.registers.find((r) => r.name === 'CH_CFG')?.size).toBe(16);
    expect(res.warnings.some((w) => w.includes('Circular derivedFrom'))).toBe(
      true
    );
  });

  it('fuzzy searches peripherals and registers by name or hex address', () => {
    const res = parseSvdXml(SAMPLE_CMSIS_SVD);
    expect(searchPeripherals(res.chip.peripherals, 'tim3').length).toBe(1);
    expect(searchPeripherals(res.chip.peripherals, '0x40000424')[0]?.name).toBe(
      'TIM3'
    );
    expect(searchPeripherals(res.chip.peripherals, 'UIFCPY').length).toBe(2);
  });

  it('throws clear errors on empty or malformed XML', () => {
    expect(() => parseSvdXml('')).toThrow();
    expect(() => parseSvdXml('<not-a-device></not-a-device>')).toThrow(
      /expected <device>/i
    );
  });
});
