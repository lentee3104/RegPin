import { addUnsigned32, maskToWidth, parseSvdNumber, widthMask } from './bitMath';
import type {
  AccessType,
  BitWidth,
  ChipDefinition,
  EnumeratedValue,
  PeripheralDef,
  RegisterDef,
  RegisterField,
} from './types';

export interface SvdParseResult {
  chip: ChipDefinition;
  warnings: string[];
  stats: {
    peripheralCount: number;
    registerCount: number;
    fieldCount: number;
    derivedPeripheralsResolved: number;
  };
}

export interface SvdSearchMatch {
  peripheralName: string;
  registerName?: string;
  absoluteAddress: number;
  description: string;
  score: number;
}

function directChild(parent: Element, tagName: string): Element | undefined {
  for (let i = 0; i < parent.children.length; i++) {
    const child = parent.children[i];
    if (child && child.tagName === tagName) return child;
  }
  return undefined;
}

function directChildren(parent: Element, tagName: string): Element[] {
  const result: Element[] = [];
  for (let i = 0; i < parent.children.length; i++) {
    const child = parent.children[i];
    if (child && child.tagName === tagName) result.push(child);
  }
  return result;
}

function childText(parent: Element, tagName: string): string | undefined {
  const el = directChild(parent, tagName);
  const text = el?.textContent?.trim();
  return text && text.length > 0 ? text : undefined;
}

function normalizeWhitespace(text: string | undefined): string {
  if (!text) return '';
  return text.replace(/\s+/g, ' ').trim();
}

function normalizeBitWidth(raw: number | undefined, fallback: BitWidth = 32): BitWidth {
  if (raw === 8 || raw === 16 || raw === 32) return raw;
  if (raw !== undefined) {
    if (raw <= 8) return 8;
    if (raw <= 16) return 16;
    return 32;
  }
  return fallback;
}

function normalizeAccess(
  accessRaw: string | undefined,
  modifiedWriteRaw: string | undefined,
  fallback: AccessType
): AccessType {
  const mw = modifiedWriteRaw?.trim().toLowerCase();
  if (mw === 'onetoclear' || mw === 'zerotoclear') return 'W1C';
  if (mw === 'onetoset' || mw === 'zerotoset') return 'W1S';
  if (mw === 'onetotoggle' || mw === 'zerototoggle') return 'W1T';

  const raw = accessRaw?.trim().toLowerCase();
  if (!raw) return fallback;
  switch (raw) {
    case 'read-only':
    case 'ro':
      return 'RO';
    case 'write-only':
    case 'wo':
      return 'WO';
    case 'read-write':
    case 'rw':
      return 'RW';
    case 'writeonce':
    case 'w1o':
      return 'W1O';
    case 'read-writeonce':
    case 'rw1o':
      return 'RW1O';
    case 'w1c':
      return 'W1C';
    case 'w1s':
      return 'W1S';
    case 'w1t':
      return 'W1T';
    default:
      return fallback;
  }
}

/**
 * Expand CMSIS-SVD `<dimIndex>` specifications (e.g. "0-3", "A,B,C", "0,2,4").
 */
function expandDimIndices(dim: number, dimIndexRaw?: string): string[] {
  if (!dimIndexRaw) {
    return Array.from({ length: dim }, (_, i) => String(i));
  }
  const trimmed = dimIndexRaw.trim();
  if (trimmed.includes(',')) {
    const parts = trimmed.split(',').map((p) => p.trim()).filter(Boolean);
    if (parts.length > 0) return parts.slice(0, dim);
  }
  const rangeMatch = /^(\d+)\s*-\s*(\d+)$/.exec(trimmed);
  if (rangeMatch && rangeMatch[1] && rangeMatch[2]) {
    const start = Number(rangeMatch[1]);
    const end = Number(rangeMatch[2]);
    if (end >= start) {
      const list: string[] = [];
      for (let i = start; i <= end && list.length < dim; i++) {
        list.push(String(i));
      }
      return list;
    }
  }
  const charRange = /^([A-Za-z])\s*-\s*([A-Za-z])$/.exec(trimmed);
  if (charRange && charRange[1] && charRange[2]) {
    const start = charRange[1].charCodeAt(0);
    const end = charRange[2].charCodeAt(0);
    if (end >= start) {
      const list: string[] = [];
      for (let c = start; c <= end && list.length < dim; c++) {
        list.push(String.fromCharCode(c));
      }
      return list;
    }
  }
  return Array.from({ length: dim }, (_, i) => String(i));
}

