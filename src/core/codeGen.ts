import {
  computeFieldMask,
  extractField,
  formatHex,
  formatShortHex,
  maskToWidth,
  widthMask,
} from './bitMath';
import type {
  ChipDefinition,
  DrcIssue,
  PeripheralDef,
  PinAssignment,
  RegisterDef,
  RegisterField,
} from './types';

export interface CodeGenOptions {
  /** 'changed' emits only fields differing from reset; 'nonzero' emits all non-zero writable fields; 'all' emits all writable fields */
  scope?: 'changed' | 'nonzero' | 'all';
}

function sanitizeMacroIdent(raw: string): string {
  const cleaned = raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_]+/g, '_')
    .replace(/^_+/, '')
    .replace(/_+$/, '');
  if (!cleaned) return 'UNNAMED';
  return /^[0-9]/.test(cleaned) ? `N_${cleaned}` : cleaned;
}

function cUintType(size: 8 | 16 | 32): string {
  if (size === 8) return 'uint8_t';
  if (size === 16) return 'uint16_t';
  return 'uint32_t';
}

function formatFieldComment(field: RegisterField, val: number): string {
  const matched = field.enumeratedValues.find((e) => e.value === val);
  if (matched) {
    return `${field.name} = ${formatShortHex(val)} (${matched.name}${matched.description ? `: ${matched.description}` : ''})`;
  }
  return `${field.name} = ${formatShortHex(val)}`;
}

/**
 * Generate production-grade CMSIS-style C bitfield macros (`_Pos`, `_Msk`)
 * and a safe Read-Modify-Write (RMW) register configuration snippet.
 */
