import type {
  BitWidth,
  FieldDiffEntry,
  RegisterDiffResult,
  RegisterField,
} from './types';

/**
 * Return an unsigned bitmask with the lowest `width` bits set to 1.
 * Strictly handles width === 32 without JS 32-bit signed shift overflow.
 */
export function widthMask(width: number): number {
  if (width <= 0) return 0;
  if (width >= 32) return 0xffffffff;
  return (((1 << width) >>> 0) - 1) >>> 0;
}

/**
 * Clamp any number to an unsigned integer of `bitWidth` bits (8, 16, or 32).
 */
export function maskToWidth(value: number, bitWidth: BitWidth): number {
  return ((value >>> 0) & widthMask(bitWidth)) >>> 0;
}

/**
 * Compute an unsigned 32-bit shifted field mask: `widthMask(width) << lsb`.
 */
export function computeFieldMask(lsb: number, width: number): number {
  if (width <= 0 || lsb < 0 || lsb >= 32) return 0;
  const clampedWidth = Math.min(width, 32 - lsb);
  const raw = widthMask(clampedWidth);
  return ((raw << lsb) >>> 0);
}

/**
 * Read a single bit (0 or 1) at `bitIndex` (0..31) without sign extension.
 */
export function getBit(value: number, bitIndex: number): 0 | 1 {
  if (bitIndex < 0 || bitIndex > 31) return 0;
  return (((value >>> bitIndex) & 1) >>> 0) as 0 | 1;
}

/**
 * Set or clear a single bit (0..31) safely as an unsigned 32-bit integer.
 */
export function setBit(
  value: number,
  bitIndex: number,
  high: boolean,
  bitWidth: BitWidth = 32
): number {
  if (bitIndex < 0 || bitIndex >= bitWidth) return maskToWidth(value, bitWidth);
  const bitMask = (1 << bitIndex) >>> 0;
  const unsignedVal = maskToWidth(value, bitWidth);
  if (high) {
    return (unsignedVal | bitMask) >>> 0;
  }
  return (unsignedVal & ((~bitMask) >>> 0)) >>> 0;
}

/**
 * Toggle a single bit (0..31) safely as an unsigned 32-bit integer.
 */
export function toggleBit(
  value: number,
  bitIndex: number,
  bitWidth: BitWidth = 32
): number {
  if (bitIndex < 0 || bitIndex >= bitWidth) return maskToWidth(value, bitWidth);
  const bitMask = (1 << bitIndex) >>> 0;
  return ((maskToWidth(value, bitWidth) ^ bitMask) >>> 0);
}

/**
 * Extract an unsigned bitfield value `[lsb + width - 1 : lsb]`.
 */
export function extractField(
  regValue: number,
  lsb: number,
  width: number
): number {
  if (width <= 0 || lsb < 0 || lsb >= 32) return 0;
  const clampedWidth = Math.min(width, 32 - lsb);
  return (((regValue >>> 0) >>> lsb) & widthMask(clampedWidth)) >>> 0;
}

/**
 * Insert an unsigned bitfield value into `regValue` at `[lsb + width - 1 : lsb]`.
 */
export function insertField(
  regValue: number,
  lsb: number,
  width: number,
  fieldValue: number,
  bitWidth: BitWidth = 32
): number {
  if (width <= 0 || lsb < 0 || lsb >= bitWidth) {
    return maskToWidth(regValue, bitWidth);
  }
  const clampedWidth = Math.min(width, bitWidth - lsb);
  const fMask = widthMask(clampedWidth);
  const shiftedMask = ((fMask << lsb) >>> 0);
  const cleared = (maskToWidth(regValue, bitWidth) & ((~shiftedMask) >>> 0)) >>> 0;
  const placed = (((fieldValue >>> 0) & fMask) << lsb) >>> 0;
  return maskToWidth((cleared | placed) >>> 0, bitWidth);
}

/**
 * Unsigned 32-bit addition used for baseAddress + addressOffset.
 */
export function addUnsigned32(a: number, b: number): number {
  return ((a >>> 0) + (b >>> 0)) >>> 0;
}

/**
 * Format an unsigned integer as fixed-width uppercase hexadecimal (e.g. `0x40021018`).
 */
export function formatHex(value: number, bitWidth: BitWidth = 32): string {
  const digits = Math.ceil(bitWidth / 4);
  const masked = maskToWidth(value, bitWidth);
  return '0x' + masked.toString(16).toUpperCase().padStart(digits, '0');
}

/**
 * Format an unsigned integer as minimal uppercase hex without full zero padding (e.g. `0x3`).
 */
export function formatShortHex(value: number): string {
  return '0x' + (value >>> 0).toString(16).toUpperCase();
}

/**
 * Format an unsigned integer as fixed-width binary with optional nibble underscores.
 */
export function formatBin(
  value: number,
  bitWidth: BitWidth = 32,
  grouped = true
): string {
  const masked = maskToWidth(value, bitWidth);
  const raw = masked.toString(2).padStart(bitWidth, '0');
  if (!grouped) return '0b' + raw;
  const groups: string[] = [];
  for (let i = 0; i < raw.length; i += 4) {
    groups.push(raw.slice(i, i + 4));
  }
  return '0b' + groups.join('_');
}

/**
 * Format an unsigned integer as a base-10 string.
 */
