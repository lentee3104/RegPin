import type {
  ChipDefinition,
  PeripheralDef,
  PinDef,
  PinFunctionOption,
  RegisterField,
} from '../../core/types';
import { enumVal, field, reg } from './helpers';

const EN_DIS = [
  enumVal(0, 'DISABLED', 'Disabled'),
  enumVal(1, 'ENABLED', 'Enabled'),
];

const DRV_ENUM = [
  enumVal(0, 'DRV_5MA', 'Strength 0 (~5 mA)'),
  enumVal(1, 'DRV_10MA', 'Strength 1 (~10 mA)'),
  enumVal(2, 'DRV_20MA', 'Strength 2 (~20 mA, default)'),
  enumVal(3, 'DRV_40MA', 'Strength 3 (~40 mA)'),
];

const IO_MUX_FIELDS: RegisterField[] = [
  field('MCU_SEL', 12, 3, 'IO_MUX function selection', 'RW', [
    enumVal(0, 'FUNC0', 'Function 0 (Default / JTAG / SPI / XTAL)'),
    enumVal(1, 'GPIO', 'Function 1 (GPIO Matrix)'),
    enumVal(2, 'FUNC2', 'Function 2 (FSPI / Peripheral)'),
  ]),
  field('FUN_DRV', 10, 2, 'Pin drive strength in normal mode', 'RW', DRV_ENUM),
  field('FUN_IE', 9, 1, 'Input enable in normal mode', 'RW', EN_DIS),
  field('FUN_WPU', 8, 1, 'Internal weak pull-up enable (~45 kOhm)', 'RW', EN_DIS),
  field('FUN_WPD', 7, 1, 'Internal weak pull-down enable (~45 kOhm)', 'RW', EN_DIS),
  field('MCU_IE', 4, 1, 'Input enable in sleep mode', 'RW', EN_DIS),
  field('MCU_WPU', 3, 1, 'Pull-up enable in sleep mode', 'RW', EN_DIS),
  field('MCU_WPD', 2, 1, 'Pull-down enable in sleep mode', 'RW', EN_DIS),
  field('SLP_SEL', 1, 1, 'Sleep mode selection', 'RW', EN_DIS),
  field('MCU_OE', 0, 1, 'Output enable in sleep mode', 'RW', EN_DIS),
];