function substituteDimName(template: string, indexToken: string): string {
  if (template.includes('[%s]')) {
    return template.replace('[%s]', indexToken);
  }
  if (template.includes('%s')) {
    return template.replace('%s', indexToken);
  }
  return `${template}${indexToken}`;
}

function parseEnumeratedValuesList(
  fieldEl: Element,
  enumRegistry: Map<string, EnumeratedValue[]>
): EnumeratedValue[] {
  const enumContainers = directChildren(fieldEl, 'enumeratedValues');
  if (enumContainers.length === 0) return [];

  // Prefer write or read-write enumerations if multiple containers exist
  const chosen =
    enumContainers.find((el) => {
      const usage = childText(el, 'usage')?.toLowerCase();
      return !usage || usage === 'read-write' || usage === 'write';
    }) ?? enumContainers[0];

  if (!chosen) return [];

  const derivedFrom = chosen.getAttribute('derivedFrom')?.trim();
  const enumName = childText(chosen, 'name');

  let baseEnums: EnumeratedValue[] = [];
  if (derivedFrom) {
    const lookup =
      enumRegistry.get(derivedFrom) ??
      enumRegistry.get(derivedFrom.split('.').pop() ?? '');
    if (lookup) {
      baseEnums = lookup.map((item) => ({ ...item }));
    }
  }

  const parsed: EnumeratedValue[] = [];
  const valElements = directChildren(chosen, 'enumeratedValue');
  for (const valEl of valElements) {
    const name = childText(valEl, 'name') ?? 'ENUM';
    const description = normalizeWhitespace(childText(valEl, 'description'));
    const isDefault = childText(valEl, 'isDefault')?.toLowerCase() === 'true';
    const rawVal = childText(valEl, 'value');
    if (rawVal === undefined && isDefault) {
      parsed.push({ name, value: 0, description, isDefault: true });
      continue;
    }
    const { value, rawPattern } = parseSvdNumber(rawVal, 0);
    parsed.push({
      name,
      value,
      description,
      isDefault: isDefault || undefined,
      rawPattern,
    });
  }

  const merged = parsed.length > 0 ? parsed : baseEnums;
  if (enumName && merged.length > 0) {
    enumRegistry.set(enumName, merged);
  }
  return merged;
}

/**
 * Parse a single `<field>` element, supporting:
 * 1. `<bitRange>[msb:lsb]</bitRange>`
 * 2. `<bitOffset>` + `<bitWidth>`
 * 3. `<lsb>` + `<msb>`
 * Plus optional `<dim>` / `<dimIncrement>` field arrays.
 */
