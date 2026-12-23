import type {
  ChipDefinition,
  PeripheralDef,
  PinDef,
  PinFunctionOption,
  RegisterField,
} from '../../core/types';
import { clonePeripheral, enumVal, field, reg } from './helpers';

const EN_DIS = [
  enumVal(0, 'DISABLED', 'Disabled'),
  enumVal(1, 'ENABLED', 'Enabled'),
];

const RDY_ENUM = [
  enumVal(0, 'NOT_READY', 'Not ready'),
  enumVal(1, 'READY', 'Ready / locked'),
];

const GPIO_MODE_ENUM = [
  enumVal(0, 'INPUT', 'Input mode (reset state)'),
  enumVal(1, 'OUT_10MHZ', 'Output mode, max speed 10 MHz'),
  enumVal(2, 'OUT_2MHZ', 'Output mode, max speed 2 MHz'),
  enumVal(3, 'OUT_50MHZ', 'Output mode, max speed 50 MHz'),
];

const GPIO_CNF_ENUM = [
  enumVal(0, 'ANALOG_OR_GP_PP', 'In: Analog | Out: General-purpose Push-Pull'),
  enumVal(1, 'FLOAT_OR_GP_OD', 'In: Floating (reset) | Out: General-purpose Open-Drain'),
  enumVal(2, 'PUPD_OR_AF_PP', 'In: Pull-Up/Pull-Down | Out: Alternate-Function Push-Pull'),
  enumVal(3, 'RESV_OR_AF_OD', 'In: Reserved | Out: Alternate-Function Open-Drain'),
];

function buildGpioConfigFields(startPin: number): RegisterField[] {
  const fields: RegisterField[] = [];
  for (let i = 0; i < 8; i++) {
    const pinIdx = startPin + i;
    const base = i * 4;
    fields.push(
      field(
        `MODE${pinIdx}`,
        base,
        2,
        `Port pin ${pinIdx} direction & max output slew rate`,
        'RW',
        GPIO_MODE_ENUM
      ),
      field(
        `CNF${pinIdx}`,
        base + 2,
        2,
        `Port pin ${pinIdx} input/output electrical configuration`,
        'RW',
        GPIO_CNF_ENUM
      )
    );
  }
  return fields;
}

function buildBitArrayFields(
  prefix: string,
  count: number,
  bitStart: number,
  descPrefix: string,
  access: 'RW' | 'RO' | 'WO'
): RegisterField[] {
  return Array.from({ length: count }, (_, i) =>
    field(`${prefix}${i}`, bitStart + i, 1, `${descPrefix} ${i}`, access)
  );
}

// --- Peripherals (RM0008 verified) ---
const RCC_BASE = 0x40021000;
const rccPeripheral: PeripheralDef = {
  name: 'RCC',
  groupName: 'RCC',
  baseAddress: RCC_BASE,
  description: 'Reset and Clock Control (AHB/APB1/APB2 clock tree & PLL)',
  registers: [
    reg(
      RCC_BASE,
      'CR',
      0x00,
      32,
      0x00000083,
      'Clock Control Register — HSI, HSE, CSS, and Main PLL enable/ready status',
      [
        field('PLLRDY', 25, 1, 'PLL clock ready flag', 'RO', RDY_ENUM),
        field('PLLON', 24, 1, 'PLL enable', 'RW', EN_DIS),
        field('CSSON', 19, 1, 'Clock security system enable', 'RW', EN_DIS),
        field('HSEBYP', 18, 1, 'External high-speed clock bypass', 'RW', [
          enumVal(0, 'NOT_BYPASSED', 'HSE crystal oscillator not bypassed'),
          enumVal(1, 'BYPASSED', 'HSE bypassed with external clock'),
        ]),
        field('HSERDY', 17, 1, 'External high-speed clock ready flag', 'RO', RDY_ENUM),
        field('HSEON', 16, 1, 'HSE clock enable (4-16 MHz crystal)', 'RW', EN_DIS),
        field('HSICAL', 8, 8, 'Internal 8 MHz clock factory calibration value', 'RO'),
        field('HSITRIM', 3, 5, 'Internal 8 MHz clock trimming (reset = 16)', 'RW'),
        field('HSIRDY', 1, 1, 'Internal high-speed clock ready flag', 'RO', RDY_ENUM),
        field('HSION', 0, 1, 'Internal 8 MHz RC oscillator enable', 'RW', EN_DIS),
      ]
    ),
    reg(
      RCC_BASE,
      'CFGR',
      0x04,
      32,
      0x00000000,
      'Clock Configuration Register — SYSCLK source, AHB/APB prescalers, PLL multiplier',
      [
        field('MCO', 24, 3, 'Microcontroller clock output (PA8)', 'RW', [
          enumVal(0, 'NO_CLOCK', 'No clock output'),
          enumVal(4, 'SYSCLK', 'System clock (SYSCLK) selected'),
          enumVal(5, 'HSI', 'HSI clock selected'),
          enumVal(6, 'HSE', 'HSE clock selected'),
          enumVal(7, 'PLL_DIV2', 'PLL clock divided by 2'),
        ]),
        field('USBPRE', 22, 1, 'USB prescaler (must yield 48 MHz)', 'RW', [
          enumVal(0, 'DIV1_5', 'PLL clock divided by 1.5 (for 72 MHz PLL)'),
          enumVal(1, 'DIV1', 'PLL clock not divided (for 48 MHz PLL)'),
        ]),
        field('PLLMUL', 18, 4, 'PLL multiplication factor (max 72 MHz)', 'RW', [
          enumVal(0, 'MUL2', 'PLL input clock x2'),
          enumVal(1, 'MUL3', 'PLL input clock x3'),
          enumVal(2, 'MUL4', 'PLL input clock x4'),
          enumVal(3, 'MUL5', 'PLL input clock x5'),
          enumVal(4, 'MUL6', 'PLL input clock x6'),
          enumVal(5, 'MUL7', 'PLL input clock x7'),
          enumVal(6, 'MUL8', 'PLL input clock x8'),
          enumVal(7, 'MUL9', 'PLL input clock x9 (8 MHz HSE -> 72 MHz)'),
          enumVal(8, 'MUL10', 'PLL input clock x10'),
          enumVal(9, 'MUL11', 'PLL input clock x11'),
          enumVal(10, 'MUL12', 'PLL input clock x12'),
          enumVal(11, 'MUL13', 'PLL input clock x13'),
          enumVal(12, 'MUL14', 'PLL input clock x14'),
          enumVal(13, 'MUL15', 'PLL input clock x15'),
          enumVal(14, 'MUL16', 'PLL input clock x16'),
        ]),
        field('PLLXTPRE', 17, 1, 'HSE divider for PLL entry', 'RW', [
          enumVal(0, 'DIV1', 'HSE clock not divided'),
          enumVal(1, 'DIV2', 'HSE clock divided by 2'),
        ]),
        field('PLLSRC', 16, 1, 'PLL entry clock source', 'RW', [
          enumVal(0, 'HSI_DIV2', 'HSI oscillator clock / 2'),
          enumVal(1, 'HSE', 'HSE oscillator clock selected'),
        ]),
        field('ADCPRE', 14, 2, 'ADC prescaler (must not exceed 14 MHz)', 'RW', [
          enumVal(0, 'DIV2', 'PCLK2 divided by 2'),
          enumVal(1, 'DIV4', 'PCLK2 divided by 4'),
          enumVal(2, 'DIV6', 'PCLK2 divided by 6 (72 MHz -> 12 MHz)'),
          enumVal(3, 'DIV8', 'PCLK2 divided by 8'),
        ]),
        field('PPRE2', 11, 3, 'APB high-speed prescaler (APB2, max 72 MHz)', 'RW', [
          enumVal(0, 'DIV1', 'HCLK not divided'),
          enumVal(4, 'DIV2', 'HCLK divided by 2'),
          enumVal(5, 'DIV4', 'HCLK divided by 4'),
          enumVal(6, 'DIV8', 'HCLK divided by 8'),
          enumVal(7, 'DIV16', 'HCLK divided by 16'),
        ]),
        field('PPRE1', 8, 3, 'APB low-speed prescaler (APB1, max 36 MHz)', 'RW', [
          enumVal(0, 'DIV1', 'HCLK not divided'),
          enumVal(4, 'DIV2', 'HCLK divided by 2 (required at 72 MHz)'),
          enumVal(5, 'DIV4', 'HCLK divided by 4'),
          enumVal(6, 'DIV8', 'HCLK divided by 8'),
          enumVal(7, 'DIV16', 'HCLK divided by 16'),
        ]),
        field('HPRE', 4, 4, 'AHB prescaler', 'RW', [
          enumVal(0, 'DIV1', 'SYSCLK not divided'),
          enumVal(8, 'DIV2', 'SYSCLK divided by 2'),
          enumVal(9, 'DIV4', 'SYSCLK divided by 4'),
          enumVal(10, 'DIV8', 'SYSCLK divided by 8'),
          enumVal(11, 'DIV16', 'SYSCLK divided by 16'),
          enumVal(12, 'DIV64', 'SYSCLK divided by 64'),
          enumVal(13, 'DIV128', 'SYSCLK divided by 128'),
          enumVal(14, 'DIV256', 'SYSCLK divided by 256'),
          enumVal(15, 'DIV512', 'SYSCLK divided by 512'),
        ]),
        field('SWS', 2, 2, 'System clock switch status (read-only)', 'RO', [
          enumVal(0, 'HSI', 'HSI oscillator used as system clock'),
          enumVal(1, 'HSE', 'HSE oscillator used as system clock'),
          enumVal(2, 'PLL', 'PLL used as system clock'),
        ]),
        field('SW', 0, 2, 'System clock switch', 'RW', [
          enumVal(0, 'HSI', 'Select HSI as system clock'),
          enumVal(1, 'HSE', 'Select HSE as system clock'),
          enumVal(2, 'PLL', 'Select PLL as system clock'),
        ]),
      ]
    ),
    reg(
      RCC_BASE,
      'APB2ENR',
      0x18,
      32,
      0x00000000,
      'APB2 Peripheral Clock Enable Register (GPIOA-D, AFIO, ADC1/2, TIM1, SPI1, USART1)',
      [
        field('USART1EN', 14, 1, 'USART1 clock enable', 'RW', EN_DIS),
        field('SPI1EN', 12, 1, 'SPI1 clock enable', 'RW', EN_DIS),
        field('TIM1EN', 11, 1, 'TIM1 timer clock enable', 'RW', EN_DIS),
        field('ADC2EN', 10, 1, 'ADC2 interface clock enable', 'RW', EN_DIS),
        field('ADC1EN', 9, 1, 'ADC1 interface clock enable', 'RW', EN_DIS),
        field('IOPDEN', 5, 1, 'I/O port D clock enable', 'RW', EN_DIS),
        field('IOPCEN', 4, 1, 'I/O port C clock enable', 'RW', EN_DIS),
        field('IOPBEN', 3, 1, 'I/O port B clock enable', 'RW', EN_DIS),
        field('IOPAEN', 2, 1, 'I/O port A clock enable', 'RW', EN_DIS),
        field('AFIOEN', 0, 1, 'Alternate function I/O clock enable', 'RW', EN_DIS),
      ]
    ),
    reg(
      RCC_BASE,
      'APB1ENR',
      0x1c,
      32,
      0x00000000,
      'APB1 Peripheral Clock Enable Register (TIM2-4, SPI2, USART2/3, I2C1/2, USB, CAN, PWR)',
      [
        field('PWREN', 28, 1, 'Power interface clock enable', 'RW', EN_DIS),
        field('BKPEN', 27, 1, 'Backup interface clock enable', 'RW', EN_DIS),
        field('CANEN', 25, 1, 'CAN clock enable', 'RW', EN_DIS),
        field('USBEN', 23, 1, 'USB clock enable', 'RW', EN_DIS),
        field('I2C2EN', 22, 1, 'I2C2 clock enable', 'RW', EN_DIS),
        field('I2C1EN', 21, 1, 'I2C1 clock enable', 'RW', EN_DIS),
        field('USART3EN', 18, 1, 'USART3 clock enable', 'RW', EN_DIS),
        field('USART2EN', 17, 1, 'USART2 clock enable', 'RW', EN_DIS),
        field('SPI2EN', 14, 1, 'SPI2 clock enable', 'RW', EN_DIS),
        field('WWDGEN', 11, 1, 'Window watchdog clock enable', 'RW', EN_DIS),
        field('TIM4EN', 2, 1, 'TIM4 timer clock enable', 'RW', EN_DIS),
        field('TIM3EN', 1, 1, 'TIM3 timer clock enable', 'RW', EN_DIS),
        field('TIM2EN', 0, 1, 'TIM2 timer clock enable', 'RW', EN_DIS),
      ]
    ),
  ],
};