// --- Peripherals (ESP32-C3 Technical Reference Manual verified) ---
const GPIO_BASE = 0x60004000;
const gpioPeripheral: PeripheralDef = {
  name: 'GPIO',
  groupName: 'GPIO',
  baseAddress: GPIO_BASE,
  description: 'ESP32-C3 GPIO Matrix & Strapping Status (GPIO0..GPIO21)',
  registers: [
    reg(
      GPIO_BASE,
      'GPIO_OUT_REG',
      0x0004,
      32,
      0x00000000,
      'GPIO0..21 Output Value Register',
      [field('GPIO_OUT_DATA_ORIG', 0, 22, 'Output logic state for GPIO0..GPIO21', 'RW')]
    ),
    reg(
      GPIO_BASE,
      'GPIO_OUT_W1TS_REG',
      0x0008,
      32,
      0x00000000,
      'GPIO0..21 Output Atomic Set Register (Write 1 to set)',
      [field('GPIO_OUT_W1TS', 0, 22, 'Write 1 to atomically set corresponding GPIO high', 'WO')],
      'WO'
    ),
    reg(
      GPIO_BASE,
      'GPIO_OUT_W1TC_REG',
      0x000c,
      32,
      0x00000000,
      'GPIO0..21 Output Atomic Clear Register (Write 1 to clear)',
      [field('GPIO_OUT_W1TC', 0, 22, 'Write 1 to atomically clear corresponding GPIO low', 'WO')],
      'WO'
    ),
    reg(
      GPIO_BASE,
      'GPIO_ENABLE_REG',
      0x0020,
      32,
      0x00000000,
      'GPIO0..21 Output Enable Register',
      [field('GPIO_ENABLE_DATA', 0, 22, 'Output direction enable mask for GPIO0..GPIO21', 'RW')]
    ),
    reg(
      GPIO_BASE,
      'GPIO_STRAP_REG',
      0x0038,
      32,
      0x0000000d,
      'Bootstrap Pin Latched State Register (sampled on CHIP_EN rising edge)',
      [
        field('STRAP_GPIO9', 3, 1, 'Latched GPIO9 boot mode (1=SPI Boot, 0=Download Boot)', 'RO', [
          enumVal(0, 'DOWNLOAD_BOOT', 'Joint Download Boot (requires GPIO8=1, GPIO2=1)'),
          enumVal(1, 'SPI_BOOT', 'Normal SPI Flash Boot'),
        ]),
        field('STRAP_GPIO8', 2, 1, 'Latched GPIO8 strapping state (ROM log / Download Boot)', 'RO', [
          enumVal(0, 'LOW', 'Low (blocks Download Boot if GPIO9=0)'),
          enumVal(1, 'HIGH', 'High (normal)'),
        ]),
        field('STRAP_GPIO2', 0, 1, 'Latched GPIO2 strapping state (must be High during boot)', 'RO', [
          enumVal(0, 'LOW_INVALID', 'Low — prevents reliable SPI/Download boot!'),
          enumVal(1, 'HIGH_OK', 'High — valid boot condition'),
        ]),
      ],
      'RO'
    ),
    reg(
      GPIO_BASE,
      'GPIO_IN_REG',
      0x003c,
      32,
      0x00000000,
      'GPIO0..21 Input Value Register (read-only)',
      [field('GPIO_IN_DATA_NEXT', 0, 22, 'Sampled input logic levels for GPIO0..GPIO21', 'RO')],
      'RO'
    ),
    reg(
      GPIO_BASE,
      'GPIO_PIN0_REG',
      0x0074,
      32,
      0x00000000,
      'GPIO0 Pin Configuration Register (Open-Drain, Interrupt Trigger, Wakeup)',
      [
        field('INT_ENA', 13, 5, 'Interrupt enable routing mask', 'RW'),
        field('WAKEUP_ENABLE', 10, 1, 'Light-sleep GPIO wakeup enable', 'RW', EN_DIS),
        field('INT_TYPE', 7, 3, 'GPIO interrupt trigger type', 'RW', [
          enumVal(0, 'DISABLE', 'Interrupt disabled'),
          enumVal(1, 'POS_EDGE', 'Rising edge trigger'),
          enumVal(2, 'NEG_EDGE', 'Falling edge trigger'),
          enumVal(3, 'ANY_EDGE', 'Any edge trigger'),
          enumVal(4, 'LOW_LEVEL', 'Low-level trigger'),
          enumVal(5, 'HIGH_LEVEL', 'High-level trigger'),
        ]),
        field('PAD_DRIVER', 2, 1, 'Pad output driver mode', 'RW', [
          enumVal(0, 'PUSH_PULL', 'Normal push-pull output'),
          enumVal(1, 'OPEN_DRAIN', 'Open-drain output (for I2C/1-Wire)'),
        ]),
      ]
    ),
  ],
};

const IOMUX_BASE = 0x60009000;
const ioMuxPeripheral: PeripheralDef = {
  name: 'IO_MUX',
  groupName: 'IO_MUX',
  baseAddress: IOMUX_BASE,
  description: 'IO_MUX Pad Control (Pull-up/down, Drive Strength, Sleep Config)',
  registers: [
    reg(
      IOMUX_BASE,
      'IO_MUX_GPIO2_REG',
      0x000c,
      32,
      0x00000800,
      'IO_MUX Pad Configuration for GPIO2 (Boot Strapping Pin)',
      IO_MUX_FIELDS
    ),
    reg(
      IOMUX_BASE,
      'IO_MUX_GPIO8_REG',
      0x0024,
      32,
      0x00000800,
      'IO_MUX Pad Configuration for GPIO8 (Boot Strapping Pin)',
      IO_MUX_FIELDS
    ),
    reg(
      IOMUX_BASE,
      'IO_MUX_GPIO9_REG',
      0x0028,
      32,
      0x00000b00,
      'IO_MUX Pad Configuration for GPIO9 (Boot Button — reset has FUN_WPU=1, FUN_IE=1, FUN_DRV=2)',
      IO_MUX_FIELDS
    ),
  ],
};

