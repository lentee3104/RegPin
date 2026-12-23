import type {
  ChipDefinition,
  PeripheralDef,
  PinDef,
  PinFunctionOption,
} from '../../core/types';
import { enumVal, field, reg } from './helpers';

const ADC_RES_ENUM = [
  enumVal(0, 'BIT_9', '9-bit (84 us)'),
  enumVal(1, 'BIT_10', '10-bit (148 us)'),
  enumVal(2, 'BIT_11', '11-bit (276 us)'),
  enumVal(3, 'BIT_12', '12-bit (532 us, reset default)'),
  enumVal(8, 'BIT_12_1S', '12-bit, 1 sample (532 us)'),
  enumVal(9, 'AVG_2S', '12-bit, 2 samples avg (1.06 ms)'),
  enumVal(10, 'AVG_4S', '12-bit, 4 samples avg (2.13 ms)'),
  enumVal(11, 'AVG_8S', '12-bit, 8 samples avg (4.26 ms)'),
  enumVal(12, 'AVG_16S', '12-bit, 16 samples avg (8.51 ms)'),
  enumVal(13, 'AVG_32S', '12-bit, 32 samples avg (17.02 ms)'),
  enumVal(14, 'AVG_64S', '12-bit, 64 samples avg (34.05 ms)'),
  enumVal(15, 'AVG_128S', '12-bit, 128 samples avg (68.10 ms)'),
];

const ina219Peripheral: PeripheralDef = {
  name: 'INA219',
  groupName: 'POWER_MONITOR',
  baseAddress: 0x00,
  busType: 'I2C',
  i2cAddress: 0x40,
  i2cAddressRange: '0x40 - 0x4F (A1, A0 configurable)',
  description: 'High-Side Current, Bus Voltage & Power Monitor (16-bit Big-Endian I2C Registers)',
  registers: [
    reg(
      0x00,
      'CONFIG',
      0x00,
      16,
      0x399f,
      'Configuration Register — Reset, Bus Range, PGA Gain, ADC Averaging, Mode (reset = 0x399F)',
      [
        field('RST', 15, 1, 'System Reset bit (self-clearing; resets all registers to defaults)', 'RW', [
          enumVal(0, 'NORMAL', 'Normal operation'),
          enumVal(1, 'RESET', 'Trigger system reset'),
        ]),
        field('BRNG', 13, 1, 'Bus Voltage Range', 'RW', [
          enumVal(0, 'FSR_16V', '16 V Full-Scale Range'),
          enumVal(1, 'FSR_32V', '32 V Full-Scale Range (reset default)'),
        ]),
        field('PG', 11, 2, 'PGA Shunt Voltage Gain & Range', 'RW', [
          enumVal(0, 'GAIN_1_40MV', 'Gain 1, ±40 mV range'),
          enumVal(1, 'GAIN_2_80MV', 'Gain /2, ±80 mV range'),
          enumVal(2, 'GAIN_4_160MV', 'Gain /4, ±160 mV range'),
          enumVal(3, 'GAIN_8_320MV', 'Gain /8, ±320 mV range (reset default)'),
        ]),
        field('BADC', 7, 4, 'Bus ADC Resolution / Sample Averaging', 'RW', ADC_RES_ENUM),
        field('SADC', 3, 4, 'Shunt ADC Resolution / Sample Averaging', 'RW', ADC_RES_ENUM),
        field('MODE', 0, 3, 'Operating Mode', 'RW', [
          enumVal(0, 'POWER_DOWN', 'Power-Down'),
          enumVal(1, 'SHUNT_TRIG', 'Shunt voltage, triggered'),
          enumVal(2, 'BUS_TRIG', 'Bus voltage, triggered'),
          enumVal(3, 'SHUNT_BUS_TRIG', 'Shunt and Bus, triggered'),
          enumVal(4, 'ADC_OFF', 'ADC Off (disabled)'),
          enumVal(5, 'SHUNT_CONT', 'Shunt voltage, continuous'),
          enumVal(6, 'BUS_CONT', 'Bus voltage, continuous'),
          enumVal(7, 'SHUNT_BUS_CONT', 'Shunt and Bus, continuous (reset default)'),
        ]),
      ],
      'RW',
      true
    ),
    reg(
      0x00,
      'SHUNT_V',
      0x01,
      16,
      0x0000,
      'Shunt Voltage Register (Two\'s complement, 10 uV/LSB)',
      [
        field('SIGN', 15, 1, 'Two\'s complement sign bit (1 = negative shunt voltage)', 'RO'),
        field('SDATA', 0, 15, 'Shunt voltage magnitude/payload (10 uV per LSB)', 'RO'),
      ],
      'RO',
      true
    ),
    reg(
      0x00,
      'BUS_V',
      0x02,
      16,
      0x0000,
      'Bus Voltage Register (4 mV/LSB in bits [15:3], plus CNVR & OVF flags)',
      [
        field('BD', 3, 13, 'Bus Voltage Data (multiply by 4 mV for V_BUS)', 'RO'),
        field('CNVR', 1, 1, 'Conversion Ready flag (1 = new data ready)', 'RO'),
        field('OVF', 0, 1, 'Math Overflow Flag (Current or Power exceeded range)', 'RO'),
      ],
      'RO',
      true
    ),
    reg(
      0x00,
      'POWER',
      0x03,
      16,
      0x0000,
      'Power Register (Power_LSB = 20 * Current_LSB; requires CALIB > 0)',
      [field('PDATA', 0, 16, 'Calculated load power', 'RO')],
      'RO',
      true
    ),
    reg(
      0x00,
      'CURRENT',
      0x04,
      16,
      0x0000,
      'Current Register (Two\'s complement; computed from SHUNT_V * CALIB / 4096)',
      [field('CDATA', 0, 16, 'Calculated shunt current (requires CALIB > 0)', 'RO')],
      'RO',
      true
    ),
    reg(
      0x00,
      'CALIB',
      0x05,
      16,
      0x0000,
      'Calibration Register (Cal = trunc(0.04096 / (Current_LSB * R_SHUNT)); Bit 0 always 0)',
      [
        field('FS', 1, 15, 'Full-scale calibration value [15:1]', 'RW'),
        field('RESV0', 0, 1, 'Always 0 (hardwired read-only in INA219)', 'RO'),
      ],
      'RW',
      true
    ),
  ],
};

