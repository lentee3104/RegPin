import { describe, expect, it } from 'vitest';
import {
  addUnsigned32,
  computeFieldMask,
  diffRegisters,
  extractField,
  formatBin,
  formatDec,
  formatHex,
  getBit,
  insertField,
  parseNumericInput,
  parseSvdNumber,
  setBit,
  toggleBit,
  widthMask,
} from '../bitMath';
import type { RegisterField } from '../types';

describe('bitMath — unsigned 32-bit safety & Bit 31 boundary', () => {
  it('computes widthMask safely including 32-bit full mask without overflow', () => {
    expect(widthMask(0)).toBe(0);
    expect(widthMask(1)).toBe(1);
    expect(widthMask(8)).toBe(0xff);
    expect(widthMask(16)).toBe(0xffff);
    expect(widthMask(31)).toBe(0x7fffffff);
    expect(widthMask(32)).toBe(0xffffffff);
    expect(widthMask(32)).toBe(4294967295);
    expect(widthMask(32)).toBeGreaterThan(0);
  });

  it('handles Bit 31 set, clear, toggle, and get without ever producing negative values', () => {
    const bit31Set = setBit(0, 31, true, 32);
    expect(bit31Set).toBe(0x80000000);
    expect(bit31Set).toBe(2147483648);
    expect(bit31Set).toBeGreaterThan(0);
    expect(getBit(bit31Set, 31)).toBe(1);
    expect(getBit(bit31Set, 30)).toBe(0);

    const toggledOn = toggleBit(0x00000001, 31, 32);
    expect(toggledOn).toBe(0x80000001);
    expect(toggledOn).toBe(2147483649);

    const toggledOff = toggleBit(toggledOn, 31, 32);
    expect(toggledOff).toBe(1);

    const clearedTop = setBit(0xffffffff, 31, false, 32);
    expect(clearedTop).toBe(0x7fffffff);
    expect(formatHex(bit31Set, 32)).toBe('0x80000000');
    expect(formatDec(0xffffffff, 32)).toBe('4294967295');
  });

  it('extracts and inserts bitfields cleanly across Bit 31 and full 32-bit width', () => {
    expect(computeFieldMask(31, 1)).toBe(0x80000000);
    expect(computeFieldMask(28, 4)).toBe(0xf0000000);
    expect(computeFieldMask(0, 32)).toBe(0xffffffff);

    expect(extractField(0x80000000, 31, 1)).toBe(1);
    expect(extractField(0xf5000000, 28, 4)).toBe(0xf);

    const inserted = insertField(0x00000000, 31, 1, 1, 32);
    expect(inserted).toBe(0x80000000);

    const replacedNibble = insertField(0x12345678, 28, 4, 0xa, 32);
    expect(replacedNibble).toBe(0xa2345678);

    const fullReplace = insertField(0x12345678, 0, 32, 0xdeadbeef, 32);
    expect(fullReplace).toBe(0xdeadbeef);
    expect(fullReplace).toBe(3735928559);
  });

  it('performs unsigned 32-bit address addition without overflow sign flip', () => {
    expect(addUnsigned32(0x40021000, 0x18)).toBe(0x40021018);
    expect(addUnsigned32(0xe000ed00, 0x0c)).toBe(0xe000ed0c);
    expect(formatHex(addUnsigned32(0xe000ed00, 0x0c), 32)).toBe('0xE000ED0C');
  });

  it('parses hex, binary, SVD #, and decimal literals and rejects negatives or overflow', () => {
    expect(parseNumericInput('0x40021018', 32)).toEqual({
      ok: true,
      value: 0x40021018,
    });
    expect(parseNumericInput('0x8000_0000', 32)).toEqual({
      ok: true,
      value: 2147483648,
    });
    expect(parseNumericInput('0xFFFFFFFF', 32)).toEqual({
      ok: true,
      value: 4294967295,
    });
    expect(parseNumericInput('0b1011_0010', 8)).toEqual({
      ok: true,
      value: 0xb2,
    });
    expect(parseNumericInput('#1010', 8)).toEqual({
      ok: true,
      value: 10,
    });
    expect(parseNumericInput('65535', 16)).toEqual({
      ok: true,
      value: 65535,
    });

    expect(parseNumericInput('-1', 32).ok).toBe(false);
    expect(parseNumericInput('0x10000', 16).ok).toBe(false);
    expect(parseNumericInput('0x100', 8).ok).toBe(false);
    expect(parseNumericInput('0xGHIJ', 32).ok).toBe(false);

    expect(formatBin(0xb2, 8, true)).toBe('0b1011_0010');
    expect(parseSvdNumber('#10x')).toEqual({ value: 4, rawPattern: '#10x' });
  });

  it('computes Before-vs-After Hex Diff accurately including Bit 31 and enum transitions', () => {
    const fields: RegisterField[] = [
      {
        name: 'TOP_FLAG',
        bitOffset: 31,
        bitWidth: 1,
        access: 'RW',
        description: 'Bit 31 flag',
        enumeratedValues: [
          { value: 0, name: 'OFF', description: 'Off' },
          { value: 1, name: 'ON', description: 'On' },
        ],
      },
      {
        name: 'MODE',
        bitOffset: 0,
        bitWidth: 2,
        access: 'RW',
        description: 'Mode select',
        enumeratedValues: [
          { value: 0, name: 'IDLE', description: 'Idle' },
          { value: 2, name: 'RUN', description: 'Run' },
        ],
      },
    ];

    const diff = diffRegisters(0x00000000, 0x80000002, fields, 32);
    expect(diff.xorMask).toBe(0x80000002);
    expect(diff.changedBits).toEqual([31, 1]);
    expect(diff.fields[0]?.changed).toBe(true);
    expect(diff.fields[0]?.beforeEnum?.name).toBe('OFF');
    expect(diff.fields[0]?.afterEnum?.name).toBe('ON');
    expect(diff.fields[1]?.changed).toBe(true);
    expect(diff.fields[1]?.afterEnum?.name).toBe('RUN');
  });
});