const UART0_BASE = 0x60000000;
const uart0Peripheral: PeripheralDef = {
  name: 'UART0',
  groupName: 'UART',
  baseAddress: UART0_BASE,
  description: 'UART0 Controller (Console / ROM Bootloader on GPIO20/GPIO21)',
  registers: [
    reg(
      UART0_BASE,
      'UART_FIFO_REG',
      0x0000,
      32,
      0x00000000,
      'UART0 FIFO Data Register',
      [field('RXFIFO_RD_BYTE', 0, 8, 'RX/TX FIFO byte access', 'RW')]
    ),
    reg(
      UART0_BASE,
      'UART_CLKDIV_REG',
      0x0014,
      32,
      0x000002b6,
      'Clock Divider Configuration (reset 0x2B6 = 694 for 80 MHz / 115200 bps)',
      [
        field('CLKDIV_FRAG', 20, 4, 'Fractional part of clock divider (in 1/16ths)', 'RW'),
        field('CLKDIV', 0, 12, 'Integral part of clock divider', 'RW'),
      ]
    ),
    reg(
      UART0_BASE,
      'UART_CONF0_REG',
      0x0020,
      32,
      0x0000001c,
      'UART Configuration Register 0 (8N1 reset = 0x1C)',
      [
        field('MEM_CLK_EN', 28, 1, 'UART memory clock gate enable', 'RW', EN_DIS),
        field('TXFIFO_RST', 18, 1, 'Reset UART TX FIFO', 'RW'),
        field('RXFIFO_RST', 17, 1, 'Reset UART RX FIFO', 'RW'),
        field('LOOPBACK', 14, 1, 'Internal TX-to-RX loopback test mode', 'RW', EN_DIS),
        field('STOP_BIT_NUM', 4, 2, 'Number of stop bits', 'RW', [
          enumVal(1, 'STOP_1', '1 Stop bit (default)'),
          enumVal(2, 'STOP_1_5', '1.5 Stop bits'),
          enumVal(3, 'STOP_2', '2 Stop bits'),
        ]),
        field('BIT_NUM', 2, 2, 'Data word length', 'RW', [
          enumVal(0, 'BITS_5', '5-bit'),
          enumVal(1, 'BITS_6', '6-bit'),
          enumVal(2, 'BITS_7', '7-bit'),
          enumVal(3, 'BITS_8', '8-bit (default)'),
        ]),
        field('PARITY_EN', 1, 1, 'Enable UART parity check', 'RW', EN_DIS),
        field('PARITY', 0, 1, 'Parity polarity', 'RW', [
          enumVal(0, 'EVEN', 'Even parity'),
          enumVal(1, 'ODD', 'Odd parity'),
        ]),
      ]
    ),
  ],
};

const I2C0_BASE = 0x60013000;
const i2c0Peripheral: PeripheralDef = {
  name: 'I2C0',
  groupName: 'I2C',
  baseAddress: I2C0_BASE,
  description: 'I2C0 Master/Slave Controller (routable to any GPIO via GPIO Matrix)',
  registers: [
    reg(
      I2C0_BASE,
      'I2C_CTR_REG',
      0x0004,
      32,
      0x0000020b,
      'I2C Transmission Control Register',
      [
        field('ARBITRATION_EN', 9, 1, 'Enable I2C bus arbitration detection', 'RW', EN_DIS),
        field('CLK_EN', 8, 1, 'Register clock force-on', 'RW', EN_DIS),
        field('RX_LSB_FIRST', 7, 1, 'Receive LSB first', 'RW'),
        field('TX_LSB_FIRST', 6, 1, 'Transmit LSB first', 'RW'),
        field('TRANS_START', 5, 1, 'Start transmitting commands from command RAM', 'WO'),
        field('MS_MODE', 4, 1, 'Master/Slave mode select', 'RW', [
          enumVal(0, 'SLAVE', 'I2C Slave mode'),
          enumVal(1, 'MASTER', 'I2C Master mode'),
        ]),
        field('RX_FULL_ACK_LEVEL', 3, 1, 'ACK level sent when RX FIFO is full', 'RW'),
        field('SAMPLE_SCL_LEVEL', 2, 1, 'Sample SDA on SCL low level', 'RW'),
        field('SCL_FORCE_OUT', 1, 1, 'SCL output mode (1=Open-drain, 0=Direct)', 'RW'),
        field('SDA_FORCE_OUT', 0, 1, 'SDA output mode (1=Open-drain, 0=Direct)', 'RW'),
      ]
    ),
    reg(
      I2C0_BASE,
      'I2C_SR_REG',
      0x0008,
      32,
      0x00000000,
      'I2C Bus Status Register (read-only)',
      [
        field('SCL_STATE_LAST', 28, 3, 'SCL FSM state', 'RO'),
        field('SCL_MAIN_STATE_LAST', 24, 3, 'Main I2C FSM state', 'RO'),
        field('TXFIFO_CNT', 18, 6, 'Bytes queued in TX FIFO', 'RO'),
        field('RXFIFO_CNT', 8, 6, 'Bytes available in RX FIFO', 'RO'),
        field('BUS_BUSY', 4, 1, 'I2C bus transfer in progress', 'RO'),
        field('ARB_LOST', 3, 1, 'Arbitration lost flag', 'RO'),
        field('RESP_REC', 0, 1, 'Last received ACK value (0=ACK, 1=NACK)', 'RO'),
      ],
      'RO'
    ),
  ],
};