function fn(
  name: string,
  domain: PinFunctionOption['domain'],
  peripheral?: string,
  signal?: string
): PinFunctionOption {
  return { name, domain, peripheral, signal };
}

const ina219Pins: PinDef[] = [
  // Left side (1..4, top -> bottom)
  {
    number: 1, designator: '1', name: 'IN+', side: 'left', indexOnSide: 0,
    defaultDomain: 'analog', fixed: true, defaultFunction: 'IN+',
    functions: [fn('IN+', 'analog', 'SHUNT', 'SHUNT_IN_P')],
    electricalNote: 'Positive differential shunt input (0-26V common-mode bus voltage)',
  },
  {
    number: 2, designator: '2', name: 'IN-', side: 'left', indexOnSide: 1,
    defaultDomain: 'analog', fixed: true, defaultFunction: 'IN-',
    functions: [fn('IN-', 'analog', 'SHUNT', 'SHUNT_IN_N')],
    electricalNote: 'Negative differential shunt input (load side of sense resistor)',
  },
  {
    number: 3, designator: '3', name: 'GND', side: 'left', indexOnSide: 2,
    defaultDomain: 'gnd', fixed: true, defaultFunction: 'GND',
    functions: [fn('GND', 'gnd')],
    electricalNote: 'System ground reference',
  },
  {
    number: 4, designator: '4', name: 'VS', side: 'left', indexOnSide: 3,
    defaultDomain: 'power', fixed: true, defaultFunction: 'VS',
    functions: [fn('VS', 'power')],
    electricalNote: 'Power supply 3.0-5.5V (place 100 nF ceramic bypass cap close to pin)',
  },
  // Right side (5..8, bottom -> top)
  {
    number: 5, designator: '5', name: 'SCL', side: 'right', indexOnSide: 0,
    defaultDomain: 'i2c', fiveVoltTolerant: true, defaultFunction: 'I2C_SCL',
    functions: [fn('I2C_SCL', 'i2c', 'I2C', 'I2C_SCL')],
    electricalNote: 'I2C Clock input (open-drain; requires external 4.7 kOhm pull-up)',
  },
  {
    number: 6, designator: '6', name: 'SDA', side: 'right', indexOnSide: 1,
    defaultDomain: 'i2c', fiveVoltTolerant: true, defaultFunction: 'I2C_SDA',
    functions: [fn('I2C_SDA', 'i2c', 'I2C', 'I2C_SDA')],
    electricalNote: 'I2C Bidirectional Data (open-drain; requires external 4.7 kOhm pull-up)',
  },
  {
    number: 7, designator: '7', name: 'A0', side: 'right', indexOnSide: 2,
    defaultDomain: 'boot', defaultFunction: 'ADDR_GND',
    functions: [
      fn('ADDR_GND', 'boot', 'ADDR'),
      fn('ADDR_VS', 'boot', 'ADDR'),
      fn('ADDR_SDA', 'boot', 'ADDR'),
      fn('ADDR_SCL', 'boot', 'ADDR'),
    ],
    electricalNote: 'I2C Address Strapping Pin 0 (GND/VS/SDA/SCL selects 16 addresses 0x40-0x4F)',
  },
  {
    number: 8, designator: '8', name: 'A1', side: 'right', indexOnSide: 3,
    defaultDomain: 'boot', defaultFunction: 'ADDR_GND',
    functions: [
      fn('ADDR_GND', 'boot', 'ADDR'),
      fn('ADDR_VS', 'boot', 'ADDR'),
      fn('ADDR_SDA', 'boot', 'ADDR'),
      fn('ADDR_SCL', 'boot', 'ADDR'),
    ],
    electricalNote: 'I2C Address Strapping Pin 1 (A1=GND, A0=GND -> 7-bit address 0x40)',
  },
];