export function formatDec(value: number, bitWidth: BitWidth = 32): string {
  return String(maskToWidth(value, bitWidth));
}

export type ParseNumericResult =
  | { ok: true; value: number }
  | { ok: false; error: string };

/**
 * Parse a user-entered numeric register/field literal:
 * Supports hexadecimal (`0x...`), binary (`0b...`), SVD binary (`#...`),
 * and unsigned decimal. Allows `_` or whitespace visual separators.
 */
export function parseNumericInput(
  rawInput: string,
  maxBits: number = 32
): ParseNumericResult {
  const cleaned = rawInput.trim().replace(/[_\s]/g, '');
  if (!cleaned) {
    return { ok: false, error: 'Empty numeric input' };
  }
  if (cleaned.startsWith('-')) {
    return { ok: false, error: 'Negative values are not allowed for unsigned registers' };
  }

  let parsedBig: bigint;
  try {
    if (/^0[xX][0-9a-fA-F]+$/.test(cleaned)) {
      parsedBig = BigInt(cleaned);
    } else if (/^0[bB][01]+$/.test(cleaned)) {
      parsedBig = BigInt(cleaned);
    } else if (/^#[01]+$/.test(cleaned)) {
      parsedBig = BigInt('0b' + cleaned.slice(1));
    } else if (/^[0-9]+$/.test(cleaned)) {
      parsedBig = BigInt(cleaned);
    } else {
      return { ok: false, error: `Invalid numeric syntax: "${rawInput.trim()}"` };
    }
  } catch {
    return { ok: false, error: `Could not parse value: "${rawInput.trim()}"` };
  }

  const maxAllowed = (1n << BigInt(maxBits)) - 1n;
  if (parsedBig < 0n || parsedBig > maxAllowed) {
    return {
      ok: false,
      error: `Value out of range for ${maxBits}-bit unsigned integer (0 .. 0x${maxAllowed.toString(16).toUpperCase()})`,
    };
  }

  return { ok: true, value: Number(parsedBig) >>> 0 };
}

/**
 * Parse a CMSIS-SVD numeric string (decimal, `0x`, `0b`, or `#` binary with optional `x` wildcards).
 */
export function parseSvdNumber(raw: string | null | undefined, fallback = 0): {
  value: number;
  rawPattern?: string;
} {
  if (!raw) return { value: fallback >>> 0 };
  const cleaned = raw.trim().replace(/[_\s]/g, '');
  if (!cleaned) return { value: fallback >>> 0 };

  if (cleaned.startsWith('#')) {
    const bits = cleaned.slice(1);
    const hasWildcard = /[xX]/.test(bits);
    const concrete = bits.replace(/[xX]/g, '0');
    if (/^[01]+$/.test(concrete)) {
      const num = Number(BigInt('0b' + concrete) & 0xffffffffn) >>> 0;
      return hasWildcard ? { value: num, rawPattern: cleaned } : { value: num };
    }
    return { value: fallback >>> 0 };
  }

  if (/^0[xX][0-9a-fA-F]+$/.test(cleaned)) {
    return { value: Number(BigInt(cleaned) & 0xffffffffn) >>> 0 };
  }
  if (/^0[bB][01]+$/.test(cleaned)) {
    return { value: Number(BigInt(cleaned) & 0xffffffffn) >>> 0 };
  }
  if (/^\+?[0-9]+$/.test(cleaned)) {
    return { value: Number(BigInt(cleaned) & 0xffffffffn) >>> 0 };
  }
  return { value: fallback >>> 0 };
}

/**
 * Compute bit-level and field-level diff between two register values
 * (Before Snapshot vs After Snapshot, or Reset Value vs Current Value).
 */
export function diffRegisters(
  beforeValue: number,
  afterValue: number,
  fields: RegisterField[],
  bitWidth: BitWidth = 32
): RegisterDiffResult {
  const before = maskToWidth(beforeValue, bitWidth);
  const after = maskToWidth(afterValue, bitWidth);
  const xorMask = (before ^ after) >>> 0;

  const changedBits: number[] = [];
  for (let bit = bitWidth - 1; bit >= 0; bit--) {
    if (getBit(xorMask, bit) === 1) {
      changedBits.push(bit);
    }
  }

  const fieldDiffs: FieldDiffEntry[] = fields.map((field) => {
    const bVal = extractField(before, field.bitOffset, field.bitWidth);
    const aVal = extractField(after, field.bitOffset, field.bitWidth);
    const beforeEnum = field.enumeratedValues.find((e) => e.value === bVal);
    const afterEnum = field.enumeratedValues.find((e) => e.value === aVal);
    return {
      field,
      beforeValue: bVal,
      afterValue: aVal,
      beforeEnum,
      afterEnum,
      changed: bVal !== aVal,
    };
  });

  return {
    beforeValue: before,
    afterValue: after,
    xorMask,
    changedBits,
    fields: fieldDiffs,
  };
}

/**
 * Find the field owning a specific bit index, or undefined if the bit is Reserved.
 */
export function findFieldAtBit(
  fields: RegisterField[],
  bitIndex: number
): RegisterField | undefined {
  return fields.find(
    (f) => bitIndex >= f.bitOffset && bitIndex < f.bitOffset + f.bitWidth
  );
}
