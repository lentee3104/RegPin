export type BitWidth = 8 | 16 | 32;

export type AccessType =
  | 'RW'
  | 'RO'
  | 'WO'
  | 'W1C'
  | 'W1S'
  | 'W1T'
  | 'RW1O'
  | 'W1O';

export interface EnumeratedValue {
  name: string;
  value: number;
  description: string;
  isDefault?: boolean;
  /** Original pattern when SVD uses #01x don't-care notation */
  rawPattern?: string;
}

export interface RegisterField {
  name: string;
  description: string;
  /** Least significant bit index (0..31) */
  bitOffset: number;
  /** Number of bits occupied (1..32) */
  bitWidth: number;
  access: AccessType;
  enumeratedValues: EnumeratedValue[];
}

export interface RegisterDef {
  name: string;
  displayName?: string;
  description: string;
  addressOffset: number;
  /** Absolute MMIO physical address or I2C register address */
  absoluteAddress: number;
  size: BitWidth;
  resetValue: number;
  resetMask: number;
  access: AccessType;
  fields: RegisterField[];
}

export interface PeripheralDef {
  name: string;
  groupName?: string;
  description: string;
  baseAddress: number;
  derivedFrom?: string;
  busType?: 'MMIO' | 'I2C';
  i2cAddress?: number;
  i2cAddressRange?: string;
  registers: RegisterDef[];
}

export type PackageType = 'LQFP48' | 'QFN32' | 'QFN24' | 'SOIC8';

export type PinSide = 'left' | 'bottom' | 'right' | 'top' | 'epad';

export type PinDomain =
  | 'power'
  | 'gnd'
  | 'analog'
  | 'uart'
  | 'spi'
  | 'i2c'
  | 'timer'
  | 'debug'
  | 'boot'
  | 'clock'
  | 'reset'
  | 'gpio'
  | 'rf'
  | 'can'
  | 'usb'
  | 'nc';

export interface PinFunctionOption {
  name: string;
  peripheral?: string;
  /** Canonical exclusive bus signal (e.g. I2C1_SDA, USART1_TX) checked by DRC */
  signal?: string;
  domain: PinDomain;
  isRemap?: boolean;
  note?: string;
}

export interface PinWarningTag {
  kind: 'strapping' | 'debug' | 'osc' | 'flash' | 'rtc_limit' | 'reserved';
  title: string;
  detail: string;
}

export interface PinDef {
  number: number;
  designator: string;
  name: string;
  side: PinSide;
  indexOnSide: number;
  defaultDomain: PinDomain;
  fixed?: boolean;
  fiveVoltTolerant?: boolean;
  functions: PinFunctionOption[];
  defaultFunction: string;
  warnings?: PinWarningTag[];
  electricalNote?: string;
}

export interface PackageSpec {
  type: PackageType;
  label: string;
  pinCount: number;
  hasEpad?: boolean;
  epadLabel?: string;
  pins: PinDef[];
}

export interface PinAssignment {
  pinNumber: number;
  selectedFunction: string;
  netLabel: string;
  note?: string;
}

export type DrcSeverity = 'error' | 'warning' | 'info';

export type DrcCode =
  | 'DUPLICATE_SIGNAL'
  | 'DEBUG_PIN_USED'
  | 'STRAPPING_PIN_USED'
  | 'OSC_PIN_USED'
  | 'FLASH_PIN_USED'
  | 'RTC_DOMAIN_LIMIT'
  | 'DUPLICATE_NET_LABEL'
  | 'INVALID_NET_IDENTIFIER'
  | 'RESERVED_PIN_ASSIGNED';

export interface DrcIssue {
  id: string;
  code: DrcCode;
  severity: DrcSeverity;
  pinNumbers: number[];
  signal?: string;
  netLabel?: string;
  title: string;
  detail: string;
}

export interface ChipDefinition {
  id: string;
  name: string;
  vendor: string;
  architecture: string;
  busType: 'MMIO' | 'I2C';
  i2cAddress?: number;
  i2cAddressRange?: string;
  defaultBitWidth: BitWidth;
  description: string;
  datasheetRef: string;
  source: 'builtin' | 'svd';
  peripherals: PeripheralDef[];
  packageSpec?: PackageSpec;
  exampleAssignments?: Record<number, PinAssignment>;
}

export interface FieldDiffEntry {
  field: RegisterField;
  beforeValue: number;
  afterValue: number;
  beforeEnum?: EnumeratedValue;
  afterEnum?: EnumeratedValue;
  changed: boolean;
}

export interface RegisterDiffResult {
  beforeValue: number;
  afterValue: number;
  xorMask: number;
  changedBits: number[];
  fields: FieldDiffEntry[];
}