export const INA219: ChipDefinition = {
  id: 'ina219',
  name: 'INA219',
  vendor: 'Texas Instruments',
  architecture: 'Zero-Drift Bidirectional Current/Power Monitor (I2C)',
  busType: 'I2C',
  i2cAddress: 0x40,
  i2cAddressRange: '0x40 - 0x4F',
  defaultBitWidth: 16,
  description:
    '26V bidirectional high-side current shunt & power monitor with 12-bit ADC and I2C interface (SOIC-8).',
  datasheetRef: 'TI SBOS448G (INA219)',
  source: 'builtin',
  peripherals: [ina219Peripheral],
  packageSpec: {
    type: 'SOIC8',
    label: 'SOIC-8 (3.9×4.9 mm)',
    pinCount: 8,
    pins: ina219Pins,
  },
  exampleAssignments: {
    1: { pinNumber: 1, selectedFunction: 'IN+', netLabel: 'VIN_12V_SRC', note: 'Before 0.1 Ohm shunt' },
    2: { pinNumber: 2, selectedFunction: 'IN-', netLabel: 'VLOAD_12V', note: 'After 0.1 Ohm shunt' },
    5: { pinNumber: 5, selectedFunction: 'I2C_SCL', netLabel: 'SENS_I2C_SCL' },
    6: { pinNumber: 6, selectedFunction: 'I2C_SDA', netLabel: 'SENS_I2C_SDA' },
    7: { pinNumber: 7, selectedFunction: 'ADDR_GND', netLabel: 'INA_A0_GND', note: '7-bit Addr 0x40' },
    8: { pinNumber: 8, selectedFunction: 'ADDR_GND', netLabel: 'INA_A1_GND' },
  },
};