const GPIOA_BASE = 0x40010800;
const gpioaPeripheral: PeripheralDef = {
  name: 'GPIOA',
  groupName: 'GPIO',
  baseAddress: GPIOA_BASE,
  description: 'General-Purpose I/O Port A',
  registers: [
    reg(
      GPIOA_BASE,
      'CRL',
      0x00,
      32,
      0x44444444,
      'Port Configuration Register Low (pins 0..7)',
      buildGpioConfigFields(0)
    ),
    reg(
      GPIOA_BASE,
      'CRH',
      0x04,
      32,
      0x44444444,
      'Port Configuration Register High (pins 8..15)',
      buildGpioConfigFields(8)
    ),
    reg(
      GPIOA_BASE,
      'IDR',
      0x08,
      32,
      0x00000000,
      'Port Input Data Register (read-only sampled logic levels)',
      buildBitArrayFields('IDR', 16, 0, 'Input data pin', 'RO'),
      'RO'
    ),
    reg(
      GPIOA_BASE,
      'ODR',
      0x0c,
      32,
      0x00000000,
      'Port Output Data Register (also selects Pull-Up/Down when input PU/PD)',
      buildBitArrayFields('ODR', 16, 0, 'Output data pin', 'RW')
    ),
    reg(
      GPIOA_BASE,
      'BSRR',
      0x10,
      32,
      0x00000000,
      'Port Bit Set/Reset Register (atomic set [15:0] and reset [31:16], write-only)',
      [
        ...buildBitArrayFields('BR', 16, 16, 'Reset ODR bit (write 1 to clear) pin', 'WO'),
        ...buildBitArrayFields('BS', 16, 0, 'Set ODR bit (write 1 to set) pin', 'WO'),
      ],
      'WO'
    ),
    reg(
      GPIOA_BASE,
      'LCKR',
      0x18,
      32,
      0x00000000,
      'Port Configuration Lock Register',
      [
        field('LCKK', 16, 1, 'Lock key active flag (requires 1-0-1 sequence)', 'RW'),
        ...buildBitArrayFields('LCK', 16, 0, 'Port configuration lock pin', 'RW'),
      ]
    ),
  ],
};

const gpiobPeripheral = clonePeripheral(
  gpioaPeripheral,
  'GPIOB',
  0x40010c00,
  'General-Purpose I/O Port B (derived from GPIOA layout)'
);

const gpiocPeripheral = clonePeripheral(
  gpioaPeripheral,
  'GPIOC',
  0x40011000,
  'General-Purpose I/O Port C (PC13-PC15 available on LQFP48)'
);