const SYSTEM_BASE = 0x600c0000;
const systemPeripheral: PeripheralDef = {
  name: 'SYSTEM',
  groupName: 'SYSTEM',
  baseAddress: SYSTEM_BASE,
  description: 'System Clock & Peripheral Clock Gating Control',
  registers: [
    reg(
      SYSTEM_BASE,
      'SYSTEM_PERIP_CLK_EN0_REG',
      0x0010,
      32,
      0xf9c1e06f,
      'Peripheral Clock Enable Register 0 (APB peripherals)',
      [
        field('APB_SARADC_CLK_EN', 28, 1, 'SAR ADC clock enable', 'RW', EN_DIS),
        field('TWAI_CLK_EN', 19, 1, 'TWAI (CAN) controller clock enable', 'RW', EN_DIS),
        field('TIMERGROUP1_CLK_EN', 15, 1, 'Timer Group 1 clock enable', 'RW', EN_DIS),
        field('TIMERGROUP_CLK_EN', 13, 1, 'Timer Group 0 clock enable', 'RW', EN_DIS),
        field('LEDC_CLK_EN', 11, 1, 'LEDC PWM controller clock enable', 'RW', EN_DIS),
        field('I2C_EXT0_CLK_EN', 7, 1, 'I2C0 peripheral clock enable', 'RW', EN_DIS),
        field('SPI2_CLK_EN', 6, 1, 'SPI2 (FSPI) peripheral clock enable', 'RW', EN_DIS),
        field('UART1_CLK_EN', 5, 1, 'UART1 clock enable', 'RW', EN_DIS),
        field('UART_CLK_EN', 2, 1, 'UART0 clock enable', 'RW', EN_DIS),
      ]
    ),
    reg(
      SYSTEM_BASE,
      'SYSTEM_SYSCLK_CONF_REG',
      0x0058,
      32,
      0x00000001,
      'System Clock Source Configuration',
      [
        field('SOC_CLK_SEL', 10, 2, 'SoC clock source select', 'RW', [
          enumVal(0, 'XTAL_CLK', '40 MHz External Crystal'),
          enumVal(1, 'PLL_CLK', 'PLL Clock (80/160 MHz CPU)'),
          enumVal(2, 'RC_FAST_CLK', 'Internal 17.5 MHz RC Oscillator'),
        ]),
        field('PRE_DIV_CNT', 0, 10, 'XTAL clock divider (divisor = PRE_DIV_CNT + 1)', 'RW'),
      ]
    ),
  ],
};

// --- QFN32 + EPAD Pinout (Espressif ESP32-C3 Datasheet Table 2-1 verified) ---
function fn(
  name: string,
  domain: PinFunctionOption['domain'],
  peripheral?: string,
  signal?: string
): PinFunctionOption {
  return { name, domain, peripheral, signal };
}