function parseFieldElement(
  fieldEl: Element,
  defaultAccess: AccessType,
  enumRegistry: Map<string, EnumeratedValue[]>,
  fieldRegistry: Map<string, RegisterField>,
  warnings: string[]
): RegisterField[] {
  const rawName = childText(fieldEl, 'name') ?? 'FIELD';
  const derivedFrom = fieldEl.getAttribute('derivedFrom')?.trim();
  const baseField = derivedFrom
    ? fieldRegistry.get(derivedFrom) ??
      fieldRegistry.get(derivedFrom.split('.').pop() ?? '')
    : undefined;

  const description =
    normalizeWhitespace(childText(fieldEl, 'description')) ||
    baseField?.description ||
    '';

  const access = normalizeAccess(
    childText(fieldEl, 'access'),
    childText(fieldEl, 'modifiedWriteValues'),
    baseField?.access ?? defaultAccess
  );

  let bitOffset: number | undefined = baseField?.bitOffset;
  let bitWidth: number | undefined = baseField?.bitWidth;

  const bitRangeRaw = childText(fieldEl, 'bitRange');
  const bitOffsetRaw = childText(fieldEl, 'bitOffset');
  const bitWidthRaw = childText(fieldEl, 'bitWidth');
  const lsbRaw = childText(fieldEl, 'lsb');
  const msbRaw = childText(fieldEl, 'msb');

  if (bitRangeRaw) {
    const match = /^\s*\[\s*(\d+)\s*:\s*(\d+)\s*\]\s*$/.exec(bitRangeRaw);
    if (match && match[1] !== undefined && match[2] !== undefined) {
      const a = Number(match[1]);
      const b = Number(match[2]);
      const msb = Math.max(a, b);
      const lsb = Math.min(a, b);
      bitOffset = lsb;
      bitWidth = msb - lsb + 1;
    } else {
      warnings.push(`Invalid <bitRange> "${bitRangeRaw}" on field "${rawName}"`);
    }
  } else if (bitOffsetRaw !== undefined) {
    bitOffset = parseSvdNumber(bitOffsetRaw, 0).value;
    bitWidth =
      bitWidthRaw !== undefined ? parseSvdNumber(bitWidthRaw, 1).value : 1;
  } else if (lsbRaw !== undefined && msbRaw !== undefined) {
    const lsb = parseSvdNumber(lsbRaw, 0).value;
    const msb = parseSvdNumber(msbRaw, lsb).value;
    bitOffset = Math.min(lsb, msb);
    bitWidth = Math.abs(msb - lsb) + 1;
  }

  if (bitOffset === undefined || bitWidth === undefined || bitWidth <= 0) {
    warnings.push(`Missing bit position for field "${rawName}", skipped`);
    return [];
  }

  const parsedEnums = parseEnumeratedValuesList(fieldEl, enumRegistry);
  const enumeratedValues =
    parsedEnums.length > 0
      ? parsedEnums
      : baseField?.enumeratedValues.map((e) => ({ ...e })) ?? [];

  const dimRaw = childText(fieldEl, 'dim');
  const dim = dimRaw ? parseSvdNumber(dimRaw, 1).value : 1;
  const dimIncrement = parseSvdNumber(childText(fieldEl, 'dimIncrement'), bitWidth).value;
  const dimIndexRaw = childText(fieldEl, 'dimIndex');

  if (dim > 1) {
    const tokens = expandDimIndices(dim, dimIndexRaw);
    return tokens.map((token, idx) => {
      const field: RegisterField = {
        name: substituteDimName(rawName, token),
        description: description.replace(/%s/g, token),
        bitOffset: bitOffset + idx * dimIncrement,
        bitWidth,
        access,
        enumeratedValues: enumeratedValues.map((e) => ({ ...e })),
      };
      fieldRegistry.set(field.name, field);
      return field;
    });
  }

  const field: RegisterField = {
    name: rawName,
    description,
    bitOffset,
    bitWidth,
    access,
    enumeratedValues,
  };
  fieldRegistry.set(field.name, field);
  return [field];
}

interface RegisterDefaults {
  size: BitWidth;
  resetValue: number;
  resetMask: number;
  access: AccessType;
}