const USART1_BASE = 0x40013800;
const usart1Peripheral: PeripheralDef = {
  name: 'USART1',
  groupName: 'USART',
  baseAddress: USART1_BASE,
  description: 'Universal Synchronous/Asynchronous Receiver Transmitter 1 (APB2, up to 4.5 Mbps)',
  registers: [
    reg(
      USART1_BASE,
      'SR',
      0x00,
      32,
      0x000000c0,
      'Status Register — TXE/TC/RXNE/IDLE/Error flags',
      [
        field('CTS', 9, 1, 'CTS toggle flag', 'RW'),
        field('LBD', 8, 1, 'LIN break detection flag', 'RW'),
        field('TXE', 7, 1, 'Transmit data register empty (reset = 1)', 'RO'),
        field('TC', 6, 1, 'Transmission complete (reset = 1)', 'RW'),
        field('RXNE', 5, 1, 'Read data register not empty', 'RW'),
        field('IDLE', 4, 1, 'IDLE line detected', 'RO'),
        field('ORE', 3, 1, 'Overrun error', 'RO'),
        field('NE', 2, 1, 'Noise error flag', 'RO'),
        field('FE', 1, 1, 'Framing error', 'RO'),
        field('PE', 0, 1, 'Parity error', 'RO'),
      ]
    ),
    reg(
      USART1_BASE,
      'DR',
      0x04,
      32,
      0x00000000,
      'Data Register (TX write / RX read, 8 or 9 data bits)',
      [field('DR', 0, 9, 'Transmit / Receive data value', 'RW')]
    ),
    reg(
      USART1_BASE,
      'BRR',
      0x08,
      32,
      0x00000000,
      'Baud Rate Register (fPCLK2 / (16 * USARTDIV), e.g. 0x0271 = 115200 @ 72 MHz)',
      [
        field('DIV_Mantissa', 4, 12, 'Mantissa part of USARTDIV', 'RW'),
        field('DIV_Fraction', 0, 4, 'Fractional part of USARTDIV (in 1/16ths)', 'RW'),
      ]
    ),
    reg(
      USART1_BASE,
      'CR1',
      0x0c,
      32,
      0x00000000,
      'Control Register 1 — UE, word length, parity, interrupts, TE/RE',
      [
        field('UE', 13, 1, 'USART enable', 'RW', EN_DIS),
        field('M', 12, 1, 'Word length', 'RW', [
          enumVal(0, 'BITS_8', '1 Start bit, 8 Data bits, n Stop bit'),
          enumVal(1, 'BITS_9', '1 Start bit, 9 Data bits, n Stop bit'),
        ]),
        field('WAKE', 11, 1, 'Wakeup method', 'RW', [
          enumVal(0, 'IDLE_LINE', 'Idle line'),
          enumVal(1, 'ADDR_MARK', 'Address mark'),
        ]),
        field('PCE', 10, 1, 'Parity control enable', 'RW', EN_DIS),
        field('PS', 9, 1, 'Parity selection', 'RW', [
          enumVal(0, 'EVEN', 'Even parity'),
          enumVal(1, 'ODD', 'Odd parity'),
        ]),
        field('PEIE', 8, 1, 'PE interrupt enable', 'RW', EN_DIS),
        field('TXEIE', 7, 1, 'TXE interrupt enable', 'RW', EN_DIS),
        field('TCIE', 6, 1, 'Transmission complete interrupt enable', 'RW', EN_DIS),
        field('RXNEIE', 5, 1, 'RXNE interrupt enable', 'RW', EN_DIS),
        field('IDLEIE', 4, 1, 'IDLE interrupt enable', 'RW', EN_DIS),
        field('TE', 3, 1, 'Transmitter enable', 'RW', EN_DIS),
        field('RE', 2, 1, 'Receiver enable', 'RW', EN_DIS),
        field('RWU', 1, 1, 'Receiver wakeup mute mode', 'RW', EN_DIS),
        field('SBK', 0, 1, 'Send break character', 'RW', EN_DIS),
      ]
    ),
    reg(
      USART1_BASE,
      'CR2',
      0x10,
      32,
      0x00000000,
      'Control Register 2 — Stop bits, synchronous clock polarity/phase',
      [
        field('LINEN', 14, 1, 'LIN mode enable', 'RW', EN_DIS),
        field('STOP', 12, 2, 'STOP bits', 'RW', [
          enumVal(0, 'STOP_1', '1 Stop bit'),
          enumVal(1, 'STOP_0_5', '0.5 Stop bit'),
          enumVal(2, 'STOP_2', '2 Stop bits'),
          enumVal(3, 'STOP_1_5', '1.5 Stop bits'),
        ]),
        field('CLKEN', 11, 1, 'Synchronous CK pin enable', 'RW', EN_DIS),
        field('CPOL', 10, 1, 'Clock polarity', 'RW'),
        field('CPHA', 9, 1, 'Clock phase', 'RW'),
        field('LBCL', 8, 1, 'Last bit clock pulse', 'RW'),
        field('LBDIE', 6, 1, 'LIN break detection interrupt enable', 'RW', EN_DIS),
        field('LBDL', 5, 1, 'LIN break detection length (0=10-bit, 1=11-bit)', 'RW'),
        field('ADD', 0, 4, 'Address of the USART node', 'RW'),
      ]
    ),
  ],
};

const SPI1_BASE = 0x40013000;
const spi1Peripheral: PeripheralDef = {
  name: 'SPI1',
  groupName: 'SPI',
  baseAddress: SPI1_BASE,
  description: 'Serial Peripheral Interface 1 (APB2, up to 18 MHz)',
  registers: [
    reg(
      SPI1_BASE,
      'CR1',
      0x00,
      32,
      0x00000000,
      'SPI Control Register 1 — Master/Slave, Baud rate prescaler, CPOL/CPHA, DFF',
      [
        field('BIDIMODE', 15, 1, 'Bidirectional data mode enable', 'RW'),
        field('BIDIOE', 14, 1, 'Output enable in bidirectional mode', 'RW'),
        field('CRCEN', 13, 1, 'Hardware CRC calculation enable', 'RW', EN_DIS),
        field('CRCNEXT', 12, 1, 'CRC transfer next', 'RW'),
        field('DFF', 11, 1, 'Data frame format', 'RW', [
          enumVal(0, 'BITS_8', '8-bit data frame'),
          enumVal(1, 'BITS_16', '16-bit data frame'),
        ]),
        field('RXONLY', 10, 1, 'Receive only mode', 'RW'),
        field('SSM', 9, 1, 'Software slave management', 'RW', EN_DIS),
        field('SSI', 8, 1, 'Internal slave select', 'RW'),
        field('LSBFIRST', 7, 1, 'Frame bit order', 'RW', [
          enumVal(0, 'MSB_FIRST', 'MSB transmitted first'),
          enumVal(1, 'LSB_FIRST', 'LSB transmitted first'),
        ]),
        field('SPE', 6, 1, 'SPI peripheral enable', 'RW', EN_DIS),
        field('BR', 3, 3, 'Baud rate prescaler (fPCLK2 / N)', 'RW', [
          enumVal(0, 'DIV2', 'fPCLK / 2'),
          enumVal(1, 'DIV4', 'fPCLK / 4'),
          enumVal(2, 'DIV8', 'fPCLK / 8'),
          enumVal(3, 'DIV16', 'fPCLK / 16'),
          enumVal(4, 'DIV32', 'fPCLK / 32'),
          enumVal(5, 'DIV64', 'fPCLK / 64'),
          enumVal(6, 'DIV128', 'fPCLK / 128'),
          enumVal(7, 'DIV256', 'fPCLK / 256'),
        ]),
        field('MSTR', 2, 1, 'Master selection', 'RW', [
          enumVal(0, 'SLAVE', 'Slave configuration'),
          enumVal(1, 'MASTER', 'Master configuration'),
        ]),
        field('CPOL', 1, 1, 'Clock polarity', 'RW', [
          enumVal(0, 'IDLE_LOW', 'CK to 0 when idle'),
          enumVal(1, 'IDLE_HIGH', 'CK to 1 when idle'),
        ]),
        field('CPHA', 0, 1, 'Clock phase', 'RW', [
          enumVal(0, 'FIRST_EDGE', 'First clock transition is data capture edge'),
          enumVal(1, 'SECOND_EDGE', 'Second clock transition is data capture edge'),
        ]),
      ]
    ),
    reg(
      SPI1_BASE,
      'CR2',
      0x04,
      32,
      0x00000000,
      'SPI Control Register 2 — DMA & Interrupt enables',
      [
        field('TXEIE', 7, 1, 'TX buffer empty interrupt enable', 'RW', EN_DIS),
        field('RXNEIE', 6, 1, 'RX buffer not empty interrupt enable', 'RW', EN_DIS),
        field('ERRIE', 5, 1, 'Error interrupt enable', 'RW', EN_DIS),
        field('SSOE', 2, 1, 'SS output enable in master mode', 'RW', EN_DIS),
        field('TXDMAEN', 1, 1, 'TX buffer DMA enable', 'RW', EN_DIS),
        field('RXDMAEN', 0, 1, 'RX buffer DMA enable', 'RW', EN_DIS),
      ]
    ),
    reg(
      SPI1_BASE,
      'SR',
      0x08,
      32,
      0x00000002,
      'SPI Status Register (reset = 0x02, TXE=1)',
      [
        field('BSY', 7, 1, 'Busy flag (SPI communicating)', 'RO'),
        field('OVR', 6, 1, 'Overrun flag', 'RO'),
        field('MODF', 5, 1, 'Mode fault', 'RO'),
        field('CRCERR', 4, 1, 'CRC error flag', 'RW'),
        field('UDR', 3, 1, 'Underrun flag (I2S mode)', 'RO'),
        field('CHSIDE', 2, 1, 'Channel side (I2S mode)', 'RO'),
        field('TXE', 1, 1, 'Transmit buffer empty (reset = 1)', 'RO'),
        field('RXNE', 0, 1, 'Receive buffer not empty', 'RO'),
      ]
    ),
    reg(
      SPI1_BASE,
      'DR',
      0x0c,
      32,
      0x00000000,
      'SPI Data Register',
      [field('DR', 0, 16, 'Data register (8-bit or 16-bit)', 'RW')]
    ),
  ],
};