const esp32Pins: PinDef[] = [
  // Left side (1..8, top -> bottom)
  {
    number: 1, designator: '1', name: 'LNA_IN', side: 'left', indexOnSide: 0,
    defaultDomain: 'rf', fixed: true, defaultFunction: 'LNA_IN',
    functions: [fn('LNA_IN', 'rf', 'RF')],
    electricalNote: '2.4 GHz Wi-Fi / BLE RF I/O (50 Ohm impedance matching network)',
  },
  {
    number: 2, designator: '2', name: 'VDD3P3', side: 'left', indexOnSide: 1,
    defaultDomain: 'power', fixed: true, defaultFunction: 'VDD3P3',
    functions: [fn('VDD3P3', 'power')],
    electricalNote: 'Analog RF power 3.0-3.6V (10 uF + 100 nF close to pin)',
  },
  {
    number: 3, designator: '3', name: 'VDD3P3', side: 'left', indexOnSide: 2,
    defaultDomain: 'power', fixed: true, defaultFunction: 'VDD3P3',
    functions: [fn('VDD3P3', 'power')],
    electricalNote: 'Analog RF power 3.0-3.6V',
  },
  {
    number: 4, designator: '4', name: 'GPIO0', side: 'left', indexOnSide: 3,
    defaultDomain: 'gpio', defaultFunction: 'GPIO0',
    functions: [
      fn('GPIO0', 'gpio', 'GPIO'),
      fn('XTAL_32K_P', 'clock', 'RTC', 'XTAL_32K_P'),
      fn('ADC1_CH0', 'analog', 'ADC1', 'ADC1_CH0'),
      fn('LEDC_CH0', 'timer', 'LEDC', 'LEDC_CH0'),
    ],
  },
  {
    number: 5, designator: '5', name: 'GPIO1', side: 'left', indexOnSide: 4,
    defaultDomain: 'gpio', defaultFunction: 'GPIO1',
    functions: [
      fn('GPIO1', 'gpio', 'GPIO'),
      fn('XTAL_32K_N', 'clock', 'RTC', 'XTAL_32K_N'),
      fn('ADC1_CH1', 'analog', 'ADC1', 'ADC1_CH1'),
      fn('LEDC_CH1', 'timer', 'LEDC', 'LEDC_CH1'),
    ],
  },
  {
    number: 6, designator: '6', name: 'GPIO2', side: 'left', indexOnSide: 5,
    defaultDomain: 'boot', defaultFunction: 'GPIO2',
    functions: [
      fn('GPIO2', 'boot', 'GPIO'),
      fn('ADC1_CH2', 'analog', 'ADC1', 'ADC1_CH2'),
      fn('FSPIQ', 'spi', 'SPI2', 'FSPIQ'),
      fn('I2C0_SDA', 'i2c', 'I2C0', 'I2C0_SDA'),
    ],
    warnings: [{
      kind: 'strapping',
      title: 'Strapping Pin GPIO2',
      detail: 'GPIO2 MUST remain HIGH during power-on reset for both SPI Flash Boot and Download Boot. Avoid external pull-downs or heavy capacitive loads.',
    }],
    electricalNote: 'STRAPPING PIN: Must stay HIGH at boot (recommend 10 kOhm pull-up)',
  },
  {
    number: 7, designator: '7', name: 'CHIP_EN', side: 'left', indexOnSide: 6,
    defaultDomain: 'reset', fixed: true, defaultFunction: 'CHIP_EN',
    functions: [fn('CHIP_EN', 'reset')],
    electricalNote: 'Active-High Enable / Reset (10 kOhm pull-up + 1 uF RC delay to GND)',
  },
  {
    number: 8, designator: '8', name: 'GPIO3', side: 'left', indexOnSide: 7,
    defaultDomain: 'gpio', defaultFunction: 'GPIO3',
    functions: [
      fn('GPIO3', 'gpio', 'GPIO'),
      fn('ADC1_CH3', 'analog', 'ADC1', 'ADC1_CH3'),
      fn('I2C0_SCL', 'i2c', 'I2C0', 'I2C0_SCL'),
      fn('LEDC_CH2', 'timer', 'LEDC', 'LEDC_CH2'),
    ],
  },

  // Bottom side (9..16, left -> right)
  {
    number: 9, designator: '9', name: 'GPIO4', side: 'bottom', indexOnSide: 0,
    defaultDomain: 'gpio', defaultFunction: 'GPIO4',
    functions: [
      fn('GPIO4', 'gpio', 'GPIO'),
      fn('MTMS', 'debug', 'JTAG', 'MTMS'),
      fn('ADC1_CH4', 'analog', 'ADC1', 'ADC1_CH4'),
      fn('FSPIHD', 'spi', 'SPI2', 'FSPIHD'),
      fn('I2C0_SDA', 'i2c', 'I2C0', 'I2C0_SDA'),
    ],
  },
  {
    number: 10, designator: '10', name: 'GPIO5', side: 'bottom', indexOnSide: 1,
    defaultDomain: 'gpio', defaultFunction: 'GPIO5',
    functions: [
      fn('GPIO5', 'gpio', 'GPIO'),
      fn('MTDI', 'debug', 'JTAG', 'MTDI'),
      fn('ADC2_CH0', 'analog', 'ADC2', 'ADC2_CH0'),
      fn('FSPIWP', 'spi', 'SPI2', 'FSPIWP'),
      fn('I2C0_SCL', 'i2c', 'I2C0', 'I2C0_SCL'),
    ],
  },
  {
    number: 11, designator: '11', name: 'VDD3P3_RTC', side: 'bottom', indexOnSide: 2,
    defaultDomain: 'power', fixed: true, defaultFunction: 'VDD3P3_RTC',
    functions: [fn('VDD3P3_RTC', 'power')],
    electricalNote: 'RTC / Analog I/O supply 3.0-3.6V',
  },
  {
    number: 12, designator: '12', name: 'GPIO6', side: 'bottom', indexOnSide: 3,
    defaultDomain: 'gpio', defaultFunction: 'GPIO6',
    functions: [
      fn('GPIO6', 'gpio', 'GPIO'),
      fn('FSPICLK', 'spi', 'SPI2', 'FSPICLK'),
      fn('MTCK', 'debug', 'JTAG', 'MTCK'),
      fn('I2C0_SCL', 'i2c', 'I2C0', 'I2C0_SCL'),
    ],
  },
  {
    number: 13, designator: '13', name: 'GPIO7', side: 'bottom', indexOnSide: 4,
    defaultDomain: 'gpio', defaultFunction: 'GPIO7',
    functions: [
      fn('GPIO7', 'gpio', 'GPIO'),
      fn('FSPID', 'spi', 'SPI2', 'FSPID'),
      fn('MTDO', 'debug', 'JTAG', 'MTDO'),
      fn('I2C0_SDA', 'i2c', 'I2C0', 'I2C0_SDA'),
    ],
  },
  {
    number: 14, designator: '14', name: 'GPIO8', side: 'bottom', indexOnSide: 5,
    defaultDomain: 'boot', defaultFunction: 'GPIO8',
    functions: [
      fn('GPIO8', 'boot', 'GPIO'),
      fn('I2C0_SDA', 'i2c', 'I2C0', 'I2C0_SDA'),
      fn('LEDC_CH0', 'timer', 'LEDC', 'LEDC_CH0'),
      fn('UART1_TX', 'uart', 'UART1', 'UART1_TX'),
    ],
    warnings: [{
      kind: 'strapping',
      title: 'Strapping Pin GPIO8',
      detail: 'GPIO8 controls ROM boot message printing and MUST be HIGH when entering Download Boot (GPIO9=0). Do not pull GPIO8 low at reset.',
    }],
    electricalNote: 'STRAPPING PIN: Must be HIGH for Download Boot (10 kOhm pull-up)',
  },
  {
    number: 15, designator: '15', name: 'GPIO9', side: 'bottom', indexOnSide: 6,
    defaultDomain: 'boot', defaultFunction: 'GPIO9',
    functions: [
      fn('GPIO9', 'boot', 'GPIO'),
      fn('I2C0_SCL', 'i2c', 'I2C0', 'I2C0_SCL'),
      fn('UART1_RX', 'uart', 'UART1', 'UART1_RX'),
    ],
    warnings: [{
      kind: 'strapping',
      title: 'Boot Mode Strapping Pin GPIO9',
      detail: 'GPIO9 selects boot mode at reset: HIGH (internal weak pull-up) = SPI Flash Boot; LOW = Joint Download Boot (UART/USB). Keep free of external pull-downs.',
    }],
    electricalNote: 'STRAPPING PIN: 1=SPI Boot, 0=Download Boot (has internal pull-up)',
  },
  {
    number: 16, designator: '16', name: 'GPIO10', side: 'bottom', indexOnSide: 7,
    defaultDomain: 'gpio', defaultFunction: 'GPIO10',
    functions: [
      fn('GPIO10', 'gpio', 'GPIO'),
      fn('FSPICS0', 'spi', 'SPI2', 'FSPICS0'),
      fn('LEDC_CH1', 'timer', 'LEDC', 'LEDC_CH1'),
    ],
  },

  // Right side (17..24, bottom -> top)
  {
    number: 17, designator: '17', name: 'VDD3P3_CPU', side: 'right', indexOnSide: 0,
    defaultDomain: 'power', fixed: true, defaultFunction: 'VDD3P3_CPU',
    functions: [fn('VDD3P3_CPU', 'power')],
    electricalNote: 'CPU Digital I/O supply 3.0-3.6V',
  },
  {
    number: 18, designator: '18', name: 'VDD_SPI', side: 'right', indexOnSide: 1,
    defaultDomain: 'power', fixed: true, defaultFunction: 'VDD_SPI',
    functions: [fn('VDD_SPI', 'power'), fn('GPIO11', 'gpio', 'GPIO')],
    electricalNote: 'Flash power supply output (3.3V) / GPIO11 if eFuse configured',
  },
  {
    number: 19, designator: '19', name: 'GPIO12', side: 'right', indexOnSide: 2,
    defaultDomain: 'spi', defaultFunction: 'SPIHD',
    functions: [fn('SPIHD', 'spi', 'SPI0', 'SPIHD'), fn('GPIO12', 'gpio', 'GPIO')],
    warnings: [{
      kind: 'flash',
      title: 'Internal SPI Flash Pin (SPIHD)',
      detail: 'GPIO12-GPIO17 are wired to the in-package SPI Flash on ESP32-C3FH4/FN4. Using them as user GPIO will crash Flash execution!',
    }],
    electricalNote: 'Connected to internal SPI Flash on FH4/FN4 variants',
  },
  {
    number: 20, designator: '20', name: 'GPIO13', side: 'right', indexOnSide: 3,
    defaultDomain: 'spi', defaultFunction: 'SPIWP',
    functions: [fn('SPIWP', 'spi', 'SPI0', 'SPIWP'), fn('GPIO13', 'gpio', 'GPIO')],
    warnings: [{
      kind: 'flash',
      title: 'Internal SPI Flash Pin (SPIWP)',
      detail: 'GPIO13 is connected to in-package SPI Flash on ESP32-C3FH4/FN4; do not repurpose.',
    }],
  },
  {
    number: 21, designator: '21', name: 'GPIO14', side: 'right', indexOnSide: 4,
    defaultDomain: 'spi', defaultFunction: 'SPICS0',
    functions: [fn('SPICS0', 'spi', 'SPI0', 'SPICS0'), fn('GPIO14', 'gpio', 'GPIO')],
    warnings: [{
      kind: 'flash',
      title: 'Internal SPI Flash Pin (SPICS0)',
      detail: 'GPIO14 is Flash CS0 on ESP32-C3FH4/FN4; do not repurpose.',
    }],
  },
  {
    number: 22, designator: '22', name: 'GPIO15', side: 'right', indexOnSide: 5,
    defaultDomain: 'spi', defaultFunction: 'SPICLK',
    functions: [fn('SPICLK', 'spi', 'SPI0', 'SPICLK'), fn('GPIO15', 'gpio', 'GPIO')],
    warnings: [{
      kind: 'flash',
      title: 'Internal SPI Flash Pin (SPICLK)',
      detail: 'GPIO15 is Flash CLK on ESP32-C3FH4/FN4; do not repurpose.',
    }],
  },
  {
    number: 23, designator: '23', name: 'GPIO16', side: 'right', indexOnSide: 6,
    defaultDomain: 'spi', defaultFunction: 'SPID',
    functions: [fn('SPID', 'spi', 'SPI0', 'SPID'), fn('GPIO16', 'gpio', 'GPIO')],
    warnings: [{
      kind: 'flash',
      title: 'Internal SPI Flash Pin (SPID)',
      detail: 'GPIO16 is Flash MOSI on ESP32-C3FH4/FN4; do not repurpose.',
    }],
  },
  {
    number: 24, designator: '24', name: 'GPIO17', side: 'right', indexOnSide: 7,
    defaultDomain: 'spi', defaultFunction: 'SPIQ',
    functions: [fn('SPIQ', 'spi', 'SPI0', 'SPIQ'), fn('GPIO17', 'gpio', 'GPIO')],
    warnings: [{
      kind: 'flash',
      title: 'Internal SPI Flash Pin (SPIQ)',
      detail: 'GPIO17 is Flash MISO on ESP32-C3FH4/FN4; do not repurpose.',
    }],
  },

  // Top side (25..32, right -> left)
  {
    number: 25, designator: '25', name: 'GPIO18', side: 'top', indexOnSide: 0,
    defaultDomain: 'debug', defaultFunction: 'USB_D-',
    functions: [
      fn('USB_D-', 'debug', 'USB_JTAG', 'USB_DM'),
      fn('GPIO18', 'gpio', 'GPIO'),
    ],
    warnings: [{
      kind: 'debug',
      title: 'Built-in USB Serial/JTAG (D-)',
      detail: 'Reassigning GPIO18 disables the native USB-CDC console and built-in JTAG debugger.',
    }],
    electricalNote: 'Native USB Serial/JTAG D- differential pair',
  },
  {
    number: 26, designator: '26', name: 'GPIO19', side: 'top', indexOnSide: 1,
    defaultDomain: 'debug', defaultFunction: 'USB_D+',
    functions: [
      fn('USB_D+', 'debug', 'USB_JTAG', 'USB_DP'),
      fn('GPIO19', 'gpio', 'GPIO'),
    ],
    warnings: [{
      kind: 'debug',
      title: 'Built-in USB Serial/JTAG (D+)',
      detail: 'Reassigning GPIO19 disables the native USB-CDC console and built-in JTAG debugger.',
    }],
    electricalNote: 'Native USB Serial/JTAG D+ differential pair',
  },
  {
    number: 27, designator: '27', name: 'GPIO20', side: 'top', indexOnSide: 2,
    defaultDomain: 'uart', defaultFunction: 'U0RXD',
    functions: [
      fn('U0RXD', 'uart', 'UART0', 'U0RXD'),
      fn('GPIO20', 'gpio', 'GPIO'),
    ],
  },
  {
    number: 28, designator: '28', name: 'GPIO21', side: 'top', indexOnSide: 3,
    defaultDomain: 'uart', defaultFunction: 'U0TXD',
    functions: [
      fn('U0TXD', 'uart', 'UART0', 'U0TXD'),
      fn('GPIO21', 'gpio', 'GPIO'),
    ],
  },
  {
    number: 29, designator: '29', name: 'XTAL_N', side: 'top', indexOnSide: 4,
    defaultDomain: 'clock', fixed: true, defaultFunction: 'XTAL_N',
    functions: [fn('XTAL_N', 'clock', 'SYSTEM')],
    electricalNote: '40 MHz main crystal output',
  },
  {
    number: 30, designator: '30', name: 'XTAL_P', side: 'top', indexOnSide: 5,
    defaultDomain: 'clock', fixed: true, defaultFunction: 'XTAL_P',
    functions: [fn('XTAL_P', 'clock', 'SYSTEM')],
    electricalNote: '40 MHz main crystal input',
  },
  {
    number: 31, designator: '31', name: 'VDDA', side: 'top', indexOnSide: 6,
    defaultDomain: 'power', fixed: true, defaultFunction: 'VDDA',
    functions: [fn('VDDA', 'power')],
    electricalNote: 'Analog power 3.0-3.6V',
  },
  {
    number: 32, designator: '32', name: 'VDDA', side: 'top', indexOnSide: 7,
    defaultDomain: 'power', fixed: true, defaultFunction: 'VDDA',
    functions: [fn('VDDA', 'power')],
    electricalNote: 'Analog power 3.0-3.6V',
  },
  // Exposed Thermal/Ground Pad (Pin 33)
  {
    number: 33, designator: 'EPAD', name: 'GND', side: 'epad', indexOnSide: 0,
    defaultDomain: 'gnd', fixed: true, defaultFunction: 'GND',
    functions: [fn('GND', 'gnd')],
    electricalNote: 'Center Exposed Ground & Thermal Pad — must be soldered to GND plane with thermal vias',
  },
];