export function generateRegisterCCode(
  chip: ChipDefinition,
  peripheral: PeripheralDef,
  register: RegisterDef,
  currentValue: number,
  options: CodeGenOptions = {}
): string {
  const scope = options.scope ?? 'changed';
  const val = maskToWidth(currentValue, register.size);
  const reset = maskToWidth(register.resetValue, register.size);
  const pMacro = sanitizeMacroIdent(peripheral.name);
  const rMacro = sanitizeMacroIdent(register.name);
  const prefix = `${pMacro}_${rMacro}`;
  const cType = cUintType(register.size);
  const isI2c = chip.busType === 'I2C' || peripheral.busType === 'I2C';

  // Pick writable fields matching the requested scope
  const writableFields = register.fields.filter((f) => f.access !== 'RO');
  const selectedFields = writableFields.filter((f) => {
    const fCur = extractField(val, f.bitOffset, f.bitWidth);
    const fRes = extractField(reset, f.bitOffset, f.bitWidth);
    if (scope === 'all') return true;
    if (scope === 'nonzero') return fCur !== 0;
    return fCur !== fRes;
  });

  // Fallback to all writable fields if nothing changed so user still sees useful macros
  const macroFields =
    selectedFields.length > 0
      ? selectedFields
      : register.fields.slice(0, Math.min(register.fields.length, 8));

  const lines: string[] = [];

  if (isI2c) {
    const i2cAddr = peripheral.i2cAddress ?? chip.i2cAddress ?? 0x00;
    lines.push(
      `/* ${chip.name} ${peripheral.name}.${register.name} — I2C 7-bit Addr ${formatHex(i2cAddr, 8)}, Reg ${formatHex(register.addressOffset, 8)} (${register.size}-bit) */`
    );
    lines.push(
      `/* Target: ${formatHex(val, register.size)} | Reset: ${formatHex(reset, register.size)} */`
    );
    lines.push(`#define ${pMacro}_I2C_ADDR          (${formatHex(i2cAddr, 8)}U)`);
    lines.push(
      `#define ${prefix}_REG_ADDR  (${formatHex(register.addressOffset, 8)}U)`
    );
  } else {
    lines.push(
      `/* ${chip.name} ${peripheral.name}->${register.name} @ ${formatHex(register.absoluteAddress, 32)} (${register.size}-bit) */`
    );
    lines.push(
      `/* Target: ${formatHex(val, register.size)} | Reset: ${formatHex(reset, register.size)} */`
    );
  }

  lines.push('');
  lines.push('/* CMSIS-style bitfield position & mask definitions */');
  if (macroFields.length === 0) {
    lines.push('/* (No named bitfields defined for this register) */');
  } else {
    for (const f of macroFields) {
      const fMacro = `${prefix}_${sanitizeMacroIdent(f.name)}`;
      const rawMask = widthMask(f.bitWidth);
      const absMask = computeFieldMask(f.bitOffset, f.bitWidth);
      lines.push(`#define ${fMacro}_Pos  (${f.bitOffset}U)`);
      lines.push(
        `#define ${fMacro}_Msk  (${formatShortHex(rawMask)}UL << ${fMacro}_Pos) /* ${formatHex(absMask, register.size)} */`
      );
    }
  }

  lines.push('');

  if (register.access === 'RO') {
    lines.push('/* Register is Read-Only (RO): snapshot decode reference */');
    if (isI2c) {
      lines.push(
        `${cType} reg_val = i2c_read_reg${register.size}(${pMacro}_I2C_ADDR, ${prefix}_REG_ADDR);`
      );
    } else {
      lines.push(`${cType} reg_val = ${peripheral.name}->${register.name};`);
    }
    for (const f of macroFields) {
      const fMacro = `${prefix}_${sanitizeMacroIdent(f.name)}`;
      lines.push(
        `${cType} ${f.name.toLowerCase()} = (reg_val & ${fMacro}_Msk) >> ${fMacro}_Pos; /* ${formatFieldComment(f, extractField(val, f.bitOffset, f.bitWidth))} */`
      );
    }
    return lines.join('\n');
  }

  if (register.access === 'WO') {
    lines.push('/* Register is Write-Only (WO): direct atomic write */');
    if (selectedFields.length === 0) {
      lines.push(
        isI2c
          ? `i2c_write_reg${register.size}(${pMacro}_I2C_ADDR, ${prefix}_REG_ADDR, ${formatHex(val, register.size)}U);`
          : `${peripheral.name}->${register.name} = ${formatHex(val, register.size)}UL;`
      );
    } else {
      const terms = selectedFields
        .filter((f) => extractField(val, f.bitOffset, f.bitWidth) !== 0)
        .map((f) => {
          const fMacro = `${prefix}_${sanitizeMacroIdent(f.name)}`;
          const fVal = extractField(val, f.bitOffset, f.bitWidth);
          return `    (${formatShortHex(fVal)}UL << ${fMacro}_Pos) /* ${formatFieldComment(f, fVal)} */`;
        });
      const expr =
        terms.length > 0 ? `\n${terms.join(' |\n')}\n` : `${formatHex(val, register.size)}UL`;
      if (isI2c) {
        lines.push(
          `i2c_write_reg${register.size}(${pMacro}_I2C_ADDR, ${prefix}_REG_ADDR, (${cType})(${expr}));`
        );
      } else {
        lines.push(`${peripheral.name}->${register.name} = ${expr.trim()};`);
      }
    }
    return lines.join('\n');
  }

  // Standard RW / W1C Safe Read-Modify-Write
  lines.push('/* Safe Read-Modify-Write (preserves unrelated & reserved bits) */');
  if (isI2c) {
    lines.push(
      `${cType} reg = i2c_read_reg${register.size}(${pMacro}_I2C_ADDR, ${prefix}_REG_ADDR);`
    );
  } else {
    lines.push(`${cType} reg = ${peripheral.name}->${register.name};`);
  }

  if (selectedFields.length === 0) {
    lines.push(`/* Value matches reset (${formatHex(reset, register.size)}); no bitfields modified */`);
    lines.push(`reg = ${formatHex(val, register.size)}UL;`);
  } else {
    const clearMasks = selectedFields.map(
      (f) => `${prefix}_${sanitizeMacroIdent(f.name)}_Msk`
    );
    lines.push(`reg &= ~(${clearMasks.join(' | ')});`);

    const setTerms = selectedFields
      .map((f) => ({
        field: f,
        fVal: extractField(val, f.bitOffset, f.bitWidth),
      }))
      .filter(({ fVal }) => fVal !== 0);

    if (setTerms.length > 0) {
      lines.push('reg |= (');
      setTerms.forEach(({ field, fVal }, idx) => {
        const fMacro = `${prefix}_${sanitizeMacroIdent(field.name)}`;
        const sep = idx < setTerms.length - 1 ? ' |' : '';
        lines.push(
          `    ((${formatShortHex(fVal)}UL << ${fMacro}_Pos) & ${fMacro}_Msk)${sep} /* ${formatFieldComment(field, fVal)} */`
        );
      });
      lines.push(');');
    }
  }

  if (isI2c) {
    lines.push(
      `i2c_write_reg${register.size}(${pMacro}_I2C_ADDR, ${prefix}_REG_ADDR, reg);`
    );
  } else {
    lines.push(`${peripheral.name}->${register.name} = reg;`);
  }

  return lines.join('\n');
}