function parseRegisterElement(
  regEl: Element,
  baseAddress: number,
  clusterOffset: number,
  namePrefix: string,
  defaults: RegisterDefaults,
  registerRegistry: Map<string, RegisterDef>,
  warnings: string[]
): RegisterDef[] {
  const rawName = childText(regEl, 'name') ?? 'REG';
  const derivedFrom = regEl.getAttribute('derivedFrom')?.trim();
  const baseReg = derivedFrom
    ? registerRegistry.get(derivedFrom) ??
      registerRegistry.get(derivedFrom.split('.').pop() ?? '')
    : undefined;

  const displayName = childText(regEl, 'displayName') ?? baseReg?.displayName;
  const description =
    normalizeWhitespace(childText(regEl, 'description')) ||
    baseReg?.description ||
    '';

  const offsetRaw = childText(regEl, 'addressOffset');
  const localOffset =
    offsetRaw !== undefined
      ? parseSvdNumber(offsetRaw, 0).value
      : baseReg?.addressOffset ?? 0;

  const sizeRaw = childText(regEl, 'size');
  const size = normalizeBitWidth(
    sizeRaw !== undefined ? parseSvdNumber(sizeRaw, defaults.size).value : undefined,
    baseReg?.size ?? defaults.size
  );

  const resetValRaw = childText(regEl, 'resetValue');
  const resetValue = maskToWidth(
    resetValRaw !== undefined
      ? parseSvdNumber(resetValRaw, defaults.resetValue).value
      : baseReg?.resetValue ?? defaults.resetValue,
    size
  );

  const resetMaskRaw = childText(regEl, 'resetMask');
  const resetMask = maskToWidth(
    resetMaskRaw !== undefined
      ? parseSvdNumber(resetMaskRaw, widthMask(size)).value
      : baseReg?.resetMask ?? defaults.resetMask,
    size
  );

  const access = normalizeAccess(
    childText(regEl, 'access'),
    childText(regEl, 'modifiedWriteValues'),
    baseReg?.access ?? defaults.access
  );

  const fieldsContainer = directChild(regEl, 'fields');
  const enumRegistry = new Map<string, EnumeratedValue[]>();
  const fieldRegistry = new Map<string, RegisterField>();
  let fields: RegisterField[] = [];

  if (fieldsContainer) {
    const fieldEls = directChildren(fieldsContainer, 'field');
    for (const fEl of fieldEls) {
      fields.push(
        ...parseFieldElement(fEl, access, enumRegistry, fieldRegistry, warnings)
      );
    }
  } else if (baseReg) {
    fields = baseReg.fields.map((f) => ({
      ...f,
      enumeratedValues: f.enumeratedValues.map((e) => ({ ...e })),
    }));
  }

  fields.sort((a, b) => b.bitOffset - a.bitOffset);

  const dimRaw = childText(regEl, 'dim');
  const dim = dimRaw ? parseSvdNumber(dimRaw, 1).value : 1;
  const dimIncrement = parseSvdNumber(childText(regEl, 'dimIncrement'), size / 8).value;
  const dimIndexRaw = childText(regEl, 'dimIndex');

  if (dim > 1) {
    const tokens = expandDimIndices(dim, dimIndexRaw);
    return tokens.map((token, idx) => {
      const regName = `${namePrefix}${substituteDimName(rawName, token)}`;
      const addressOffset = addUnsigned32(
        clusterOffset,
        addUnsigned32(localOffset, (idx * dimIncrement) >>> 0)
      );
      const reg: RegisterDef = {
        name: regName,
        displayName: displayName ? substituteDimName(displayName, token) : undefined,
        description: description.replace(/%s/g, token),
        addressOffset,
        absoluteAddress: addUnsigned32(baseAddress, addressOffset),
        size,
        resetValue,
        resetMask,
        access,
        fields: fields.map((f) => ({
          ...f,
          enumeratedValues: f.enumeratedValues.map((e) => ({ ...e })),
        })),
      };
      registerRegistry.set(reg.name, reg);
      return reg;
    });
  }

  const addressOffset = addUnsigned32(clusterOffset, localOffset);
  const fullName = `${namePrefix}${rawName}`;
  const reg: RegisterDef = {
    name: fullName,
    displayName,
    description,
    addressOffset,
    absoluteAddress: addUnsigned32(baseAddress, addressOffset),
    size,
    resetValue,
    resetMask,
    access,
    fields,
  };
  registerRegistry.set(rawName, reg);
  registerRegistry.set(fullName, reg);
  return [reg];
}