const I2C1_BASE = 0x40005400;
const i2c1Peripheral: PeripheralDef = {
  name: 'I2C1',
  groupName: 'I2C',
  baseAddress: I2C1_BASE,
  description: 'Inter-Integrated Circuit Interface 1 (APB1, Standard 100 kHz / Fast 400 kHz)',
  registers: [
    reg(
      I2C1_BASE,
      'CR1',
      0x00,
      32,
      0x00000000,
      'I2C Control Register 1 — PE, START, STOP, ACK, SWRST',
      [
        field('SWRST', 15, 1, 'Software reset (releases stuck I2C bus state machine)', 'RW'),
        field('ALERT', 13, 1, 'SMBus alert', 'RW'),
        field('PEC', 12, 1, 'Packet error checking transfer', 'RW'),
        field('POS', 11, 1, 'Acknowledge/PEC position', 'RW'),
        field('ACK', 10, 1, 'Acknowledge enable', 'RW', EN_DIS),
        field('STOP', 9, 1, 'Stop generation', 'RW'),
        field('START', 8, 1, 'Start generation', 'RW'),
        field('NOSTRETCH', 7, 1, 'Clock stretching disable (slave mode)', 'RW'),
        field('ENGC', 6, 1, 'General call enable', 'RW', EN_DIS),
        field('ENPEC', 5, 1, 'PEC enable', 'RW', EN_DIS),
        field('ENARP', 4, 1, 'ARP enable', 'RW', EN_DIS),
        field('SMBTYPE', 3, 1, 'SMBus type', 'RW'),
        field('SMBUS', 1, 1, 'SMBus mode', 'RW', [
          enumVal(0, 'I2C_MODE', 'I2C mode'),
          enumVal(1, 'SMBUS_MODE', 'SMBus mode'),
        ]),
        field('PE', 0, 1, 'Peripheral enable', 'RW', EN_DIS),
      ]
    ),
    reg(
      I2C1_BASE,
      'CR2',
      0x04,
      32,
      0x00000000,
      'I2C Control Register 2 — Peripheral APB1 input clock (MHz) & interrupts',
      [
        field('LAST', 12, 1, 'DMA last transfer', 'RW'),
        field('DMAEN', 11, 1, 'DMA requests enable', 'RW', EN_DIS),
        field('ITBUFEN', 10, 1, 'Buffer interrupt enable', 'RW', EN_DIS),
        field('ITEVTEN', 9, 1, 'Event interrupt enable', 'RW', EN_DIS),
        field('ITERREN', 8, 1, 'Error interrupt enable', 'RW', EN_DIS),
        field('FREQ', 0, 6, 'Peripheral clock frequency in MHz (2..36 MHz)', 'RW'),
      ]
    ),
    reg(
      I2C1_BASE,
      'SR1',
      0x14,
      32,
      0x00000000,
      'I2C Status Register 1 — SB, ADDR, BTF, RXNE, TXE, NACK/AF, BERR',
      [
        field('SMBALERT', 15, 1, 'SMBus alert', 'RW'),
        field('TIMEOUT', 14, 1, 'Timeout or Tlow error', 'RW'),
        field('PECERR', 12, 1, 'PEC error in reception', 'RW'),
        field('OVR', 11, 1, 'Overrun/Underrun', 'RW'),
        field('AF', 10, 1, 'Acknowledge failure (NACK)', 'RW'),
        field('ARLO', 9, 1, 'Arbitration lost (master mode)', 'RW'),
        field('BERR', 8, 1, 'Bus error (misplaced START/STOP)', 'RW'),
        field('TxE', 7, 1, 'Data register empty (transmitters)', 'RO'),
        field('RxNE', 6, 1, 'Data register not empty (receivers)', 'RO'),
        field('STOPF', 4, 1, 'Stop detection (slave mode)', 'RO'),
        field('ADD10', 3, 1, '10-bit header sent (master mode)', 'RO'),
        field('BTF', 2, 1, 'Byte transfer finished', 'RO'),
        field('ADDR', 1, 1, 'Address sent (master) / matched (slave)', 'RO'),
        field('SB', 0, 1, 'Start bit generated (master mode)', 'RO'),
      ]
    ),
    reg(
      I2C1_BASE,
      'CCR',
      0x1c,
      32,
      0x00000000,
      'I2C Clock Control Register — Standard/Fast mode & SCL divider',
      [
        field('F_S', 15, 1, 'I2C master mode selection', 'RW', [
          enumVal(0, 'SM_100KHZ', 'Standard mode (up to 100 kHz)'),
          enumVal(1, 'FM_400KHZ', 'Fast mode (up to 400 kHz)'),
        ]),
        field('DUTY', 14, 1, 'Fast mode duty cycle', 'RW', [
          enumVal(0, 'DUTY_2', 'Fm mode t_low/t_high = 2'),
          enumVal(1, 'DUTY_16_9', 'Fm mode t_low/t_high = 16/9'),
        ]),
        field('CCR', 0, 12, 'Clock control register divider (e.g. 180 = 100kHz @ 36MHz APB1)', 'RW'),
      ]
    ),
  ],
};