/**
 * Extract port + pin number from standard MCU pin names (e.g. PA9 -> port 'A', pin 9; GPIO8 -> port 'GPIO', pin 8).
 */
function parseMcuPortPin(pinName: string): { port?: string; pinIndex?: number } {
  const stmMatch = /^P([A-K])(\d{1,2})$/.exec(pinName);
  if (stmMatch && stmMatch[1] && stmMatch[2]) {
    return { port: `GPIO${stmMatch[1]}`, pinIndex: Number(stmMatch[2]) };
  }
  const espMatch = /^GPIO(\d{1,2})$/.exec(pinName);
  if (espMatch && espMatch[1]) {
    return { port: 'GPIO', pinIndex: Number(espMatch[1]) };
  }
  return {};
}

/**
 * Export configured pins into a production-ready `board_pins.h` C header file.
 */
export function generateBoardPinsHeader(
  chip: ChipDefinition,
  assignments: Record<number, PinAssignment>,
  drcIssues: DrcIssue[]
): string {
  const pkg = chip.packageSpec;
  const lines: string[] = [
    '/**',
    ' * @file board_pins.h',
    ` * @brief Hardware pinout definitions for ${chip.name} (${pkg?.type ?? 'Custom'})`,
    ' * @note Generated by RegPin — verify against target schematic before fabrication.',
    ' */',
    '',
    '#ifndef BOARD_PINS_H',
    '#define BOARD_PINS_H',
    '',
    '#include <stdint.h>',
    '',
    `#define BOARD_MCU_NAME        "${chip.name}"`,
    `#define BOARD_MCU_PACKAGE     "${pkg?.type ?? 'UNKNOWN'}"`,
    '',
  ];

  const errorCount = drcIssues.filter((i) => i.severity === 'error').length;
  const warnCount = drcIssues.filter((i) => i.severity === 'warning').length;
  if (errorCount > 0 || warnCount > 0) {
    lines.push(
      `/* DRC Summary: ${errorCount} error(s), ${warnCount} warning(s) */`
    );
    for (const issue of drcIssues) {
      if (issue.severity === 'info') continue;
      lines.push(`/* [${issue.severity.toUpperCase()}] ${issue.title} */`);
    }
    lines.push('');
  }

  if (!pkg) {
    lines.push('/* No physical package metadata available for this chip. */');
    lines.push('');
    lines.push('#endif /* BOARD_PINS_H */');
    return lines.join('\n');
  }

  const usedMacros = new Map<string, number>();
  let exportedCount = 0;

  for (const pin of pkg.pins) {
    const assign = assignments[pin.number];
    if (!assign) continue;

    const net = assign.netLabel.trim();
    const isCustomFunc =
      Boolean(assign.selectedFunction) &&
      assign.selectedFunction !== pin.defaultFunction;

    if (!net && !isCustomFunc) continue;

    exportedCount++;
    const baseMacro = sanitizeMacroIdent(
      net || `${pin.name}_${assign.selectedFunction}`
    );
    const seen = usedMacros.get(baseMacro) ?? 0;
    usedMacros.set(baseMacro, seen + 1);
    const macro = seen > 0 ? `${baseMacro}_PIN${pin.designator}` : baseMacro;

    const { port, pinIndex } = parseMcuPortPin(pin.name);
    const noteSuffix = assign.note?.trim() ? ` — ${assign.note.trim()}` : '';

    lines.push(
      `/* Pin ${pin.designator}: ${pin.name} -> ${assign.selectedFunction}${noteSuffix} */`
    );
    lines.push(`#define PIN_${macro}_PKG_NUM    (${pin.number}U)`);
    lines.push(`#define PIN_${macro}_NAME       "${pin.name}"`);
    lines.push(`#define PIN_${macro}_FUNC       "${assign.selectedFunction}"`);
    if (port !== undefined && pinIndex !== undefined) {
      lines.push(`#define PIN_${macro}_PORT       ${port}`);
      lines.push(`#define PIN_${macro}_BIT        (${pinIndex}U)`);
      lines.push(`#define PIN_${macro}_MASK       (1UL << ${pinIndex}U)`);
    }
    lines.push('');
  }

  if (exportedCount === 0) {
    lines.push('/* No custom pin assignments configured yet. */');
    lines.push('');
  }

  lines.push('#endif /* BOARD_PINS_H */');
  return lines.join('\n');
}