export const ESP32_C3: ChipDefinition = {
  id: 'esp32-c3',
  name: 'ESP32-C3',
  vendor: 'Espressif Systems',
  architecture: '32-bit RISC-V RV32IMC @ 160 MHz',
  busType: 'MMIO',
  defaultBitWidth: 32,
  description:
    '2.4 GHz Wi-Fi & Bluetooth 5 (LE) RISC-V MCU in QFN-32 (5×5 mm) with exposed GND thermal pad.',
  datasheetRef: 'Espressif ESP32-C3 Datasheet v1.8 / TRM',
  source: 'builtin',
  peripherals: [
    gpioPeripheral,
    ioMuxPeripheral,
    uart0Peripheral,
    i2c0Peripheral,
    systemPeripheral,
  ],
  packageSpec: {
    type: 'QFN32',
    label: 'QFN-32 (5×5 mm + EPAD)',
    pinCount: 32,
    hasEpad: true,
    epadLabel: 'EPAD (GND)',
    pins: esp32Pins,
  },
  exampleAssignments: {
    4: { pinNumber: 4, selectedFunction: 'ADC1_CH0', netLabel: 'ADC_TEMP_NTC' },
    9: { pinNumber: 9, selectedFunction: 'I2C0_SDA', netLabel: 'OLED_I2C_SDA' },
    10: { pinNumber: 10, selectedFunction: 'I2C0_SCL', netLabel: 'OLED_I2C_SCL' },
    12: { pinNumber: 12, selectedFunction: 'FSPICLK', netLabel: 'SD_SPI_SCK' },
    13: { pinNumber: 13, selectedFunction: 'FSPID', netLabel: 'SD_SPI_MOSI' },
    16: { pinNumber: 16, selectedFunction: 'FSPICS0', netLabel: 'SD_SPI_CS_N' },
    25: { pinNumber: 25, selectedFunction: 'USB_D-', netLabel: 'USB_DM' },
    26: { pinNumber: 26, selectedFunction: 'USB_D+', netLabel: 'USB_DP' },
    27: { pinNumber: 27, selectedFunction: 'U0RXD', netLabel: 'CONSOLE_RX' },
    28: { pinNumber: 28, selectedFunction: 'U0TXD', netLabel: 'CONSOLE_TX' },
  },
};