const TIM2_BASE = 0x40000000;
const tim2Peripheral: PeripheralDef = {
  name: 'TIM2',
  groupName: 'TIM',
  baseAddress: TIM2_BASE,
  description: 'General-Purpose 16-bit Timer 2 (4-channel PWM / Input Capture / Encoder)',
  registers: [
    reg(
      TIM2_BASE,
      'CR1',
      0x00,
      32,
      0x00000000,
      'Control Register 1 — Counter enable, direction, center-aligned, ARPE',
      [
        field('CKD', 8, 2, 'Clock division for dead-time/filter sampling', 'RW', [
          enumVal(0, 'DIV1', 'tDTS = tCK_INT'),
          enumVal(1, 'DIV2', 'tDTS = 2 * tCK_INT'),
          enumVal(2, 'DIV4', 'tDTS = 4 * tCK_INT'),
        ]),
        field('ARPE', 7, 1, 'Auto-reload preload enable', 'RW', EN_DIS),
        field('CMS', 5, 2, 'Center-aligned mode selection', 'RW', [
          enumVal(0, 'EDGE', 'Edge-aligned mode'),
          enumVal(1, 'CENTER1', 'Center-aligned mode 1'),
          enumVal(2, 'CENTER2', 'Center-aligned mode 2'),
          enumVal(3, 'CENTER3', 'Center-aligned mode 3'),
        ]),
        field('DIR', 4, 1, 'Counting direction', 'RW', [
          enumVal(0, 'UP', 'Upcounter'),
          enumVal(1, 'DOWN', 'Downcounter'),
        ]),
        field('OPM', 3, 1, 'One-pulse mode', 'RW', EN_DIS),
        field('URS', 2, 1, 'Update request source', 'RW'),
        field('UDIS', 1, 1, 'Update disable', 'RW'),
        field('CEN', 0, 1, 'Counter enable', 'RW', EN_DIS),
      ]
    ),
    reg(
      TIM2_BASE,
      'DIER',
      0x0c,
      32,
      0x00000000,
      'DMA/Interrupt Enable Register',
      [
        field('UDE', 8, 1, 'Update DMA request enable', 'RW', EN_DIS),
        field('TIE', 6, 1, 'Trigger interrupt enable', 'RW', EN_DIS),
        field('CC4IE', 4, 1, 'Capture/Compare 4 interrupt enable', 'RW', EN_DIS),
        field('CC3IE', 3, 1, 'Capture/Compare 3 interrupt enable', 'RW', EN_DIS),
        field('CC2IE', 2, 1, 'Capture/Compare 2 interrupt enable', 'RW', EN_DIS),
        field('CC1IE', 1, 1, 'Capture/Compare 1 interrupt enable', 'RW', EN_DIS),
        field('UIE', 0, 1, 'Update interrupt enable', 'RW', EN_DIS),
      ]
    ),
    reg(
      TIM2_BASE,
      'SR',
      0x10,
      32,
      0x00000000,
      'Status Register (write 0 to clear flags)',
      [
        field('TIF', 6, 1, 'Trigger interrupt flag', 'RW'),
        field('CC4IF', 4, 1, 'Capture/Compare 4 interrupt flag', 'RW'),
        field('CC3IF', 3, 1, 'Capture/Compare 3 interrupt flag', 'RW'),
        field('CC2IF', 2, 1, 'Capture/Compare 2 interrupt flag', 'RW'),
        field('CC1IF', 1, 1, 'Capture/Compare 1 interrupt flag', 'RW'),
        field('UIF', 0, 1, 'Update interrupt flag', 'RW'),
      ]
    ),
    reg(
      TIM2_BASE,
      'CCMR1',
      0x18,
      32,
      0x00000000,
      'Capture/Compare Mode Register 1 (Output Compare / PWM Mode CH1 & CH2)',
      [
        field('OC2CE', 15, 1, 'Output Compare 2 clear enable', 'RW'),
        field('OC2M', 12, 3, 'Output Compare 2 mode', 'RW', [
          enumVal(0, 'FROZEN', 'Frozen'),
          enumVal(1, 'ACTIVE', 'Set channel active on match'),
          enumVal(2, 'INACTIVE', 'Set channel inactive on match'),
          enumVal(3, 'TOGGLE', 'Toggle on match'),
          enumVal(6, 'PWM1', 'PWM mode 1 (active while CNT < CCR2)'),
          enumVal(7, 'PWM2', 'PWM mode 2 (inactive while CNT < CCR2)'),
        ]),
        field('OC2PE', 11, 1, 'Output Compare 2 preload enable', 'RW', EN_DIS),
        field('OC2FE', 10, 1, 'Output Compare 2 fast enable', 'RW', EN_DIS),
        field('CC2S', 8, 2, 'Capture/Compare 2 selection (00=Output)', 'RW'),
        field('OC1CE', 7, 1, 'Output Compare 1 clear enable', 'RW'),
        field('OC1M', 4, 3, 'Output Compare 1 mode', 'RW', [
          enumVal(0, 'FROZEN', 'Frozen'),
          enumVal(1, 'ACTIVE', 'Set channel active on match'),
          enumVal(2, 'INACTIVE', 'Set channel inactive on match'),
          enumVal(3, 'TOGGLE', 'Toggle on match'),
          enumVal(6, 'PWM1', 'PWM mode 1 (active while CNT < CCR1)'),
          enumVal(7, 'PWM2', 'PWM mode 2 (inactive while CNT < CCR1)'),
        ]),
        field('OC1PE', 3, 1, 'Output Compare 1 preload enable', 'RW', EN_DIS),
        field('OC1FE', 2, 1, 'Output Compare 1 fast enable', 'RW', EN_DIS),
        field('CC1S', 0, 2, 'Capture/Compare 1 selection (00=Output)', 'RW'),
      ]
    ),
    reg(
      TIM2_BASE,
      'CCER',
      0x20,
      32,
      0x00000000,
      'Capture/Compare Enable Register (CH1-CH4 output enable & polarity)',
      [
        field('CC4P', 13, 1, 'Channel 4 output polarity (0=Active High, 1=Active Low)', 'RW'),
        field('CC4E', 12, 1, 'Channel 4 output enable', 'RW', EN_DIS),
        field('CC3P', 9, 1, 'Channel 3 output polarity', 'RW'),
        field('CC3E', 8, 1, 'Channel 3 output enable', 'RW', EN_DIS),
        field('CC2P', 5, 1, 'Channel 2 output polarity', 'RW'),
        field('CC2E', 4, 1, 'Channel 2 output enable', 'RW', EN_DIS),
        field('CC1P', 1, 1, 'Channel 1 output polarity', 'RW'),
        field('CC1E', 0, 1, 'Channel 1 output enable', 'RW', EN_DIS),
      ]
    ),
    reg(
      TIM2_BASE,
      'PSC',
      0x28,
      32,
      0x00000000,
      'Prescaler Register (fCK_CNT = fCK_PSC / (PSC + 1))',
      [field('PSC', 0, 16, 'Prescaler value (0..65535)', 'RW')]
    ),
    reg(
      TIM2_BASE,
      'ARR',
      0x2c,
      32,
      0x00000000,
      'Auto-Reload Register (PWM period / counter overflow value)',
      [field('ARR', 0, 16, 'Auto-reload value (0..65535)', 'RW')]
    ),
  ],
};

// --- LQFP48 Pinout (DS5319 Table 5 verified 1..48) ---
function fn(
  name: string,
  domain: PinFunctionOption['domain'],
  peripheral?: string,
  signal?: string,
  isRemap?: boolean
): PinFunctionOption {
  return { name, domain, peripheral, signal, isRemap };
}

