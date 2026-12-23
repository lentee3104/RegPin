import type {
  ChipDefinition,
  PeripheralDef,
  PinDef,
  PinFunctionOption,
} from '../../core/types';
import { enumVal, field, reg } from './helpers';

const EN_DIS = [
  enumVal(0, 'DISABLED', 'Disabled'),
  enumVal(1, 'ENABLED', 'Enabled'),
];

const mpu6050Peripheral: PeripheralDef = {
  name: 'MPU6050',
  groupName: 'IMU',
  baseAddress: 0x00,
  busType: 'I2C',
  i2cAddress: 0x68,
  i2cAddressRange: '0x68 (AD0=0) / 0x69 (AD0=1)',
  description: '6-Axis MEMS Gyroscope + Accelerometer + Temperature Sensor (8-bit I2C Registers)',
  registers: [
    reg(
      0x00,
      'PWR_MGMT_1',
      0x6b,
      8,
      0x40,
      'Power Management 1 — Reset, Sleep (reset=1! Clear to wake), Clock Source',
      [
        field('DEVICE_RESET', 7, 1, 'Reset all internal registers to defaults (self-clearing)', 'RW'),
        field('SLEEP', 6, 1, 'Sleep mode (reset = 1! Must write 0 to wake IMU)', 'RW', [
          enumVal(0, 'AWAKE', 'Active measurement mode'),
          enumVal(1, 'SLEEP', 'Low-power sleep mode (reset default)'),
        ]),
        field('CYCLE', 5, 1, 'Cycle between sleep and single-sample wakeup', 'RW', EN_DIS),
        field('TEMP_DIS', 3, 1, 'Disable internal temperature sensor', 'RW', EN_DIS),
        field('CLKSEL', 0, 3, 'Clock source selection (PLL with Gyro recommended)', 'RW', [
          enumVal(0, 'INT_8MHZ', 'Internal 8 MHz oscillator'),
          enumVal(1, 'PLL_XGYRO', 'PLL with X-axis gyroscope reference (recommended)'),
          enumVal(2, 'PLL_YGYRO', 'PLL with Y-axis gyroscope reference'),
          enumVal(3, 'PLL_ZGYRO', 'PLL with Z-axis gyroscope reference'),
          enumVal(4, 'PLL_EXT_32K', 'PLL with external 32.768 kHz reference'),
          enumVal(5, 'PLL_EXT_19M', 'PLL with external 19.2 MHz reference'),
          enumVal(7, 'STOP_CLK', 'Stops clock and keeps timing generator in reset'),
        ]),
      ],
      'RW',
      true
    ),
    reg(
      0x00,
      'PWR_MGMT_2',
      0x6c,
      8,
      0x00,
      'Power Management 2 — Wakeup frequency & per-axis standby',
      [
        field('LP_WAKE_CTRL', 6, 2, 'Low-power accelerometer-only wake-up frequency', 'RW', [
          enumVal(0, 'HZ_1_25', '1.25 Hz'),
          enumVal(1, 'HZ_5', '5 Hz'),
          enumVal(2, 'HZ_20', '20 Hz'),
          enumVal(3, 'HZ_40', '40 Hz'),
        ]),
        field('STBY_XA', 5, 1, 'X-axis accelerometer standby', 'RW'),
        field('STBY_YA', 4, 1, 'Y-axis accelerometer standby', 'RW'),
        field('STBY_ZA', 3, 1, 'Z-axis accelerometer standby', 'RW'),
        field('STBY_XG', 2, 1, 'X-axis gyroscope standby', 'RW'),
        field('STBY_YG', 1, 1, 'Y-axis gyroscope standby', 'RW'),
        field('STBY_ZG', 0, 1, 'Z-axis gyroscope standby', 'RW'),
      ],
      'RW',
      true
    ),
    reg(
      0x00,
      'SMPLRT_DIV',
      0x19,
      8,
      0x00,
      'Sample Rate Divider (Sample_Rate = Gyro_Output_Rate / (1 + SMPLRT_DIV))',
      [field('SMPLRT_DIV', 0, 8, '8-bit sample rate divider (e.g. 7 -> 1 kHz / 8 = 125 Hz)', 'RW')],
      'RW',
      true
    ),
    reg(
      0x00,
      'CONFIG',
      0x1a,
      8,
      0x00,
      'Configuration — External FSYNC & Digital Low-Pass Filter (DLPF)',
      [
        field('EXT_SYNC_SET', 3, 3, 'External Frame Sync (FSYNC) pin sampling', 'RW', [
          enumVal(0, 'INPUT_DISABLED', 'FSYNC disabled'),
          enumVal(1, 'TEMP_OUT_L0', 'TEMP_OUT_L[0]'),
          enumVal(2, 'GYRO_XOUT_L0', 'GYRO_XOUT_L[0]'),
          enumVal(3, 'GYRO_YOUT_L0', 'GYRO_YOUT_L[0]'),
          enumVal(4, 'GYRO_ZOUT_L0', 'GYRO_ZOUT_L[0]'),
        ]),
        field('DLPF_CFG', 0, 3, 'Digital Low-Pass Filter bandwidth (Gyro rate = 1 kHz when 1..6)', 'RW', [
          enumVal(0, 'BW_260HZ', 'Accel 260 Hz / Gyro 256 Hz (8 kHz Fs)'),
          enumVal(1, 'BW_184HZ', 'Accel 184 Hz / Gyro 188 Hz (1 kHz Fs)'),
          enumVal(2, 'BW_94HZ', 'Accel 94 Hz / Gyro 98 Hz (1 kHz Fs)'),
          enumVal(3, 'BW_44HZ', 'Accel 44 Hz / Gyro 42 Hz (1 kHz Fs)'),
          enumVal(4, 'BW_21HZ', 'Accel 21 Hz / Gyro 20 Hz (1 kHz Fs)'),
          enumVal(5, 'BW_10HZ', 'Accel 10 Hz / Gyro 10 Hz (1 kHz Fs)'),
          enumVal(6, 'BW_5HZ', 'Accel 5 Hz / Gyro 5 Hz (1 kHz Fs)'),
        ]),
      ],
      'RW',
      true
    ),
    reg(
      0x00,
      'GYRO_CONFIG',
      0x1b,
      8,
      0x00,
      'Gyroscope Configuration — Self-test & Full-Scale Range',
      [
        field('XG_ST', 7, 1, 'X-axis gyroscope self-test', 'RW'),
        field('YG_ST', 6, 1, 'Y-axis gyroscope self-test', 'RW'),
        field('ZG_ST', 5, 1, 'Z-axis gyroscope self-test', 'RW'),
        field('FS_SEL', 3, 2, 'Gyroscope Full-Scale Range', 'RW', [
          enumVal(0, 'DPS_250', '±250 °/s (131 LSB/°/s)'),
          enumVal(1, 'DPS_500', '±500 °/s (65.5 LSB/°/s)'),
          enumVal(2, 'DPS_1000', '±1000 °/s (32.8 LSB/°/s)'),
          enumVal(3, 'DPS_2000', '±2000 °/s (16.4 LSB/°/s)'),
        ]),
      ],
      'RW',
      true
    ),
    reg(
      0x00,
      'ACCEL_CONFIG',
      0x1c,
      8,
      0x00,
      'Accelerometer Configuration — Self-test & Full-Scale Range',
      [
        field('XA_ST', 7, 1, 'X-axis accelerometer self-test', 'RW'),
        field('YA_ST', 6, 1, 'Y-axis accelerometer self-test', 'RW'),
        field('ZA_ST', 5, 1, 'Z-axis accelerometer self-test', 'RW'),
        field('AFS_SEL', 3, 2, 'Accelerometer Full-Scale Range', 'RW', [
          enumVal(0, 'G_2', '±2 g (16384 LSB/g)'),
          enumVal(1, 'G_4', '±4 g (8192 LSB/g)'),
          enumVal(2, 'G_8', '±8 g (4096 LSB/g)'),
          enumVal(3, 'G_16', '±16 g (2048 LSB/g)'),
        ]),
      ],
      'RW',
      true
    ),
    reg(
      0x00,
      'INT_PIN_CFG',
      0x37,
      8,
      0x00,
      'INT Pin / Bypass Enable Configuration',
      [
        field('INT_LEVEL', 7, 1, 'INT pin polarity', 'RW', [
          enumVal(0, 'ACTIVE_HIGH', 'Active High'),
          enumVal(1, 'ACTIVE_LOW', 'Active Low'),
        ]),
        field('INT_OPEN', 6, 1, 'INT pin drive type', 'RW', [
          enumVal(0, 'PUSH_PULL', 'Push-Pull'),
          enumVal(1, 'OPEN_DRAIN', 'Open-Drain'),
        ]),
        field('LATCH_INT_EN', 5, 1, 'Latch INT high until cleared', 'RW', EN_DIS),
        field('INT_RD_CLEAR', 4, 1, 'Clear INT on any read (0=INT_STATUS only)', 'RW'),
        field('FSYNC_INT_LEVEL', 3, 1, 'FSYNC interrupt active low', 'RW'),
        field('FSYNC_INT_EN', 2, 1, 'Enable FSYNC pin interrupt', 'RW', EN_DIS),
        field('I2C_BYPASS_EN', 1, 1, 'Enable Auxiliary I2C bypass to host bus (e.g. magnetometer)', 'RW', EN_DIS),
      ],
      'RW',
      true
    ),
    reg(
      0x00,
      'INT_ENABLE',
      0x38,
      8,
      0x00,
      'Interrupt Enable Register',
      [
        field('FIFO_OFLOW_EN', 4, 1, 'FIFO buffer overflow interrupt enable', 'RW', EN_DIS),
        field('I2C_MST_INT_EN', 3, 1, 'Auxiliary I2C master interrupt enable', 'RW', EN_DIS),
        field('DATA_RDY_EN', 0, 1, 'Data Ready interrupt enable', 'RW', EN_DIS),
      ],
      'RW',
      true
    ),
    reg(
      0x00,
      'USER_CTRL',
      0x6a,
      8,
      0x00,
      'User Control — FIFO & Auxiliary I2C Master Enables/Resets',
      [
        field('FIFO_EN', 6, 1, 'Enable FIFO buffer', 'RW', EN_DIS),
        field('I2C_MST_EN', 5, 1, 'Enable Auxiliary I2C Master mode', 'RW', EN_DIS),
        field('I2C_IF_DIS', 4, 1, 'Always 0 on MPU-6050 (SPI disable on MPU-6000)', 'RW'),
        field('FIFO_RESET', 2, 1, 'Reset FIFO buffer (self-clearing)', 'RW'),
        field('I2C_MST_RESET', 1, 1, 'Reset I2C Master (self-clearing)', 'RW'),
        field('SIG_COND_RESET', 0, 1, 'Reset all sensor signal paths', 'RW'),
      ],
      'RW',
      true
    ),
    reg(
      0x00,
      'WHO_AM_I',
      0x75,
      8,
      0x68,
      'Device Identity Register (read-only; always returns 0x68 regardless of AD0)',
      [field('WHO_AM_I', 1, 6, 'Upper 6 bits of I2C address (0x34 -> register reads 0x68)', 'RO')],
      'RO',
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

function ncPin(
  number: number,
  side: PinDef['side'],
  indexOnSide: number
): PinDef {
  return {
    number,
    designator: String(number),
    name: 'NC',
    side,
    indexOnSide,
    defaultDomain: 'nc',
    fixed: true,
    defaultFunction: 'NC',
    functions: [fn('NC', 'nc')],
    electricalNote: 'Not internally connected',
  };
}

function resvPin(
  number: number,
  side: PinDef['side'],
  indexOnSide: number
): PinDef {
  return {
    number,
    designator: String(number),
    name: 'RESV',
    side,
    indexOnSide,
    defaultDomain: 'nc',
    fixed: true,
    defaultFunction: 'RESV',
    functions: [fn('RESV', 'nc')],
    warnings: [{
      kind: 'reserved',
      title: 'Reserved Pin (Do Not Connect)',
      detail: 'InvenSense datasheet specifies RESV pins (19, 21, 22) must be left unconnected.',
    }],
    electricalNote: 'Reserved — leave unconnected',
  };
}

const mpu6050Pins: PinDef[] = [
  // Left side (1..6, top -> bottom)
  {
    number: 1, designator: '1', name: 'CLKIN', side: 'left', indexOnSide: 0,
    defaultDomain: 'clock', defaultFunction: 'CLKIN',
    functions: [fn('CLKIN', 'clock', 'CLK'), fn('GND_TIE', 'gnd')],
    electricalNote: 'Optional external reference clock input (connect to GND if unused)',
  },
  ncPin(2, 'left', 1),
  ncPin(3, 'left', 2),
  ncPin(4, 'left', 3),
  ncPin(5, 'left', 4),
  {
    number: 6, designator: '6', name: 'AUX_DA', side: 'left', indexOnSide: 5,
    defaultDomain: 'i2c', defaultFunction: 'AUX_DA',
    functions: [fn('AUX_DA', 'i2c', 'AUX_I2C', 'AUX_SDA')],
    electricalNote: 'Auxiliary I2C master serial data (for external magnetometer)',
  },

  // Bottom side (7..12, left -> right)
  {
    number: 7, designator: '7', name: 'AUX_CL', side: 'bottom', indexOnSide: 0,
    defaultDomain: 'i2c', defaultFunction: 'AUX_CL',
    functions: [fn('AUX_CL', 'i2c', 'AUX_I2C', 'AUX_SCL')],
    electricalNote: 'Auxiliary I2C master serial clock',
  },
  {
    number: 8, designator: '8', name: 'VLOGIC', side: 'bottom', indexOnSide: 1,
    defaultDomain: 'power', fixed: true, defaultFunction: 'VLOGIC',
    functions: [fn('VLOGIC', 'power')],
    electricalNote: 'Digital I/O reference supply (1.8V ±5% or tie to VDD; 10 nF bypass cap)',
  },
  {
    number: 9, designator: '9', name: 'AD0', side: 'bottom', indexOnSide: 2,
    defaultDomain: 'boot', defaultFunction: 'AD0_LOW_0x68',
    functions: [
      fn('AD0_LOW_0x68', 'boot', 'ADDR'),
      fn('AD0_HIGH_0x69', 'boot', 'ADDR'),
    ],
    electricalNote: 'I2C Slave Address LSB: GND -> 0x68, VLOGIC -> 0x69',
  },
  {
    number: 10, designator: '10', name: 'REGOUT', side: 'bottom', indexOnSide: 3,
    defaultDomain: 'analog', fixed: true, defaultFunction: 'REGOUT',
    functions: [fn('REGOUT', 'analog')],
    electricalNote: 'Internal LDO filter capacitor pin (connect 0.1 uF X7R to GND)',
  },
  {
    number: 11, designator: '11', name: 'FSYNC', side: 'bottom', indexOnSide: 4,
    defaultDomain: 'gpio', defaultFunction: 'FSYNC',
    functions: [fn('FSYNC', 'gpio', 'SYNC'), fn('GND_TIE', 'gnd')],
    electricalNote: 'Frame synchronization digital input (tie to GND if unused)',
  },
  {
    number: 12, designator: '12', name: 'INT', side: 'bottom', indexOnSide: 5,
    defaultDomain: 'gpio', defaultFunction: 'INT',
    functions: [fn('INT', 'gpio', 'IRQ', 'IMU_INT')],
    electricalNote: 'Interrupt digital output (configurable push-pull or open-drain)',
  },

  // Right side (13..18, bottom -> top)
  {
    number: 13, designator: '13', name: 'VDD', side: 'right', indexOnSide: 0,
    defaultDomain: 'power', fixed: true, defaultFunction: 'VDD',
    functions: [fn('VDD', 'power')],
    electricalNote: 'Power supply 2.375-3.46V (0.1 uF ceramic decoupling cap)',
  },
  ncPin(14, 'right', 1),
  ncPin(15, 'right', 2),
  ncPin(16, 'right', 3),
  ncPin(17, 'right', 4),
  {
    number: 18, designator: '18', name: 'GND', side: 'right', indexOnSide: 5,
    defaultDomain: 'gnd', fixed: true, defaultFunction: 'GND',
    functions: [fn('GND', 'gnd')],
    electricalNote: 'Power supply ground',
  },

  // Top side (19..24, right -> left)
  resvPin(19, 'top', 0),
  {
    number: 20, designator: '20', name: 'CPOUT', side: 'top', indexOnSide: 1,
    defaultDomain: 'analog', fixed: true, defaultFunction: 'CPOUT',
    functions: [fn('CPOUT', 'analog')],
    electricalNote: 'Charge pump capacitor pin (connect 2.2 nF ceramic cap to GND)',
  },
  resvPin(21, 'top', 2),
  resvPin(22, 'top', 3),
  {
    number: 23, designator: '23', name: 'SCL', side: 'top', indexOnSide: 4,
    defaultDomain: 'i2c', defaultFunction: 'I2C_SCL',
    functions: [fn('I2C_SCL', 'i2c', 'I2C', 'I2C_SCL')],
    electricalNote: 'I2C Serial Clock (open-drain, pull up to VLOGIC)',
  },
  {
    number: 24, designator: '24', name: 'SDA', side: 'top', indexOnSide: 5,
    defaultDomain: 'i2c', defaultFunction: 'I2C_SDA',
    functions: [fn('I2C_SDA', 'i2c', 'I2C', 'I2C_SDA')],
    electricalNote: 'I2C Serial Data (open-drain, pull up to VLOGIC)',
  },

  // Center Exposed Pad
  {
    number: 25, designator: 'EPAD', name: 'EPAD', side: 'epad', indexOnSide: 0,
    defaultDomain: 'nc', fixed: true, defaultFunction: 'EPAD',
    functions: [fn('EPAD', 'nc')],
    electricalNote: 'Mechanical thermal pad — follow InvenSense PCB land pattern (do not route signal traces beneath)',
  },
];

export const MPU6050: ChipDefinition = {
  id: 'mpu6050',
  name: 'MPU6050',
  vendor: 'TDK InvenSense',
  architecture: '6-Axis MEMS MotionTracking IMU (I2C)',
  busType: 'I2C',
  i2cAddress: 0x68,
  i2cAddressRange: '0x68 / 0x69',
  defaultBitWidth: 8,
  description:
    'Integrated 3-axis gyroscope and 3-axis accelerometer with DMP and 16-bit ADCs in QFN-24 (4×4 mm).',
  datasheetRef: 'InvenSense PS-MPU-6000A-00 / RM-MPU-6000A-00',
  source: 'builtin',
  peripherals: [mpu6050Peripheral],
  packageSpec: {
    type: 'QFN24',
    label: 'QFN-24 (4×4 mm + EPAD)',
    pinCount: 24,
    hasEpad: true,
    epadLabel: 'EPAD (MECH)',
    pins: mpu6050Pins,
  },
  exampleAssignments: {
    9: { pinNumber: 9, selectedFunction: 'AD0_LOW_0x68', netLabel: 'IMU_AD0_GND', note: 'Addr 0x68' },
    12: { pinNumber: 12, selectedFunction: 'INT', netLabel: 'IMU_DRDY_INT' },
    23: { pinNumber: 23, selectedFunction: 'I2C_SCL', netLabel: 'SENS_I2C_SCL' },
    24: { pinNumber: 24, selectedFunction: 'I2C_SDA', netLabel: 'SENS_I2C_SDA' },
  },
};