function parseRegistersContainer(
  container: Element,
  baseAddress: number,
  clusterOffset: number,
  namePrefix: string,
  defaults: RegisterDefaults,
  registerRegistry: Map<string, RegisterDef>,
  warnings: string[]
): RegisterDef[] {
  const result: RegisterDef[] = [];

  for (let i = 0; i < container.children.length; i++) {
    const child = container.children[i];
    if (!child) continue;
    if (child.tagName === 'register') {
      result.push(
        ...parseRegisterElement(
          child,
          baseAddress,
          clusterOffset,
          namePrefix,
          defaults,
          registerRegistry,
          warnings
        )
      );
    } else if (child.tagName === 'cluster') {
      const cName = childText(child, 'name') ?? 'CLUSTER';
      const cOffset = parseSvdNumber(childText(child, 'addressOffset'), 0).value;
      const dimRaw = childText(child, 'dim');
      const dim = dimRaw ? parseSvdNumber(dimRaw, 1).value : 1;
      const dimIncrement = parseSvdNumber(childText(child, 'dimIncrement'), 4).value;
      const dimIndexRaw = childText(child, 'dimIndex');

      if (dim > 1) {
        const tokens = expandDimIndices(dim, dimIndexRaw);
        for (let idx = 0; idx < tokens.length; idx++) {
          const token = tokens[idx] ?? String(idx);
          const expandedPrefix = `${namePrefix}${substituteDimName(cName, token)}_`;
          const expandedOffset = addUnsigned32(
            clusterOffset,
            addUnsigned32(cOffset, (idx * dimIncrement) >>> 0)
          );
          result.push(
            ...parseRegistersContainer(
              child,
              baseAddress,
              expandedOffset,
              expandedPrefix,
              defaults,
              registerRegistry,
              warnings
            )
          );
        }
      } else {
        result.push(
          ...parseRegistersContainer(
            child,
            baseAddress,
            addUnsigned32(clusterOffset, cOffset),
            `${namePrefix}${cName}_`,
            defaults,
            registerRegistry,
            warnings
          )
        );
      }
    }
  }

  return result;
}

function cloneRegistersForBase(
  registers: RegisterDef[],
  newBaseAddress: number
): RegisterDef[] {
  return registers.map((reg) => ({
    ...reg,
    absoluteAddress: addUnsigned32(newBaseAddress, reg.addressOffset),
    fields: reg.fields.map((f) => ({
      ...f,
      enumeratedValues: f.enumeratedValues.map((e) => ({ ...e })),
    })),
  }));
}

/**
 * Parse a CMSIS-SVD XML document into a RegPin `ChipDefinition`.
 * Supports `<peripheral derivedFrom="...">` inheritance chains (with cycle guard),
 * `<bitRange>[msb:lsb]</bitRange>`, `<bitOffset>`+`<bitWidth>`, `<lsb>`+`<msb>`,
 * `<dim>` expansion, `<cluster>`, `<enumeratedValues>` (`0x`, `0b`, `#`, dec),
 * and full 32-bit unsigned physical address computation.
 */