const stm32Pins: PinDef[] = [
  // Left side (Pins 1..12, top -> bottom)
  {
    number: 1, designator: '1', name: 'VBAT', side: 'left', indexOnSide: 0,
    defaultDomain: 'power', fixed: true, defaultFunction: 'VBAT',
    functions: [fn('VBAT', 'power')],
    electricalNote: 'Backup domain supply (1.8-3.6V; tie to VDD if no coin cell)',
  },
  {
    number: 2, designator: '2', name: 'PC13', side: 'left', indexOnSide: 1,
    defaultDomain: 'gpio', defaultFunction: 'PC13',
    functions: [
      fn('PC13', 'gpio', 'GPIOC'),
      fn('TAMPER-RTC', 'clock', 'RTC', 'TAMPER_RTC'),
    ],
    warnings: [{
      kind: 'rtc_limit',
      title: 'RTC Domain 3 mA Limit',
      detail: 'PC13/PC14/PC15 are powered through the backup power switch: max 3 mA current sink, max 2 MHz speed, do not source current to LEDs.',
    }],
    electricalNote: 'RTC backup domain (max 3 mA sink, 2 MHz)',
  },
  {
    number: 3, designator: '3', name: 'PC14', side: 'left', indexOnSide: 2,
    defaultDomain: 'clock', defaultFunction: 'OSC32_IN',
    functions: [
      fn('OSC32_IN', 'clock', 'RCC', 'OSC32_IN'),
      fn('PC14', 'gpio', 'GPIOC'),
    ],
    warnings: [{
      kind: 'rtc_limit',
      title: 'RTC Domain / LSE Crystal',
      detail: 'PC14 shares LSE 32.768 kHz input and is limited to 3 mA / 2 MHz in GPIO mode.',
    }],
    electricalNote: 'LSE 32.768 kHz input / RTC domain',
  },
  {
    number: 4, designator: '4', name: 'PC15', side: 'left', indexOnSide: 3,
    defaultDomain: 'clock', defaultFunction: 'OSC32_OUT',
    functions: [
      fn('OSC32_OUT', 'clock', 'RCC', 'OSC32_OUT'),
      fn('PC15', 'gpio', 'GPIOC'),
    ],
    warnings: [{
      kind: 'rtc_limit',
      title: 'RTC Domain / LSE Crystal',
      detail: 'PC15 shares LSE 32.768 kHz output and is limited to 3 mA / 2 MHz in GPIO mode.',
    }],
    electricalNote: 'LSE 32.768 kHz output / RTC domain',
  },
  {
    number: 5, designator: '5', name: 'PD0', side: 'left', indexOnSide: 4,
    defaultDomain: 'clock', defaultFunction: 'OSC_IN',
    functions: [
      fn('OSC_IN', 'clock', 'RCC', 'OSC_IN'),
      fn('PD0', 'gpio', 'GPIOD', undefined, true),
    ],
    warnings: [{
      kind: 'osc',
      title: 'HSE Crystal Input',
      detail: 'Repurposing PD0/OSC_IN as GPIO disables the external 8 MHz HSE crystal oscillator (required for USB 48 MHz and accurate 72 MHz PLL).',
    }],
    electricalNote: 'HSE 4-16 MHz crystal input',
  },
  {
    number: 6, designator: '6', name: 'PD1', side: 'left', indexOnSide: 5,
    defaultDomain: 'clock', defaultFunction: 'OSC_OUT',
    functions: [
      fn('OSC_OUT', 'clock', 'RCC', 'OSC_OUT'),
      fn('PD1', 'gpio', 'GPIOD', undefined, true),
    ],
    warnings: [{
      kind: 'osc',
      title: 'HSE Crystal Output',
      detail: 'Repurposing PD1/OSC_OUT as GPIO disables the external HSE crystal oscillator.',
    }],
    electricalNote: 'HSE 4-16 MHz crystal output',
  },
  {
    number: 7, designator: '7', name: 'NRST', side: 'left', indexOnSide: 6,
    defaultDomain: 'reset', fixed: true, defaultFunction: 'NRST',
    functions: [fn('NRST', 'reset')],
    electricalNote: 'Active-low external reset (internal ~40 kOhm pull-up, add 100 nF to GND)',
  },
  {
    number: 8, designator: '8', name: 'VSSA', side: 'left', indexOnSide: 7,
    defaultDomain: 'gnd', fixed: true, defaultFunction: 'VSSA',
    functions: [fn('VSSA', 'gnd')],
    electricalNote: 'Analog ground (connect directly to clean GND plane)',
  },
  {
    number: 9, designator: '9', name: 'VDDA', side: 'left', indexOnSide: 8,
    defaultDomain: 'power', fixed: true, defaultFunction: 'VDDA',
    functions: [fn('VDDA', 'power')],
    electricalNote: 'Analog power 2.0-3.6V (ferrite bead + 100 nF + 1 uF decoupling)',
  },
  {
    number: 10, designator: '10', name: 'PA0', side: 'left', indexOnSide: 9,
    defaultDomain: 'gpio', defaultFunction: 'PA0',
    functions: [
      fn('PA0', 'gpio', 'GPIOA'),
      fn('ADC12_IN0', 'analog', 'ADC1', 'ADC12_IN0'),
      fn('TIM2_CH1_ETR', 'timer', 'TIM2', 'TIM2_CH1_ETR'),
      fn('USART2_CTS', 'uart', 'USART2', 'USART2_CTS'),
      fn('WKUP', 'boot', 'PWR', 'WKUP'),
    ],
  },
  {
    number: 11, designator: '11', name: 'PA1', side: 'left', indexOnSide: 10,
    defaultDomain: 'gpio', defaultFunction: 'PA1',
    functions: [
      fn('PA1', 'gpio', 'GPIOA'),
      fn('ADC12_IN1', 'analog', 'ADC1', 'ADC12_IN1'),
      fn('TIM2_CH2', 'timer', 'TIM2', 'TIM2_CH2'),
      fn('USART2_RTS', 'uart', 'USART2', 'USART2_RTS'),
    ],
  },
  {
    number: 12, designator: '12', name: 'PA2', side: 'left', indexOnSide: 11,
    defaultDomain: 'gpio', defaultFunction: 'PA2',
    functions: [
      fn('PA2', 'gpio', 'GPIOA'),
      fn('USART2_TX', 'uart', 'USART2', 'USART2_TX'),
      fn('ADC12_IN2', 'analog', 'ADC1', 'ADC12_IN2'),
      fn('TIM2_CH3', 'timer', 'TIM2', 'TIM2_CH3'),
    ],
  },

  // Bottom side (Pins 13..24, left -> right)
  {
    number: 13, designator: '13', name: 'PA3', side: 'bottom', indexOnSide: 0,
    defaultDomain: 'gpio', defaultFunction: 'PA3',
    functions: [
      fn('PA3', 'gpio', 'GPIOA'),
      fn('USART2_RX', 'uart', 'USART2', 'USART2_RX'),
      fn('ADC12_IN3', 'analog', 'ADC1', 'ADC12_IN3'),
      fn('TIM2_CH4', 'timer', 'TIM2', 'TIM2_CH4'),
    ],
  },
  {
    number: 14, designator: '14', name: 'PA4', side: 'bottom', indexOnSide: 1,
    defaultDomain: 'gpio', defaultFunction: 'PA4',
    functions: [
      fn('PA4', 'gpio', 'GPIOA'),
      fn('SPI1_NSS', 'spi', 'SPI1', 'SPI1_NSS'),
      fn('ADC12_IN4', 'analog', 'ADC1', 'ADC12_IN4'),
      fn('USART2_CK', 'uart', 'USART2', 'USART2_CK'),
    ],
  },
  {
    number: 15, designator: '15', name: 'PA5', side: 'bottom', indexOnSide: 2,
    defaultDomain: 'gpio', defaultFunction: 'PA5',
    functions: [
      fn('PA5', 'gpio', 'GPIOA'),
      fn('SPI1_SCK', 'spi', 'SPI1', 'SPI1_SCK'),
      fn('ADC12_IN5', 'analog', 'ADC1', 'ADC12_IN5'),
    ],
  },
  {
    number: 16, designator: '16', name: 'PA6', side: 'bottom', indexOnSide: 3,
    defaultDomain: 'gpio', defaultFunction: 'PA6',
    functions: [
      fn('PA6', 'gpio', 'GPIOA'),
      fn('SPI1_MISO', 'spi', 'SPI1', 'SPI1_MISO'),
      fn('ADC12_IN6', 'analog', 'ADC1', 'ADC12_IN6'),
      fn('TIM3_CH1', 'timer', 'TIM3', 'TIM3_CH1'),
    ],
  },
  {
    number: 17, designator: '17', name: 'PA7', side: 'bottom', indexOnSide: 4,
    defaultDomain: 'gpio', defaultFunction: 'PA7',
    functions: [
      fn('PA7', 'gpio', 'GPIOA'),
      fn('SPI1_MOSI', 'spi', 'SPI1', 'SPI1_MOSI'),
      fn('ADC12_IN7', 'analog', 'ADC1', 'ADC12_IN7'),
      fn('TIM3_CH2', 'timer', 'TIM3', 'TIM3_CH2'),
    ],
  },
  {
    number: 18, designator: '18', name: 'PB0', side: 'bottom', indexOnSide: 5,
    defaultDomain: 'gpio', defaultFunction: 'PB0',
    functions: [
      fn('PB0', 'gpio', 'GPIOB'),
      fn('ADC12_IN8', 'analog', 'ADC1', 'ADC12_IN8'),
      fn('TIM3_CH3', 'timer', 'TIM3', 'TIM3_CH3'),
      fn('TIM1_CH2N', 'timer', 'TIM1', 'TIM1_CH2N', true),
    ],
  },
  {
    number: 19, designator: '19', name: 'PB1', side: 'bottom', indexOnSide: 6,
    defaultDomain: 'gpio', defaultFunction: 'PB1',
    functions: [
      fn('PB1', 'gpio', 'GPIOB'),
      fn('ADC12_IN9', 'analog', 'ADC1', 'ADC12_IN9'),
      fn('TIM3_CH4', 'timer', 'TIM3', 'TIM3_CH4'),
      fn('TIM1_CH3N', 'timer', 'TIM1', 'TIM1_CH3N', true),
    ],
  },
  {
    number: 20, designator: '20', name: 'PB2', side: 'bottom', indexOnSide: 7,
    defaultDomain: 'boot', fiveVoltTolerant: true, defaultFunction: 'BOOT1',
    functions: [
      fn('BOOT1', 'boot', 'BOOT'),
      fn('PB2', 'gpio', 'GPIOB'),
    ],
    warnings: [{
      kind: 'strapping',
      title: 'BOOT1 Strapping Pin',
      detail: 'PB2/BOOT1 is sampled on reset when BOOT0=1 (0=System Memory UART Bootloader, 1=Embedded SRAM). Use a 10 kOhm pull-down if repurposed.',
    }],
    electricalNote: '5V-tolerant; BOOT1 sampled on reset',
  },
  {
    number: 21, designator: '21', name: 'PB10', side: 'bottom', indexOnSide: 8,
    defaultDomain: 'gpio', fiveVoltTolerant: true, defaultFunction: 'PB10',
    functions: [
      fn('PB10', 'gpio', 'GPIOB'),
      fn('I2C2_SCL', 'i2c', 'I2C2', 'I2C2_SCL'),
      fn('USART3_TX', 'uart', 'USART3', 'USART3_TX'),
      fn('TIM2_CH3', 'timer', 'TIM2', 'TIM2_CH3', true),
    ],
  },
  {
    number: 22, designator: '22', name: 'PB11', side: 'bottom', indexOnSide: 9,
    defaultDomain: 'gpio', fiveVoltTolerant: true, defaultFunction: 'PB11',
    functions: [
      fn('PB11', 'gpio', 'GPIOB'),
      fn('I2C2_SDA', 'i2c', 'I2C2', 'I2C2_SDA'),
      fn('USART3_RX', 'uart', 'USART3', 'USART3_RX'),
      fn('TIM2_CH4', 'timer', 'TIM2', 'TIM2_CH4', true),
    ],
  },
  {
    number: 23, designator: '23', name: 'VSS_1', side: 'bottom', indexOnSide: 10,
    defaultDomain: 'gnd', fixed: true, defaultFunction: 'VSS_1',
    functions: [fn('VSS_1', 'gnd')],
    electricalNote: 'Digital ground',
  },
  {
    number: 24, designator: '24', name: 'VDD_1', side: 'bottom', indexOnSide: 11,
    defaultDomain: 'power', fixed: true, defaultFunction: 'VDD_1',
    functions: [fn('VDD_1', 'power')],
    electricalNote: 'Digital power 2.0-3.6V (100 nF decoupling cap close to pin)',
  },

  // Right side (Pins 25..36, bottom -> top)
  {
    number: 25, designator: '25', name: 'PB12', side: 'right', indexOnSide: 0,
    defaultDomain: 'gpio', fiveVoltTolerant: true, defaultFunction: 'PB12',
    functions: [
      fn('PB12', 'gpio', 'GPIOB'),
      fn('SPI2_NSS', 'spi', 'SPI2', 'SPI2_NSS'),
      fn('I2C2_SMBA', 'i2c', 'I2C2', 'I2C2_SMBA'),
      fn('USART3_CK', 'uart', 'USART3', 'USART3_CK'),
      fn('TIM1_BKIN', 'timer', 'TIM1', 'TIM1_BKIN'),
    ],
  },
  {
    number: 26, designator: '26', name: 'PB13', side: 'right', indexOnSide: 1,
    defaultDomain: 'gpio', fiveVoltTolerant: true, defaultFunction: 'PB13',
    functions: [
      fn('PB13', 'gpio', 'GPIOB'),
      fn('SPI2_SCK', 'spi', 'SPI2', 'SPI2_SCK'),
      fn('USART3_CTS', 'uart', 'USART3', 'USART3_CTS'),
      fn('TIM1_CH1N', 'timer', 'TIM1', 'TIM1_CH1N'),
    ],
  },
  {
    number: 27, designator: '27', name: 'PB14', side: 'right', indexOnSide: 2,
    defaultDomain: 'gpio', fiveVoltTolerant: true, defaultFunction: 'PB14',
    functions: [
      fn('PB14', 'gpio', 'GPIOB'),
      fn('SPI2_MISO', 'spi', 'SPI2', 'SPI2_MISO'),
      fn('USART3_RTS', 'uart', 'USART3', 'USART3_RTS'),
      fn('TIM1_CH2N', 'timer', 'TIM1', 'TIM1_CH2N'),
    ],
  },
  {
    number: 28, designator: '28', name: 'PB15', side: 'right', indexOnSide: 3,
    defaultDomain: 'gpio', fiveVoltTolerant: true, defaultFunction: 'PB15',
    functions: [
      fn('PB15', 'gpio', 'GPIOB'),
      fn('SPI2_MOSI', 'spi', 'SPI2', 'SPI2_MOSI'),
      fn('TIM1_CH3N', 'timer', 'TIM1', 'TIM1_CH3N'),
    ],
  },
  {
    number: 29, designator: '29', name: 'PA8', side: 'right', indexOnSide: 4,
    defaultDomain: 'gpio', fiveVoltTolerant: true, defaultFunction: 'PA8',
    functions: [
      fn('PA8', 'gpio', 'GPIOA'),
      fn('TIM1_CH1', 'timer', 'TIM1', 'TIM1_CH1'),
      fn('USART1_CK', 'uart', 'USART1', 'USART1_CK'),
      fn('MCO', 'clock', 'RCC', 'MCO'),
    ],
  },
  {
    number: 30, designator: '30', name: 'PA9', side: 'right', indexOnSide: 5,
    defaultDomain: 'gpio', fiveVoltTolerant: true, defaultFunction: 'PA9',
    functions: [
      fn('PA9', 'gpio', 'GPIOA'),
      fn('USART1_TX', 'uart', 'USART1', 'USART1_TX'),
      fn('TIM1_CH2', 'timer', 'TIM1', 'TIM1_CH2'),
    ],
  },
  {
    number: 31, designator: '31', name: 'PA10', side: 'right', indexOnSide: 6,
    defaultDomain: 'gpio', fiveVoltTolerant: true, defaultFunction: 'PA10',
    functions: [
      fn('PA10', 'gpio', 'GPIOA'),
      fn('USART1_RX', 'uart', 'USART1', 'USART1_RX'),
      fn('TIM1_CH3', 'timer', 'TIM1', 'TIM1_CH3'),
    ],
  },
  {
    number: 32, designator: '32', name: 'PA11', side: 'right', indexOnSide: 7,
    defaultDomain: 'gpio', fiveVoltTolerant: true, defaultFunction: 'PA11',
    functions: [
      fn('PA11', 'gpio', 'GPIOA'),
      fn('USBDM', 'usb', 'USB', 'USB_DM'),
      fn('CAN_RX', 'can', 'CAN', 'CAN_RX'),
      fn('USART1_CTS', 'uart', 'USART1', 'USART1_CTS'),
      fn('TIM1_CH4', 'timer', 'TIM1', 'TIM1_CH4'),
    ],
  },
  {
    number: 33, designator: '33', name: 'PA12', side: 'right', indexOnSide: 8,
    defaultDomain: 'gpio', fiveVoltTolerant: true, defaultFunction: 'PA12',
    functions: [
      fn('PA12', 'gpio', 'GPIOA'),
      fn('USBDP', 'usb', 'USB', 'USB_DP'),
      fn('CAN_TX', 'can', 'CAN', 'CAN_TX'),
      fn('USART1_RTS', 'uart', 'USART1', 'USART1_RTS'),
      fn('TIM1_ETR', 'timer', 'TIM1', 'TIM1_ETR'),
    ],
  },
  {
    number: 34, designator: '34', name: 'PA13', side: 'right', indexOnSide: 9,
    defaultDomain: 'debug', fiveVoltTolerant: true, defaultFunction: 'SWDIO',
    functions: [
      fn('SWDIO', 'debug', 'SYS', 'SWDIO'),
      fn('PA13', 'gpio', 'GPIOA'),
    ],
    warnings: [{
      kind: 'debug',
      title: 'SWD Debug Data (SWDIO)',
      detail: 'Reassigning PA13 disables ST-Link / J-Link SWD flashing and live debugging unless recovered under hardware NRST.',
    }],
    electricalNote: '5V-tolerant; SWDIO / JTMS (internal pull-up at reset)',
  },
  {
    number: 35, designator: '35', name: 'VSS_2', side: 'right', indexOnSide: 10,
    defaultDomain: 'gnd', fixed: true, defaultFunction: 'VSS_2',
    functions: [fn('VSS_2', 'gnd')],
  },
  {
    number: 36, designator: '36', name: 'VDD_2', side: 'right', indexOnSide: 11,
    defaultDomain: 'power', fixed: true, defaultFunction: 'VDD_2',
    functions: [fn('VDD_2', 'power')],
    electricalNote: 'Digital power 2.0-3.6V (100 nF decoupling)',
  },

  // Top side (Pins 37..48, right -> left)
  {
    number: 37, designator: '37', name: 'PA14', side: 'top', indexOnSide: 0,
    defaultDomain: 'debug', fiveVoltTolerant: true, defaultFunction: 'SWCLK',
    functions: [
      fn('SWCLK', 'debug', 'SYS', 'SWCLK'),
      fn('PA14', 'gpio', 'GPIOA'),
    ],
    warnings: [{
      kind: 'debug',
      title: 'SWD Debug Clock (SWCLK)',
      detail: 'Reassigning PA14 disables SWD debugging and flashing until NRST hold or BOOT0 recovery.',
    }],
    electricalNote: '5V-tolerant; SWCLK / JTCK (internal pull-down at reset)',
  },
  {
    number: 38, designator: '38', name: 'PA15', side: 'top', indexOnSide: 1,
    defaultDomain: 'debug', fiveVoltTolerant: true, defaultFunction: 'JTDI',
    functions: [
      fn('JTDI', 'debug', 'SYS', 'JTDI'),
      fn('PA15', 'gpio', 'GPIOA'),
      fn('SPI1_NSS', 'spi', 'SPI1', 'SPI1_NSS', true),
      fn('TIM2_CH1_ETR', 'timer', 'TIM2', 'TIM2_CH1_ETR', true),
    ],
    warnings: [{
      kind: 'debug',
      title: 'JTAG JTDI Pin',
      detail: 'PA15 defaults to JTAG JTDI after reset; requires AFIO_MAPR SWJ_CFG = 010 (JTAG disabled, SWD enabled) to use as GPIO/AF.',
    }],
  },
  {
    number: 39, designator: '39', name: 'PB3', side: 'top', indexOnSide: 2,
    defaultDomain: 'debug', fiveVoltTolerant: true, defaultFunction: 'JTDO',
    functions: [
      fn('JTDO', 'debug', 'SYS', 'JTDO'),
      fn('TRACESWO', 'debug', 'SYS', 'TRACESWO'),
      fn('PB3', 'gpio', 'GPIOB'),
      fn('SPI1_SCK', 'spi', 'SPI1', 'SPI1_SCK', true),
      fn('TIM2_CH2', 'timer', 'TIM2', 'TIM2_CH2', true),
    ],
    warnings: [{
      kind: 'debug',
      title: 'JTAG JTDO / SWO Trace',
      detail: 'PB3 defaults to JTDO/SWO after reset; disable JTAG via AFIO_MAPR SWJ_CFG to free as GPIO or remapped SPI1_SCK.',
    }],
  },
  {
    number: 40, designator: '40', name: 'PB4', side: 'top', indexOnSide: 3,
    defaultDomain: 'debug', fiveVoltTolerant: true, defaultFunction: 'NJTRST',
    functions: [
      fn('NJTRST', 'debug', 'SYS', 'NJTRST'),
      fn('PB4', 'gpio', 'GPIOB'),
      fn('SPI1_MISO', 'spi', 'SPI1', 'SPI1_MISO', true),
      fn('TIM3_CH1', 'timer', 'TIM3', 'TIM3_CH1', true),
    ],
    warnings: [{
      kind: 'debug',
      title: 'JTAG NJTRST Pin',
      detail: 'PB4 defaults to JTAG NJTRST after reset; configure AFIO_MAPR SWJ_CFG before GPIO/AF use.',
    }],
  },
  {
    number: 41, designator: '41', name: 'PB5', side: 'top', indexOnSide: 4,
    defaultDomain: 'gpio', defaultFunction: 'PB5',
    functions: [
      fn('PB5', 'gpio', 'GPIOB'),
      fn('I2C1_SMBA', 'i2c', 'I2C1', 'I2C1_SMBA'),
      fn('SPI1_MOSI', 'spi', 'SPI1', 'SPI1_MOSI', true),
      fn('TIM3_CH2', 'timer', 'TIM3', 'TIM3_CH2', true),
    ],
  },
  {
    number: 42, designator: '42', name: 'PB6', side: 'top', indexOnSide: 5,
    defaultDomain: 'gpio', fiveVoltTolerant: true, defaultFunction: 'PB6',
    functions: [
      fn('PB6', 'gpio', 'GPIOB'),
      fn('I2C1_SCL', 'i2c', 'I2C1', 'I2C1_SCL'),
      fn('TIM4_CH1', 'timer', 'TIM4', 'TIM4_CH1'),
      fn('USART1_TX', 'uart', 'USART1', 'USART1_TX', true),
    ],
  },
  {
    number: 43, designator: '43', name: 'PB7', side: 'top', indexOnSide: 6,
    defaultDomain: 'gpio', fiveVoltTolerant: true, defaultFunction: 'PB7',
    functions: [
      fn('PB7', 'gpio', 'GPIOB'),
      fn('I2C1_SDA', 'i2c', 'I2C1', 'I2C1_SDA'),
      fn('TIM4_CH2', 'timer', 'TIM4', 'TIM4_CH2'),
      fn('USART1_RX', 'uart', 'USART1', 'USART1_RX', true),
    ],
  },
  {
    number: 44, designator: '44', name: 'BOOT0', side: 'top', indexOnSide: 7,
    defaultDomain: 'boot', fixed: true, defaultFunction: 'BOOT0',
    functions: [fn('BOOT0', 'boot', 'BOOT')],
    warnings: [{
      kind: 'strapping',
      title: 'BOOT0 Mode Select',
      detail: 'BOOT0=0 boots from Main Flash; BOOT0=1 + BOOT1=0 enters ROM UART bootloader. Always tie via 10 kOhm pull-down for normal operation.',
    }],
    electricalNote: 'Boot mode select (tie to GND via 10 kOhm for Flash boot)',
  },
  {
    number: 45, designator: '45', name: 'PB8', side: 'top', indexOnSide: 8,
    defaultDomain: 'gpio', fiveVoltTolerant: true, defaultFunction: 'PB8',
    functions: [
      fn('PB8', 'gpio', 'GPIOB'),
      fn('TIM4_CH3', 'timer', 'TIM4', 'TIM4_CH3'),
      fn('I2C1_SCL', 'i2c', 'I2C1', 'I2C1_SCL', true),
      fn('CAN_RX', 'can', 'CAN', 'CAN_RX', true),
    ],
  },
  {
    number: 46, designator: '46', name: 'PB9', side: 'top', indexOnSide: 9,
    defaultDomain: 'gpio', fiveVoltTolerant: true, defaultFunction: 'PB9',
    functions: [
      fn('PB9', 'gpio', 'GPIOB'),
      fn('TIM4_CH4', 'timer', 'TIM4', 'TIM4_CH4'),
      fn('I2C1_SDA', 'i2c', 'I2C1', 'I2C1_SDA', true),
      fn('CAN_TX', 'can', 'CAN', 'CAN_TX', true),
    ],
  },
  {
    number: 47, designator: '47', name: 'VSS_3', side: 'top', indexOnSide: 10,
    defaultDomain: 'gnd', fixed: true, defaultFunction: 'VSS_3',
    functions: [fn('VSS_3', 'gnd')],
  },
  {
    number: 48, designator: '48', name: 'VDD_3', side: 'top', indexOnSide: 11,
    defaultDomain: 'power', fixed: true, defaultFunction: 'VDD_3',
    functions: [fn('VDD_3', 'power')],
    electricalNote: 'Digital power 2.0-3.6V (100 nF decoupling)',
  },
];