/**
 * Export pinout table as GitHub-flavored Markdown.
 */
export function generatePinMapMarkdown(
  chip: ChipDefinition,
  assignments: Record<number, PinAssignment>,
  onlyAssigned = false
): string {
  const pkg = chip.packageSpec;
  if (!pkg) return `# ${chip.name} Pin Map\n\n_No package data available._\n`;

  const lines: string[] = [
    `# ${chip.name} (${pkg.label}) — Pin Map`,
    '',
    '| Pin | Name | Function | Domain | Net Label | Notes |',
    '| ---: | :--- | :--- | :--- | :--- | :--- |',
  ];

  for (const pin of pkg.pins) {
    const assign = assignments[pin.number];
    const selectedFn = assign?.selectedFunction || pin.defaultFunction;
    const fnObj = pin.functions.find((f) => f.name === selectedFn);
    const domain = fnObj?.domain ?? pin.defaultDomain;
    const netLabel = assign?.netLabel?.trim() ?? '';
    const isModified =
      Boolean(netLabel) || selectedFn !== pin.defaultFunction;

    if (onlyAssigned && !isModified) continue;

    const notesParts: string[] = [];
    if (assign?.note?.trim()) notesParts.push(assign.note.trim());
    if (pin.fiveVoltTolerant) notesParts.push('5V-tolerant');
    if (pin.electricalNote) notesParts.push(pin.electricalNote);
    const notes = notesParts.join('; ').replace(/\|/g, '\\|');

    lines.push(
      `| ${pin.designator} | \`${pin.name}\` | \`${selectedFn}\` | ${domain.toUpperCase()} | ${netLabel ? `\`${netLabel}\`` : '—'} | ${notes || '—'} |`
    );
  }

  return lines.join('\n') + '\n';
}

function csvEscape(value: string): string {
  if (/[",\r\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

/**
 * Export pinout table as RFC 4180 CSV.
 */
export function generatePinMapCsv(
  chip: ChipDefinition,
  assignments: Record<number, PinAssignment>
): string {
  const pkg = chip.packageSpec;
  if (!pkg) return 'Pin,Name,Function,Domain,NetLabel,Notes\n';

  const rows: string[] = ['Pin,Name,Function,Domain,NetLabel,FiveVoltTolerant,Notes'];
  for (const pin of pkg.pins) {
    const assign = assignments[pin.number];
    const selectedFn = assign?.selectedFunction || pin.defaultFunction;
    const fnObj = pin.functions.find((f) => f.name === selectedFn);
    const domain = fnObj?.domain ?? pin.defaultDomain;
    const netLabel = assign?.netLabel?.trim() ?? '';
    const notes = [assign?.note?.trim(), pin.electricalNote]
      .filter(Boolean)
      .join('; ');

    rows.push(
      [
        csvEscape(pin.designator),
        csvEscape(pin.name),
        csvEscape(selectedFn),
        csvEscape(domain.toUpperCase()),
        csvEscape(netLabel),
        pin.fiveVoltTolerant ? 'Yes' : 'No',
        csvEscape(notes),
      ].join(',')
    );
  }
  return rows.join('\n') + '\n';
}