export function parseSvdXml(
  xmlContent: string,
  fileName?: string
): SvdParseResult {
  if (!xmlContent || !xmlContent.trim()) {
    throw new Error('SVD XML content is empty');
  }

  const parser = new DOMParser();
  const doc = parser.parseFromString(xmlContent, 'application/xml');

  const parserError = doc.querySelector('parsererror');
  if (parserError) {
    throw new Error(
      `Invalid XML syntax in SVD file: ${normalizeWhitespace(parserError.textContent ?? 'Parse error')}`
    );
  }

  const deviceEl = doc.documentElement;
  if (!deviceEl || deviceEl.tagName !== 'device') {
    throw new Error(
      `Invalid CMSIS-SVD root element: expected <device>, found <${deviceEl?.tagName ?? 'none'}>`
    );
  }

  const warnings: string[] = [];

  const deviceName =
    childText(deviceEl, 'name') ??
    fileName?.replace(/\.svd$/i, '') ??
    'Imported_SVD_Device';
  const vendor = childText(deviceEl, 'vendor') ?? 'CMSIS-SVD Import';
  const description =
    normalizeWhitespace(childText(deviceEl, 'description')) ||
    `Imported from CMSIS-SVD (${fileName ?? deviceName})`;
  const cpuEl = directChild(deviceEl, 'cpu');
  const cpuName = cpuEl ? childText(cpuEl, 'name') : undefined;
  const architecture = cpuName ? `${cpuName} (CMSIS-SVD)` : 'CMSIS-SVD Device';

  const deviceSize = normalizeBitWidth(
    childText(deviceEl, 'size') !== undefined
      ? parseSvdNumber(childText(deviceEl, 'size'), 32).value
      : undefined,
    32
  );
  const deviceResetValue = parseSvdNumber(childText(deviceEl, 'resetValue'), 0).value;
  const deviceResetMask = parseSvdNumber(
    childText(deviceEl, 'resetMask'),
    widthMask(deviceSize)
  ).value;
  const deviceAccess = normalizeAccess(
    childText(deviceEl, 'access'),
    undefined,
    'RW'
  );

  const peripheralsEl = directChild(deviceEl, 'peripherals');
  if (!peripheralsEl) {
    throw new Error('SVD file does not contain a <peripherals> section');
  }

  const rawPeripheralEls = directChildren(peripheralsEl, 'peripheral');
  const elByName = new Map<string, Element>();
  const orderedNames: string[] = [];

  for (const pEl of rawPeripheralEls) {
    const pName = childText(pEl, 'name');
    if (!pName) {
      warnings.push('Encountered <peripheral> without <name>, skipped');
      continue;
    }
    elByName.set(pName, pEl);
    orderedNames.push(pName);
  }

  const resolvedMap = new Map<string, PeripheralDef>();
  const resolvingStack = new Set<string>();
  let derivedPeripheralsResolved = 0;

  function resolvePeripheral(name: string): PeripheralDef | undefined {
    const existing = resolvedMap.get(name);
    if (existing) return existing;

    const pEl = elByName.get(name);
    if (!pEl) return undefined;

    if (resolvingStack.has(name)) {
      warnings.push(`Circular derivedFrom detected involving peripheral "${name}"`);
      return undefined;
    }
    resolvingStack.add(name);

    const derivedFrom = pEl.getAttribute('derivedFrom')?.trim();
    let parentPeripheral: PeripheralDef | undefined;
    if (derivedFrom) {
      parentPeripheral = resolvePeripheral(derivedFrom);
      if (parentPeripheral) {
        derivedPeripheralsResolved++;
      } else {
        warnings.push(
          `Peripheral "${name}" derives from unknown peripheral "${derivedFrom}"`
        );
      }
    }

    const baseAddressRaw = childText(pEl, 'baseAddress');
    const baseAddress =
      baseAddressRaw !== undefined
        ? parseSvdNumber(baseAddressRaw, 0).value
        : parentPeripheral?.baseAddress ?? 0;

    const pSize = normalizeBitWidth(
      childText(pEl, 'size') !== undefined
        ? parseSvdNumber(childText(pEl, 'size'), deviceSize).value
        : undefined,
      deviceSize
    );
    const pResetValue =
      childText(pEl, 'resetValue') !== undefined
        ? parseSvdNumber(childText(pEl, 'resetValue'), deviceResetValue).value
        : deviceResetValue;
    const pResetMask =
      childText(pEl, 'resetMask') !== undefined
        ? parseSvdNumber(childText(pEl, 'resetMask'), widthMask(pSize)).value
        : deviceResetMask;
    const pAccess = normalizeAccess(
      childText(pEl, 'access'),
      undefined,
      deviceAccess
    );

    const pDefaults: RegisterDefaults = {
      size: pSize,
      resetValue: pResetValue,
      resetMask: pResetMask,
      access: pAccess,
    };

    // Clone parent registers rebased to this peripheral's baseAddress
    const registersByName = new Map<string, RegisterDef>();
    const registers: RegisterDef[] = [];

    if (parentPeripheral) {
      for (const cloned of cloneRegistersForBase(
        parentPeripheral.registers,
        baseAddress
      )) {
        registersByName.set(cloned.name, cloned);
        registers.push(cloned);
      }
    }

    const regsEl = directChild(pEl, 'registers');
    if (regsEl) {
      const ownRegs = parseRegistersContainer(
        regsEl,
        baseAddress,
        0,
        '',
        pDefaults,
        registersByName,
        warnings
      );
      for (const reg of ownRegs) {
        const existingIdx = registers.findIndex((r) => r.name === reg.name);
        if (existingIdx >= 0) {
          registers[existingIdx] = reg;
        } else {
          registers.push(reg);
        }
      }
    }

    registers.sort((a, b) => a.addressOffset - b.addressOffset);

    const peripheral: PeripheralDef = {
      name,
      groupName: childText(pEl, 'groupName') ?? parentPeripheral?.groupName,
      description:
        normalizeWhitespace(childText(pEl, 'description')) ||
        parentPeripheral?.description ||
        '',
      baseAddress,
      derivedFrom,
      busType: 'MMIO',
      registers,
    };

    resolvingStack.delete(name);
    resolvedMap.set(name, peripheral);
    return peripheral;
  }

  const peripherals: PeripheralDef[] = [];
  for (const name of orderedNames) {
    const resolved = resolvePeripheral(name);
    if (resolved) peripherals.push(resolved);
  }

  let registerCount = 0;
  let fieldCount = 0;
  for (const p of peripherals) {
    registerCount += p.registers.length;
    for (const r of p.registers) {
      fieldCount += r.fields.length;
    }
  }

  const chip: ChipDefinition = {
    id: `svd-${deviceName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString(36)}`,
    name: deviceName,
    vendor,
    architecture,
    busType: 'MMIO',
    defaultBitWidth: deviceSize,
    description,
    datasheetRef: fileName ?? `${deviceName}.svd`,
    source: 'svd',
    peripherals,
  };

  return {
    chip,
    warnings,
    stats: {
      peripheralCount: peripherals.length,
      registerCount,
      fieldCount,
      derivedPeripheralsResolved,
    },
  };
}