export const STM32F103C8T6: ChipDefinition = {
  id: 'stm32f103c8t6',
  name: 'STM32F103C8T6',
  vendor: 'STMicroelectronics',
  architecture: 'ARM Cortex-M3 @ 72 MHz',
  busType: 'MMIO',
  defaultBitWidth: 32,
  description:
    'Medium-density performance line ARM Cortex-M3 MCU (64 KB Flash, 20 KB SRAM, LQFP48).',
  datasheetRef: 'ST RM0008 / DS5319',
  source: 'builtin',
  peripherals: [
    rccPeripheral,
    gpioaPeripheral,
    gpiobPeripheral,
    gpiocPeripheral,
    usart1Peripheral,
    spi1Peripheral,
    i2c1Peripheral,
    tim2Peripheral,
  ],
  packageSpec: {
    type: 'LQFP48',
    label: 'LQFP-48 (7×7 mm)',
    pinCount: 48,
    pins: stm32Pins,
  },
  exampleAssignments: {
    2: { pinNumber: 2, selectedFunction: 'PC13', netLabel: 'LED_STATUS_N', note: 'Active-low status LED (<2mA)' },
    10: { pinNumber: 10, selectedFunction: 'ADC12_IN0', netLabel: 'ADC_VBAT_SENSE' },
    11: { pinNumber: 11, selectedFunction: 'TIM2_CH2', netLabel: 'PWM_FAN_CTRL' },
    14: { pinNumber: 14, selectedFunction: 'SPI1_NSS', netLabel: 'FLASH_CS_N' },
    15: { pinNumber: 15, selectedFunction: 'SPI1_SCK', netLabel: 'FLASH_SCK' },
    16: { pinNumber: 16, selectedFunction: 'SPI1_MISO', netLabel: 'FLASH_MISO' },
    17: { pinNumber: 17, selectedFunction: 'SPI1_MOSI', netLabel: 'FLASH_MOSI' },
    30: { pinNumber: 30, selectedFunction: 'USART1_TX', netLabel: 'UART_DBG_TX' },
    31: { pinNumber: 31, selectedFunction: 'USART1_RX', netLabel: 'UART_DBG_RX' },
    34: { pinNumber: 34, selectedFunction: 'SWDIO', netLabel: 'SWD_IO' },
    37: { pinNumber: 37, selectedFunction: 'SWCLK', netLabel: 'SWD_CLK' },
    42: { pinNumber: 42, selectedFunction: 'I2C1_SCL', netLabel: 'SENS_I2C_SCL', note: '4.7k pull-up to 3V3' },
    43: { pinNumber: 43, selectedFunction: 'I2C1_SDA', netLabel: 'SENS_I2C_SDA', note: '4.7k pull-up to 3V3' },
  },
};