/**
 * Lightweight fuzzy subsequence + substring scoring for fast search across large SVDs.
 */
export function fuzzyScore(query: string, target: string): number {
  const q = query.trim().toLowerCase();
  if (!q) return 1;
  const t = target.toLowerCase();

  if (t === q) return 100;
  if (t.startsWith(q)) return 85;
  const idx = t.indexOf(q);
  if (idx >= 0) return 70 - Math.min(idx, 20);

  // Ordered subsequence match (e.g., "apb2" matches "APB2ENR", "gcr" matches "GPIO_CR1")
  let qi = 0;
  let consecutive = 0;
  let maxConsecutive = 0;
  for (let ti = 0; ti < t.length && qi < q.length; ti++) {
    if (t[ti] === q[qi]) {
      qi++;
      consecutive++;
      if (consecutive > maxConsecutive) maxConsecutive = consecutive;
    } else {
      consecutive = 0;
    }
  }
  if (qi === q.length) {
    return 30 + maxConsecutive * 5;
  }
  return 0;
}

/**
 * Filter peripherals and registers using fuzzy search across peripheral names,
 * register names, hex addresses, and descriptions.
 */
export function searchPeripherals(
  peripherals: PeripheralDef[],
  query: string
): PeripheralDef[] {
  const q = query.trim();
  if (!q) return peripherals;

  const qLower = q.toLowerCase();
  const filtered: PeripheralDef[] = [];

  for (const p of peripherals) {
    const pNameScore = fuzzyScore(q, p.name);
    const pGroupScore = p.groupName ? fuzzyScore(q, p.groupName) : 0;
    const pBaseHex = '0x' + (p.baseAddress >>> 0).toString(16).toLowerCase();
    const pAddrMatch = pBaseHex.includes(qLower);

    if (pNameScore >= 70 || pGroupScore >= 70 || pAddrMatch) {
      filtered.push(p);
      continue;
    }

    const matchingRegs = p.registers.filter((reg) => {
      const fullName = `${p.name}_${reg.name}`;
      const absHex = '0x' + (reg.absoluteAddress >>> 0).toString(16).toLowerCase();
      const offHex = '0x' + (reg.addressOffset >>> 0).toString(16).toLowerCase();
      if (absHex.includes(qLower) || offHex.includes(qLower)) return true;
      if (fuzzyScore(q, reg.name) > 0) return true;
      if (fuzzyScore(q, fullName) >= 40) return true;
      if (reg.description.toLowerCase().includes(qLower)) return true;
      return reg.fields.some((f) => fuzzyScore(q, f.name) >= 70);
    });

    if (matchingRegs.length > 0 || pNameScore > 0) {
      filtered.push({
        ...p,
        registers: matchingRegs.length > 0 ? matchingRegs : p.registers,
      });
    }
  }

  return filtered;
}
