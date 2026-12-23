import type { Locale } from './translations';

/**
 * Exact-match Chinese translations for all built-in datasheet-verified hardware
 * descriptions, enum meanings, pin electrical notes, warning tags, and sample SVD strings.
 */
const HW_ZH_MAP: Record<string, string> = {
  // === Common Enums ===
  Disabled: '禁用',
  Enabled: '使能',
  'Not ready': '未就绪',
  'Ready / locked': '已就绪 / 已锁定',
  'Input mode (reset state)': '输入模式（复位默认）',
  'Output mode, max speed 10 MHz': '输出模式，最大速度 10 MHz',
  'Output mode, max speed 2 MHz': '输出模式，最大速度 2 MHz',
  'Output mode, max speed 50 MHz': '输出模式，最大速度 50 MHz',
  'In: Analog | Out: General-purpose Push-Pull': '输入：模拟模式 | 输出：通用推挽',
  'In: Floating (reset) | Out: General-purpose Open-Drain':
    '输入：浮空输入（复位默认）| 输出：通用开漏',
  'In: Pull-Up/Pull-Down | Out: Alternate-Function Push-Pull':
    '输入：上拉/下拉输入 | 输出：复用功能推挽',
  'In: Reserved | Out: Alternate-Function Open-Drain':
    '输入：保留 | 输出：复用功能开漏',

  // === Chip Descriptions & Architectures ===
  'Medium-density performance line ARM Cortex-M3 MCU (64 KB Flash, 20 KB SRAM, LQFP48).':
    '中容量增强型 ARM Cortex-M3 微控制器（64 KB Flash、20 KB SRAM、LQFP48 封装）。',
  '2.4 GHz Wi-Fi & Bluetooth 5 (LE) RISC-V MCU in QFN-32 (5×5 mm) with exposed GND thermal pad.':
    '集成 2.4 GHz Wi-Fi 与低功耗蓝牙 5 (BLE) 的 RISC-V 微控制器，QFN-32 (5×5 mm) 带中心接地散热焊盘。',
  '26V bidirectional high-side current shunt & power monitor with 12-bit ADC and I2C interface (SOIC-8).':
    '26V 双向高边电流分流与功率监测芯片，内置 12 位 ADC 与 I2C 接口（SOIC-8 封装）。',
  'Integrated 3-axis gyroscope and 3-axis accelerometer with DMP and 16-bit ADCs in QFN-24 (4×4 mm).':
    '集成三轴陀螺仪、三轴加速度计、DMP 与 16 位 ADC 的六轴惯性测量单元，QFN-24 (4×4 mm) 封装。',
  'Zero-Drift Bidirectional Current/Power Monitor (I2C)':
    '零漂移双向电流/功率监测器 (I2C)',
  '6-Axis MEMS MotionTracking IMU (I2C)': '六轴 MEMS 运动传感 IMU (I2C)',

  // === STM32F103C8T6 Peripherals & Registers ===
  'Reset and Clock Control (AHB/APB1/APB2 clock tree & PLL)':
    '复位与时钟控制（AHB/APB1/APB2 时钟树与 PLL 倍频器）',
  'Clock Control Register — HSI, HSE, CSS, and Main PLL enable/ready status':
    '时钟控制寄存器 — HSI、HSE、时钟安全系统 (CSS) 与主 PLL 使能/就绪状态',
  'PLL clock ready flag': 'PLL 时钟就绪标志',
  'PLL enable': 'PLL 使能',
  'Clock security system enable': '时钟安全系统 (CSS) 使能',
  'External high-speed clock bypass': '外部高速时钟 (HSE) 旁路',
  'HSE crystal oscillator not bypassed': '不旁路 HSE 外部晶振',
  'HSE bypassed with external clock': '使用外部时钟信号旁路 HSE 晶振',
  'External high-speed clock ready flag': '外部高速时钟 (HSE) 就绪标志',
  'HSE clock enable (4-16 MHz crystal)': '外部高速时钟 HSE 使能（4-16 MHz 晶振）',
  'Internal 8 MHz clock factory calibration value': '内部 8 MHz RC 时钟出厂校准值',
  'Internal 8 MHz clock trimming (reset = 16)': '内部 8 MHz RC 时钟微调值（复位值 = 16）',
  'Internal high-speed clock ready flag': '内部高速时钟 (HSI) 就绪标志',
  'Internal 8 MHz RC oscillator enable': '内部 8 MHz RC 振荡器使能',

  'Clock Configuration Register — SYSCLK source, AHB/APB prescalers, PLL multiplier':
    '时钟配置寄存器 — SYSCLK 时钟源、AHB/APB 分频系数与 PLL 倍频系数',
  'Microcontroller clock output (PA8)': '微控制器时钟输出 (PA8 引脚)',
  'No clock output': '无时钟输出',
  'System clock (SYSCLK) selected': '输出系统时钟 (SYSCLK)',
  'HSI clock selected': '输出内部 HSI 时钟',
  'HSE clock selected': '输出外部 HSE 时钟',
  'PLL clock divided by 2': '输出 PLL 时钟 2 分频',
  'USB prescaler (must yield 48 MHz)': 'USB 预分频器（输出必须为 48 MHz）',
  'PLL clock divided by 1.5 (for 72 MHz PLL)': 'PLL 时钟 1.5 分频（适用于 72 MHz PLL）',
  'PLL clock not divided (for 48 MHz PLL)': 'PLL 时钟不分频（适用于 48 MHz PLL）',
  'PLL multiplication factor (max 72 MHz)': 'PLL 倍频系数（最高 72 MHz）',
  'PLL input clock x2': 'PLL 输入时钟 ×2',
  'PLL input clock x3': 'PLL 输入时钟 ×3',
  'PLL input clock x4': 'PLL 输入时钟 ×4',
  'PLL input clock x5': 'PLL 输入时钟 ×5',
  'PLL input clock x6': 'PLL 输入时钟 ×6',
  'PLL input clock x7': 'PLL 输入时钟 ×7',
  'PLL input clock x8': 'PLL 输入时钟 ×8',
  'PLL input clock x9 (8 MHz HSE -> 72 MHz)': 'PLL 输入时钟 ×9（8 MHz HSE → 72 MHz）',
  'PLL input clock x10': 'PLL 输入时钟 ×10',
  'PLL input clock x11': 'PLL 输入时钟 ×11',
  'PLL input clock x12': 'PLL 输入时钟 ×12',
  'PLL input clock x13': 'PLL 输入时钟 ×13',
  'PLL input clock x14': 'PLL 输入时钟 ×14',
  'PLL input clock x15': 'PLL 输入时钟 ×15',
  'PLL input clock x16': 'PLL 输入时钟 ×16',
  'HSE divider for PLL entry': 'HSE 进入 PLL 前的分频器',
  'HSE clock not divided': 'HSE 不分频',
  'HSE clock divided by 2': 'HSE 2 分频',
  'PLL entry clock source': 'PLL 输入时钟源选择',
  'HSI oscillator clock / 2': '内部 HSI 振荡器 2 分频',
  'HSE oscillator clock selected': '选择外部 HSE 振荡器时钟',
  'ADC prescaler (must not exceed 14 MHz)': 'ADC 预分频器（不得超过 14 MHz）',
  'PCLK2 divided by 2': 'PCLK2 2 分频',
  'PCLK2 divided by 4': 'PCLK2 4 分频',
  'PCLK2 divided by 6 (72 MHz -> 12 MHz)': 'PCLK2 6 分频（72 MHz → 12 MHz）',
  'PCLK2 divided by 8': 'PCLK2 8 分频',
  'APB high-speed prescaler (APB2, max 72 MHz)': 'APB2 高速总线预分频（最高 72 MHz）',
  'HCLK not divided': 'HCLK 不分频',
  'HCLK divided by 2': 'HCLK 2 分频',
  'HCLK divided by 4': 'HCLK 4 分频',
  'HCLK divided by 8': 'HCLK 8 分频',
  'HCLK divided by 16': 'HCLK 16 分频',
  'APB low-speed prescaler (APB1, max 36 MHz)': 'APB1 低速总线预分频（最高 36 MHz）',
  'HCLK divided by 2 (required at 72 MHz)': 'HCLK 2 分频（72 MHz 主频下必选）',
  'AHB prescaler': 'AHB 总线预分频系数',
  'SYSCLK not divided': 'SYSCLK 不分频',
  'SYSCLK divided by 2': 'SYSCLK 2 分频',
  'SYSCLK divided by 4': 'SYSCLK 4 分频',
  'SYSCLK divided by 8': 'SYSCLK 8 分频',
  'SYSCLK divided by 16': 'SYSCLK 16 分频',
  'SYSCLK divided by 64': 'SYSCLK 64 分频',
  'SYSCLK divided by 128': 'SYSCLK 128 分频',
  'SYSCLK divided by 256': 'SYSCLK 256 分频',
  'SYSCLK divided by 512': 'SYSCLK 512 分频',
  'System clock switch status (read-only)': '系统时钟切换状态（只读）',
  'HSI oscillator used as system clock': '当前使用 HSI 作为系统时钟',
  'HSE oscillator used as system clock': '当前使用 HSE 作为系统时钟',
  'PLL used as system clock': '当前使用 PLL 作为系统时钟',
  'System clock switch': '系统时钟源切换',
  'Select HSI as system clock': '选择 HSI 作为系统时钟',
  'Select HSE as system clock': '选择 HSE 作为系统时钟',
  'Select PLL as system clock': '选择 PLL 作为系统时钟',

  'APB2 Peripheral Clock Enable Register (GPIOA-D, AFIO, ADC1/2, TIM1, SPI1, USART1)':
    'APB2 外设时钟使能寄存器（GPIOA-D、AFIO、ADC1/2、TIM1、SPI1、USART1）',
  'USART1 clock enable': 'USART1 时钟使能',
  'SPI1 clock enable': 'SPI1 时钟使能',
  'TIM1 timer clock enable': 'TIM1 高级定时器时钟使能',
  'ADC2 interface clock enable': 'ADC2 接口时钟使能',
  'ADC1 interface clock enable': 'ADC1 接口时钟使能',
  'I/O port D clock enable': 'GPIOD 端口时钟使能',
  'I/O port C clock enable': 'GPIOC 端口时钟使能',
  'I/O port B clock enable': 'GPIOB 端口时钟使能',
  'I/O port A clock enable': 'GPIOA 端口时钟使能',
  'Alternate function I/O clock enable': 'AFIO 复用功能 I/O 时钟使能',

  'APB1 Peripheral Clock Enable Register (TIM2-4, SPI2, USART2/3, I2C1/2, USB, CAN, PWR)':
    'APB1 外设时钟使能寄存器（TIM2-4、SPI2、USART2/3、I2C1/2、USB、CAN、PWR）',
  'Power interface clock enable': '电源接口 (PWR) 时钟使能',
  'Backup interface clock enable': '备份接口 (BKP) 时钟使能',
  'CAN clock enable': 'CAN 控制器时钟使能',
  'USB clock enable': 'USB 外设时钟使能',
  'I2C2 clock enable': 'I2C2 时钟使能',
  'I2C1 clock enable': 'I2C1 时钟使能',
  'USART3 clock enable': 'USART3 时钟使能',
  'USART2 clock enable': 'USART2 时钟使能',
  'SPI2 clock enable': 'SPI2 时钟使能',
  'Window watchdog clock enable': '窗口看门狗 (WWDG) 时钟使能',
  'TIM4 timer clock enable': 'TIM4 定时器时钟使能',
  'TIM3 timer clock enable': 'TIM3 定时器时钟使能',
  'TIM2 timer clock enable': 'TIM2 定时器时钟使能',

  'General-Purpose I/O Port A': '通用输入/输出端口 A (GPIOA)',
  'General-Purpose I/O Port B (derived from GPIOA layout)':
    '通用输入/输出端口 B (GPIOB，继承 GPIOA 寄存器布局)',
  'General-Purpose I/O Port C (PC13-PC15 available on LQFP48)':
    '通用输入/输出端口 C (GPIOC，LQFP48 封装引出 PC13-PC15)',
  'Port Configuration Register Low (pins 0..7)': '端口配置低寄存器（引脚 0..7）',
  'Port Configuration Register High (pins 8..15)': '端口配置高寄存器（引脚 8..15）',
  'Port Input Data Register (read-only sampled logic levels)':
    '端口输入数据寄存器（只读采样电平）',
  'Port Output Data Register (also selects Pull-Up/Down when input PU/PD)':
    '端口输出数据寄存器（输入上下拉模式下同时控制上拉/下拉选择）',
  'Port Bit Set/Reset Register (atomic set [15:0] and reset [31:16], write-only)':
    '端口位设置/清除寄存器（[15:0] 原子置位，[31:16] 原子清零，只写）',
  'Port Configuration Lock Register': '端口配置锁定寄存器',
  'Lock key active flag (requires 1-0-1 sequence)': '锁键激活标志（需按 1-0-1 时序写入）',

  'Universal Synchronous/Asynchronous Receiver Transmitter 1 (APB2, up to 4.5 Mbps)':
    '通用同步/异步收发器 1 (USART1，挂载 APB2，最高 4.5 Mbps)',
  'Status Register — TXE/TC/RXNE/IDLE/Error flags':
    '状态寄存器 — TXE / TC / RXNE / IDLE 及错误标志',
  'CTS toggle flag': 'CTS 硬件流控翻转标志',
  'LIN break detection flag': 'LIN 断开帧检测标志',
  'Transmit data register empty (reset = 1)': '发送数据寄存器空标志（复位 = 1）',
  'Transmission complete (reset = 1)': '发送完成标志（复位 = 1）',
  'Read data register not empty': '接收数据寄存器非空标志',
  'IDLE line detected': '总线空闲 (IDLE) 检测标志',
  'Overrun error': '过载溢出错误 (ORE)',
  'Noise error flag': '噪声错误标志 (NE)',
  'Framing error': '帧格式错误 (FE)',
  'Parity error': '奇偶校验错误 (PE)',
  'Data Register (TX write / RX read, 8 or 9 data bits)':
    '数据寄存器（写为发送 / 读为接收，8 位或 9 位数据）',
  'Transmit / Receive data value': '发送 / 接收数据值',
  'Baud Rate Register (fPCLK2 / (16 * USARTDIV), e.g. 0x0271 = 115200 @ 72 MHz)':
    '波特率寄存器（fPCLK2 / (16 × USARTDIV)，例：72 MHz 下 115200 bps = 0x0271）',
  'Mantissa part of USARTDIV': 'USARTDIV 整数分频部分',
  'Fractional part of USARTDIV (in 1/16ths)': 'USARTDIV 小数部分（步进 1/16）',
  'Control Register 1 — UE, word length, parity, interrupts, TE/RE':
    '控制寄存器 1 — 外设使能、字长、校验、中断与收发使能',
  'USART enable': 'USART 外设使能',
  'Word length': '数据字长',
  '1 Start bit, 8 Data bits, n Stop bit': '1 起始位、8 数据位、n 停止位',
  '1 Start bit, 9 Data bits, n Stop bit': '1 起始位、9 数据位、n 停止位',
  'Wakeup method': '唤醒方式',
  'Idle line': '空闲总线唤醒',
  'Address mark': '地址标记唤醒',
  'Parity control enable': '硬件奇偶校验使能',
  'Parity selection': '奇偶校验极性选择',
  'Even parity': '偶校验',
  'Odd parity': '奇校验',
  'PE interrupt enable': '校验错误 (PE) 中断使能',
  'TXE interrupt enable': '发送缓冲区空 (TXE) 中断使能',
  'Transmission complete interrupt enable': '发送完成 (TC) 中断使能',
  'RXNE interrupt enable': '接收缓冲区非空 (RXNE) 中断使能',
  'IDLE interrupt enable': '空闲中断 (IDLE) 使能',
  'Transmitter enable': '发送器使能 (TE)',
  'Receiver enable': '接收器使能 (RE)',
  'Receiver wakeup mute mode': '接收器静默唤醒模式',
  'Send break character': '发送断开符 (Break)',
  'Control Register 2 — Stop bits, synchronous clock polarity/phase':
    '控制寄存器 2 — 停止位与同步时钟极性/相位',
  'LIN mode enable': 'LIN 总线模式使能',
  'STOP bits': '停止位长度',
  '1 Stop bit': '1 位停止位',
  '0.5 Stop bit': '0.5 位停止位',
  '2 Stop bits': '2 位停止位',
  '1.5 Stop bits': '1.5 位停止位',
  'Synchronous CK pin enable': '同步模式 CK 时钟引脚使能',
  'Clock polarity': '时钟极性 (CPOL)',
  'Clock phase': '时钟相位 (CPHA)',
  'Last bit clock pulse': '最后一位数据时钟脉冲输出',
  'LIN break detection interrupt enable': 'LIN 断开检测中断使能',
  'LIN break detection length (0=10-bit, 1=11-bit)': 'LIN 断开检测长度（0=10位，1=11位）',
  'Address of the USART node': 'USART 节点地址',

  'Serial Peripheral Interface 1 (APB2, up to 18 MHz)':
    '串行外设接口 1 (SPI1，挂载 APB2，最高 18 MHz)',
  'SPI Control Register 1 — Master/Slave, Baud rate prescaler, CPOL/CPHA, DFF':
    'SPI 控制寄存器 1 — 主从模式、波特率预分频、CPOL/CPHA 与帧位宽',
  'Bidirectional data mode enable': '单线双向数据模式使能',
  'Output enable in bidirectional mode': '双向模式输出使能',
  'Hardware CRC calculation enable': '硬件 CRC 校验使能',
  'CRC transfer next': '下一次传输发送 CRC 校验值',
  'Data frame format': '数据帧格式位宽',
  '8-bit data frame': '8 位数据帧',
  '16-bit data frame': '16 位数据帧',
  'Receive only mode': '只接收模式',
  'Software slave management': '软件从设备片选管理 (SSM)',
  'Internal slave select': '内部从设备片选电平 (SSI)',
  'Frame bit order': '数据帧位传输顺序',
  'MSB transmitted first': '高位先行 (MSB First)',
  'LSB transmitted first': '低位先行 (LSB First)',
  'SPI peripheral enable': 'SPI 外设使能',
  'Baud rate prescaler (fPCLK2 / N)': '波特率预分频（fPCLK2 / N）',
  'fPCLK / 2': 'fPCLK / 2',
  'fPCLK / 4': 'fPCLK / 4',
  'fPCLK / 8': 'fPCLK / 8',
  'fPCLK / 16': 'fPCLK / 16',
  'fPCLK / 32': 'fPCLK / 32',
  'fPCLK / 64': 'fPCLK / 64',
  'fPCLK / 128': 'fPCLK / 128',
  'fPCLK / 256': 'fPCLK / 256',
  'Master selection': '主/从模式选择',
  'Slave configuration': '从机模式 (Slave)',
  'Master configuration': '主机模式 (Master)',
  'CK to 0 when idle': '空闲时 SCK 为低电平 (CPOL=0)',
  'CK to 1 when idle': '空闲时 SCK 为高电平 (CPOL=1)',
  'First clock transition is data capture edge': '第 1 个时钟边沿采样数据 (CPHA=0)',
  'Second clock transition is data capture edge': '第 2 个时钟边沿采样数据 (CPHA=1)',
  'SPI Control Register 2 — DMA & Interrupt enables': 'SPI 控制寄存器 2 — DMA 与中断使能',
  'TX buffer empty interrupt enable': '发送缓冲区空中断使能',
  'RX buffer not empty interrupt enable': '接收缓冲区非空中断使能',
  'Error interrupt enable': '错误中断使能',
  'SS output enable in master mode': '主机模式 NSS 硬件输出使能',
  'TX buffer DMA enable': '发送缓冲区 DMA 请求使能',
  'RX buffer DMA enable': '接收缓冲区 DMA 请求使能',
  'SPI Status Register (reset = 0x02, TXE=1)': 'SPI 状态寄存器（复位值 = 0x02，TXE=1）',
  'Busy flag (SPI communicating)': '通信忙标志 (BSY)',
  'Overrun flag': '接收溢出标志 (OVR)',
  'Mode fault': '主从模式冲突错误 (MODF)',
  'CRC error flag': 'CRC 校验错误标志',
  'Underrun flag (I2S mode)': '下溢标志（I2S 模式）',
  'Channel side (I2S mode)': '左右声道标志（I2S 模式）',
  'Transmit buffer empty (reset = 1)': '发送缓冲区空（复位 = 1）',
  'Receive buffer not empty': '接收缓冲区非空',
  'SPI Data Register': 'SPI 数据寄存器',
  'Data register (8-bit or 16-bit)': '收发数据缓冲（8 位或 16 位）',

  'Inter-Integrated Circuit Interface 1 (APB1, Standard 100 kHz / Fast 400 kHz)':
    'I2C 总线接口 1（挂载 APB1，支持标准 100 kHz / 快速 400 kHz）',
  'I2C Control Register 1 — PE, START, STOP, ACK, SWRST':
    'I2C 控制寄存器 1 — 外设使能、START/STOP、ACK 与软复位',
  'Software reset (releases stuck I2C bus state machine)':
    '软件复位（用于解除 I2C 状态机锁死）',
  'SMBus alert': 'SMBus 告警信号',
  'Packet error checking transfer': '数据包错误校验 (PEC) 传输',
  'Acknowledge/PEC position': 'ACK / PEC 应答位置控制',
  'Acknowledge enable': '应答 (ACK) 使能',
  'Stop generation': '产生 STOP 停止条件',
  'Start generation': '产生 START 起始条件',
  'Clock stretching disable (slave mode)': '禁止从机时钟延展',
  'General call enable': '广播呼叫 (General Call) 使能',
  'PEC enable': 'PEC 硬件校验使能',
  'ARP enable': 'SMBus ARP 使能',
  'SMBus type': 'SMBus 设备类型（0=设备，1=主机）',
  'I2C mode': '标准 I2C 模式',
  'SMBus mode': 'SMBus 模式',
  'Peripheral enable': '外设使能',
  'I2C Control Register 2 — Peripheral APB1 input clock (MHz) & interrupts':
    'I2C 控制寄存器 2 — APB1 输入时钟频率 (MHz) 与中断使能',
  'DMA last transfer': 'DMA 末次传输 EOT 标记',
  'DMA requests enable': 'DMA 请求使能',
  'Buffer interrupt enable': '缓冲区中断使能 (TXE/RXNE)',
  'Event interrupt enable': '事件中断使能',
  'Peripheral clock frequency in MHz (2..36 MHz)': '外设 APB1 时钟频率，单位 MHz（2..36 MHz）',
  'I2C Status Register 1 — SB, ADDR, BTF, RXNE, TXE, NACK/AF, BERR':
    'I2C 状态寄存器 1 — SB、ADDR、BTF、RXNE、TXE、应答失败/总线错误',
  'Timeout or Tlow error': 'SMBus 超时或 Tlow 错误',
  'PEC error in reception': '接收 PEC 校验错误',
  'Overrun/Underrun': '上溢 / 下溢错误',
  'Acknowledge failure (NACK)': '应答失败（收到 NACK）',
  'Arbitration lost (master mode)': '总线仲裁丢失（主机模式）',
  'Bus error (misplaced START/STOP)': '总线错误（异常的 START/STOP 边沿）',
  'Data register empty (transmitters)': '发送数据寄存器空 (TxE)',
  'Data register not empty (receivers)': '接收数据寄存器非空 (RxNE)',
  'Stop detection (slave mode)': '检测到停止位（从机模式）',
  '10-bit header sent (master mode)': '10 位地址头已发送（主机模式）',
  'Byte transfer finished': '字节传输完成 (BTF)',
  'Address sent (master) / matched (slave)': '地址已发送（主机）/ 地址匹配（从机）',
  'Start bit generated (master mode)': '已产生起始位 (SB)',
  'I2C Clock Control Register — Standard/Fast mode & SCL divider':
    'I2C 时钟控制寄存器 — 标准/快速模式与 SCL 分频值',
  'I2C master mode selection': 'I2C 主机速率模式选择',
  'Standard mode (up to 100 kHz)': '标准模式（最高 100 kHz）',
  'Fast mode (up to 400 kHz)': '快速模式（最高 400 kHz）',
  'Fast mode duty cycle': '快速模式占空比 (t_low / t_high)',
  'Fm mode t_low/t_high = 2': '快速模式 t_low / t_high = 2',
  'Fm mode t_low/t_high = 16/9': '快速模式 t_low / t_high = 16/9',
  'Clock control register divider (e.g. 180 = 100kHz @ 36MHz APB1)':
    'SCL 时钟分频系数（例：36 MHz APB1 下 100 kHz 填 180）',

  'General-Purpose 16-bit Timer 2 (4-channel PWM / Input Capture / Encoder)':
    '通用 16 位定时器 2 (TIM2，4 通道 PWM / 输入捕获 / 编码器接口)',
  'Control Register 1 — Counter enable, direction, center-aligned, ARPE':
    '控制寄存器 1 — 计数使能、方向、中心对齐模式与自动重载预装载',
  'Clock division for dead-time/filter sampling': '滤波采样时钟分频系数',
  'tDTS = tCK_INT': 'tDTS = tCK_INT（不分频）',
  'tDTS = 2 * tCK_INT': 'tDTS = 2 × tCK_INT（2 分频）',
  'tDTS = 4 * tCK_INT': 'tDTS = 4 × tCK_INT（4 分频）',
  'Auto-reload preload enable': '自动重载寄存器 (ARR) 预装载使能',
  'Center-aligned mode selection': '中心对齐计数模式选择',
  'Edge-aligned mode': '边沿对齐模式',
  'Center-aligned mode 1': '中心对齐模式 1',
  'Center-aligned mode 2': '中心对齐模式 2',
  'Center-aligned mode 3': '中心对齐模式 3',
  'Counting direction': '计数方向',
  Upcounter: '向上计数',
  Downcounter: '向下计数',
  'One-pulse mode': '单脉冲模式 (OPM)',
  'Update request source': '更新事件请求源选择',
  'Update disable': '禁止更新事件 (UDIS)',
  'Counter enable': '计数器使能 (CEN)',
  'DMA/Interrupt Enable Register': 'DMA 与中断使能寄存器',
  'Update DMA request enable': '更新事件 DMA 请求使能',
  'Trigger interrupt enable': '触发中断使能',
  'Capture/Compare 4 interrupt enable': '捕获/比较通道 4 中断使能',
  'Capture/Compare 3 interrupt enable': '捕获/比较通道 3 中断使能',
  'Capture/Compare 2 interrupt enable': '捕获/比较通道 2 中断使能',
  'Capture/Compare 1 interrupt enable': '捕获/比较通道 1 中断使能',
  'Update interrupt enable': '更新溢出中断使能',
  'Status Register (write 0 to clear flags)': '状态寄存器（写 0 清除对应标志）',
  'Trigger interrupt flag': '触发中断标志',
  'Capture/Compare 4 interrupt flag': '捕获/比较通道 4 中断标志',
  'Capture/Compare 3 interrupt flag': '捕获/比较通道 3 中断标志',
  'Capture/Compare 2 interrupt flag': '捕获/比较通道 2 中断标志',
  'Capture/Compare 1 interrupt flag': '捕获/比较通道 1 中断标志',
  'Update interrupt flag': '更新溢出中断标志',
  'Capture/Compare Mode Register 1 (Output Compare / PWM Mode CH1 & CH2)':
    '捕获/比较模式寄存器 1（通道 1 与通道 2 输出比较 / PWM 模式）',
  'Output Compare 2 clear enable': '输出比较 2 清除使能',
  'Output Compare 2 mode': '输出比较通道 2 模式',
  'Output Compare 1 clear enable': '输出比较 1 清除使能',
  'Output Compare 1 mode': '输出比较通道 1 模式',
  Frozen: '冻结（比较匹配不影响输出）',
  'Set channel active on match': '匹配时置为有效电平',
  'Set channel inactive on match': '匹配时置为无效电平',
  'Toggle on match': '匹配时翻转电平',
  'PWM mode 1 (active while CNT < CCR2)': 'PWM 模式 1（CNT < CCR2 时输出有效电平）',
  'PWM mode 2 (inactive while CNT < CCR2)': 'PWM 模式 2（CNT < CCR2 时输出无效电平）',
  'PWM mode 1 (active while CNT < CCR1)': 'PWM 模式 1（CNT < CCR1 时输出有效电平）',
  'PWM mode 2 (inactive while CNT < CCR1)': 'PWM 模式 2（CNT < CCR1 时输出无效电平）',
  'Output Compare 2 preload enable': '通道 2 CCR2 预装载使能',
  'Output Compare 2 fast enable': '通道 2 快速输出使能',
  'Capture/Compare 2 selection (00=Output)': '捕获/比较通道 2 方向选择（00=输出）',
  'Output Compare 1 preload enable': '通道 1 CCR1 预装载使能',
  'Output Compare 1 fast enable': '通道 1 快速输出使能',
  'Capture/Compare 1 selection (00=Output)': '捕获/比较通道 1 方向选择（00=输出）',
  'Capture/Compare Enable Register (CH1-CH4 output enable & polarity)':
    '捕获/比较使能寄存器（CH1-CH4 输出使能与极性）',
  'Channel 4 output polarity (0=Active High, 1=Active Low)':
    '通道 4 输出极性（0=高电平有效，1=低电平有效）',
  'Channel 4 output enable': '通道 4 输出使能',
  'Channel 3 output polarity': '通道 3 输出极性',
  'Channel 3 output enable': '通道 3 输出使能',
  'Channel 2 output polarity': '通道 2 输出极性',
  'Channel 2 output enable': '通道 2 输出使能',
  'Channel 1 output polarity': '通道 1 输出极性',
  'Channel 1 output enable': '通道 1 输出使能',
  'Prescaler Register (fCK_CNT = fCK_PSC / (PSC + 1))':
    '预分频寄存器（fCK_CNT = fCK_PSC / (PSC + 1)）',
  'Prescaler value (0..65535)': '16 位预分频系数（0..65535）',
  'Auto-Reload Register (PWM period / counter overflow value)':
    '自动重载寄存器（PWM 周期 / 计数溢出值）',
  'Auto-reload value (0..65535)': '16 位自动重载值（0..65535）',

  // === STM32F103C8T6 Pins & Warnings ===
  'Backup domain supply (1.8-3.6V; tie to VDD if no coin cell)':
    'RTC 备份域电源（1.8-3.6V；无纽扣电池时直连 VDD）',
  'RTC Domain 3 mA Limit': 'RTC 备份域 3 mA 限流约束',
  'PC13/PC14/PC15 are powered through the backup power switch: max 3 mA current sink, max 2 MHz speed, do not source current to LEDs.':
    'PC13/PC14/PC15 经备份电源开关供电：最大灌电流 3 mA、翻转速度不超 2 MHz，请勿直接拉电流驱动 LED。',
  'RTC backup domain (max 3 mA sink, 2 MHz)': 'RTC 备份域引脚（最大 3 mA 灌电流，2 MHz）',
  'RTC Domain / LSE Crystal': 'RTC 备份域 / LSE 32.768 kHz 晶振',
  'PC14 shares LSE 32.768 kHz input and is limited to 3 mA / 2 MHz in GPIO mode.':
    'PC14 与外部低速 32.768 kHz 晶振输入复用，作 GPIO 时受 3 mA / 2 MHz 限制。',
  'LSE 32.768 kHz input / RTC domain': 'LSE 32.768 kHz 晶振输入 / RTC 备份域',
  'PC15 shares LSE 32.768 kHz output and is limited to 3 mA / 2 MHz in GPIO mode.':
    'PC15 与外部低速 32.768 kHz 晶振输出复用，作 GPIO 时受 3 mA / 2 MHz 限制。',
  'LSE 32.768 kHz output / RTC domain': 'LSE 32.768 kHz 晶振输出 / RTC 备份域',
  'HSE Crystal Input': 'HSE 外部高速晶振输入',
  'Repurposing PD0/OSC_IN as GPIO disables the external 8 MHz HSE crystal oscillator (required for USB 48 MHz and accurate 72 MHz PLL).':
    '将 PD0/OSC_IN 复用为 GPIO 将无法使用外部 8 MHz 晶振（USB 48 MHz 与精准 72 MHz PLL 依赖 HSE）。',
  'HSE 4-16 MHz crystal input': 'HSE 4-16 MHz 外部晶振输入',
  'HSE Crystal Output': 'HSE 外部高速晶振输出',
  'Repurposing PD1/OSC_OUT as GPIO disables the external HSE crystal oscillator.':
    '将 PD1/OSC_OUT 复用为 GPIO 将禁用外部高速晶振振荡器。',
  'HSE 4-16 MHz crystal output': 'HSE 4-16 MHz 外部晶振输出',
  'Active-low external reset (internal ~40 kOhm pull-up, add 100 nF to GND)':
    '低电平有效外部复位（内置约 40 kΩ 上拉，建议对地并联 100 nF 电容）',
  'Analog ground (connect directly to clean GND plane)':
    '模拟参考地（请就近单点或直接接入干净地平面）',
  'Analog power 2.0-3.6V (ferrite bead + 100 nF + 1 uF decoupling)':
    '模拟电源 2.0-3.6V（建议经磁珠隔离并加 100 nF + 1 µF 去耦）',
  'BOOT1 Strapping Pin': 'BOOT1 启动模式配置脚',
  'PB2/BOOT1 is sampled on reset when BOOT0=1 (0=System Memory UART Bootloader, 1=Embedded SRAM). Use a 10 kOhm pull-down if repurposed.':
    '当 BOOT0=1 时，复位瞬间采样 PB2/BOOT1（0=系统内置串口 ISP 引导，1=内置 SRAM 启动）；复用为 GPIO 时建议加 10 kΩ 下拉。',
  '5V-tolerant; BOOT1 sampled on reset': '5V 耐压；复位时采样 BOOT1 启动电平',
  'Digital ground': '数字地 (VSS)',
  'Digital power 2.0-3.6V (100 nF decoupling cap close to pin)':
    '数字电源 2.0-3.6V（引脚就近放置 100 nF 去耦电容）',
  'Digital power 2.0-3.6V (100 nF decoupling)':
    '数字电源 2.0-3.6V（就近 100 nF 去耦电容）',
  'SWD Debug Data (SWDIO)': 'SWD 调试数据脚 (SWDIO)',
  'Reassigning PA13 disables ST-Link / J-Link SWD flashing and live debugging unless recovered under hardware NRST.':
    '将 PA13 改为普通 GPIO 会导致 ST-Link / J-Link 无法 SWD 烧录与在线调试（需按住 NRST 硬件复位恢复）。',
  '5V-tolerant; SWDIO / JTMS (internal pull-up at reset)':
    '5V 耐压；SWDIO / JTMS（复位默认内置上拉）',
  'SWD Debug Clock (SWCLK)': 'SWD 调试时钟脚 (SWCLK)',
  'Reassigning PA14 disables SWD debugging and flashing until NRST hold or BOOT0 recovery.':
    '将 PA14 改为普通 GPIO 将禁用 SWD 调试与烧录，需通过 NRST 或 BOOT0 恢复。',
  '5V-tolerant; SWCLK / JTCK (internal pull-down at reset)':
    '5V 耐压；SWCLK / JTCK（复位默认内置下拉）',
  'JTAG JTDI Pin': 'JTAG 调试脚 JTDI',
  'PA15 defaults to JTAG JTDI after reset; requires AFIO_MAPR SWJ_CFG = 010 (JTAG disabled, SWD enabled) to use as GPIO/AF.':
    'PA15 复位默认用于 JTAG JTDI；作 GPIO/复用功能前需配置 AFIO_MAPR.SWJ_CFG = 010（关闭 JTAG、保留 SWD）。',
  'JTAG JTDO / SWO Trace': 'JTAG JTDO / SWO 跟踪脚',
  'PB3 defaults to JTDO/SWO after reset; disable JTAG via AFIO_MAPR SWJ_CFG to free as GPIO or remapped SPI1_SCK.':
    'PB3 复位默认用于 JTDO/SWO；需通过 AFIO_MAPR.SWJ_CFG 关闭 JTAG 后方可作为 GPIO 或重映射 SPI1_SCK。',
  'JTAG NJTRST Pin': 'JTAG 复位脚 NJTRST',
  'PB4 defaults to JTAG NJTRST after reset; configure AFIO_MAPR SWJ_CFG before GPIO/AF use.':
    'PB4 复位默认用于 JTAG NJTRST；作 GPIO/复用前需配置 AFIO_MAPR.SWJ_CFG。',
  'BOOT0 Mode Select': 'BOOT0 启动模式选择脚',
  'BOOT0=0 boots from Main Flash; BOOT0=1 + BOOT1=0 enters ROM UART bootloader. Always tie via 10 kOhm pull-down for normal operation.':
    'BOOT0=0 从主 Flash 启动；BOOT0=1 且 BOOT1=0 进入芯片 ROM 串口下载模式。正常运行时务必通过 10 kΩ 电阻下拉到地。',
  'Boot mode select (tie to GND via 10 kOhm for Flash boot)':
    '启动模式选择（正常从 Flash 启动请经 10 kΩ 下拉到 GND）',
  'Active-low status LED (<2mA)': '低电平有效状态 LED（电流 < 2 mA）',
  '4.7k pull-up to 3V3': '外接 4.7 kΩ 上拉至 3.3V',

  // === ESP32-C3 Peripherals, Registers, Fields & Pins ===
  'Strength 0 (~5 mA)': '驱动档位 0（约 5 mA）',
  'Strength 1 (~10 mA)': '驱动档位 1（约 10 mA）',
  'Strength 2 (~20 mA, default)': '驱动档位 2（约 20 mA，默认）',
  'Strength 3 (~40 mA)': '驱动档位 3（约 40 mA）',
  'IO_MUX function selection': 'IO_MUX 引脚复用功能选择',
  'Function 0 (Default / JTAG / SPI / XTAL)': '功能 0（默认 / JTAG / SPI / 晶振）',
  'Function 1 (GPIO Matrix)': '功能 1（GPIO 交换矩阵）',
  'Function 2 (FSPI / Peripheral)': '功能 2（FSPI / 高速外设直连）',
  'Pin drive strength in normal mode': '常规模式下引脚驱动能力',
  'Input enable in normal mode': '常规模式下输入使能',
  'Internal weak pull-up enable (~45 kOhm)': '内部弱上拉使能（约 45 kΩ）',
  'Internal weak pull-down enable (~45 kOhm)': '内部弱下拉使能（约 45 kΩ）',
  'Input enable in sleep mode': '休眠模式下输入使能',
  'Pull-up enable in sleep mode': '休眠模式下上拉使能',
  'Pull-down enable in sleep mode': '休眠模式下下拉使能',
  'Sleep mode selection': '休眠模式配置生效使能',
  'Output enable in sleep mode': '休眠模式下输出使能',

  'ESP32-C3 GPIO Matrix & Strapping Status (GPIO0..GPIO21)':
    'ESP32-C3 GPIO 交换矩阵与启动配置状态（GPIO0..GPIO21）',
  'GPIO0..21 Output Value Register': 'GPIO0..21 输出电平寄存器',
  'Output logic state for GPIO0..GPIO21': 'GPIO0..GPIO21 输出逻辑状态位',
  'GPIO0..21 Output Atomic Set Register (Write 1 to set)':
    'GPIO0..21 原子置位寄存器（写 1 置高）',
  'Write 1 to atomically set corresponding GPIO high': '写 1 原子将对应 GPIO 输出置高',
  'GPIO0..21 Output Atomic Clear Register (Write 1 to clear)':
    'GPIO0..21 原子清零寄存器（写 1 置低）',
  'Write 1 to atomically clear corresponding GPIO low': '写 1 原子将对应 GPIO 输出拉低',
  'GPIO0..21 Output Enable Register': 'GPIO0..21 输出方向使能寄存器',
  'Output direction enable mask for GPIO0..GPIO21': 'GPIO0..GPIO21 输出方向使能掩码',
  'Bootstrap Pin Latched State Register (sampled on CHIP_EN rising edge)':
    '启动配置脚 (Strapping) 锁存状态寄存器（在 CHIP_EN 上升沿采样）',
  'Latched GPIO9 boot mode (1=SPI Boot, 0=Download Boot)':
    '锁存的 GPIO9 启动模式（1=SPI Flash 启动，0=联合下载模式）',
  'Joint Download Boot (requires GPIO8=1, GPIO2=1)':
    '联合下载启动模式（要求 GPIO8=1 且 GPIO2=1）',
  'Normal SPI Flash Boot': '正常 SPI Flash 启动',
  'Latched GPIO8 strapping state (ROM log / Download Boot)':
    '锁存的 GPIO8 启动状态（控制 ROM 日志输出与下载模式条件）',
  'Low (blocks Download Boot if GPIO9=0)': '低电平（若 GPIO9=0 将无法进入下载模式）',
  'High (normal)': '高电平（正常）',
  'Latched GPIO2 strapping state (must be High during boot)':
    '锁存的 GPIO2 启动状态（上电启动期间必须保持高电平）',
  'Low — prevents reliable SPI/Download boot!': '低电平 — 会导致 SPI / 下载启动失败！',
  'High — valid boot condition': '高电平 — 启动电平有效',
  'GPIO0..21 Input Value Register (read-only)': 'GPIO0..21 输入电平采样寄存器（只读）',
  'Sampled input logic levels for GPIO0..GPIO21': 'GPIO0..GPIO21 采样输入逻辑电平',
  'GPIO0 Pin Configuration Register (Open-Drain, Interrupt Trigger, Wakeup)':
    'GPIO0 引脚控制寄存器（开漏输出、中断触发方式与唤醒）',
  'Interrupt enable routing mask': '中断路由使能掩码',
  'Light-sleep GPIO wakeup enable': 'Light-sleep 浅休眠 GPIO 唤醒使能',
  'GPIO interrupt trigger type': 'GPIO 中断触发类型',
  'Interrupt disabled': '禁止中断',
  'Rising edge trigger': '上升沿触发',
  'Falling edge trigger': '下降沿触发',
  'Any edge trigger': '双边沿触发',
  'Low-level trigger': '低电平触发',
  'High-level trigger': '高电平触发',
  'Pad output driver mode': '焊盘输出驱动模式',
  'Normal push-pull output': '标准推挽输出',
  'Open-drain output (for I2C/1-Wire)': '开漏输出（适用于 I2C / 单总线）',

  'IO_MUX Pad Control (Pull-up/down, Drive Strength, Sleep Config)':
    'IO_MUX 焊盘控制（上下拉、驱动强度与休眠配置）',
  'IO_MUX Pad Configuration for GPIO2 (Boot Strapping Pin)':
    'GPIO2 焊盘配置寄存器（启动 Strapping 引脚）',
  'IO_MUX Pad Configuration for GPIO8 (Boot Strapping Pin)':
    'GPIO8 焊盘配置寄存器（启动 Strapping 引脚）',
  'IO_MUX Pad Configuration for GPIO9 (Boot Button — reset has FUN_WPU=1, FUN_IE=1, FUN_DRV=2)':
    'GPIO9 焊盘配置寄存器（下载按键脚 — 复位默认 FUN_WPU=1、FUN_IE=1、FUN_DRV=2）',

  'UART0 Controller (Console / ROM Bootloader on GPIO20/GPIO21)':
    'UART0 串口控制器（默认控制台 / ROM 烧录口，位于 GPIO20/GPIO21）',
  'UART0 FIFO Data Register': 'UART0 FIFO 收发数据寄存器',
  'RX/TX FIFO byte access': 'RX/TX FIFO 单字节读写入口',
  'Clock Divider Configuration (reset 0x2B6 = 694 for 80 MHz / 115200 bps)':
    '波特率分频配置寄存器（复位 0x2B6 = 694，对应 80 MHz / 115200 bps）',
  'Fractional part of clock divider (in 1/16ths)': '时钟分频小数部分（步进 1/16）',
  'Integral part of clock divider': '时钟分频整数部分',
  'UART Configuration Register 0 (8N1 reset = 0x1C)':
    'UART 配置寄存器 0（默认 8N1，复位值 = 0x1C）',
  'UART memory clock gate enable': 'UART 内存时钟门控使能',
  'Reset UART TX FIFO': '复位 UART 发送 FIFO',
  'Reset UART RX FIFO': '复位 UART 接收 FIFO',
  'Internal TX-to-RX loopback test mode': '内部 TX 至 RX 环回自测模式',
  'Number of stop bits': '停止位数量',
  '1 Stop bit (default)': '1 位停止位（默认）',
  'Data word length': '数据位长度',
  '5-bit': '5 位',
  '6-bit': '6 位',
  '7-bit': '7 位',
  '8-bit (default)': '8 位（默认）',
  'Enable UART parity check': '使能 UART 奇偶校验',
  'Parity polarity': '奇偶校验极性',

  'I2C0 Master/Slave Controller (routable to any GPIO via GPIO Matrix)':
    'I2C0 主/从控制器（可通过 GPIO 矩阵映射至任意可用 GPIO）',
  'I2C Transmission Control Register': 'I2C 传输控制寄存器',
  'Enable I2C bus arbitration detection': '使能 I2C 总线仲裁检测',
  'Register clock force-on': '寄存器时钟强制开启',
  'Receive LSB first': '接收低位先行 (LSB First)',
  'Transmit LSB first': '发送低位先行 (LSB First)',
  'Start transmitting commands from command RAM': '启动执行命令 RAM 中的 I2C 序列',
  'Master/Slave mode select': '主机 / 从机模式选择',
  'I2C Slave mode': 'I2C 从机模式',
  'I2C Master mode': 'I2C 主机模式',
  'ACK level sent when RX FIFO is full': '接收 FIFO 满时发送的 ACK 电平',
  'Sample SDA on SCL low level': '在 SCL 低电平期间采样 SDA',
  'SCL output mode (1=Open-drain, 0=Direct)': 'SCL 输出模式（1=开漏，0=直接推挽）',
  'SDA output mode (1=Open-drain, 0=Direct)': 'SDA 输出模式（1=开漏，0=直接推挽）',
  'I2C Bus Status Register (read-only)': 'I2C 总线状态寄存器（只读）',
  'SCL FSM state': 'SCL 状态机当前状态',
  'Main I2C FSM state': 'I2C 主状态机当前状态',
  'Bytes queued in TX FIFO': 'TX FIFO 待发送字节数',
  'Bytes available in RX FIFO': 'RX FIFO 已接收字节数',
  'I2C bus transfer in progress': 'I2C 总线传输进行中 (BUSY)',
  'Arbitration lost flag': '总线仲裁丢失标志',
  'Last received ACK value (0=ACK, 1=NACK)': '最近收到的应答位（0=ACK，1=NACK）',

  'System Clock & Peripheral Clock Gating Control': '系统时钟与外设时钟门控管理',
  'Peripheral Clock Enable Register 0 (APB peripherals)': '外设时钟使能寄存器 0（APB 外设）',
  'SAR ADC clock enable': 'SAR ADC 时钟使能',
  'TWAI (CAN) controller clock enable': 'TWAI (CAN) 控制器时钟使能',
  'Timer Group 1 clock enable': '定时器组 1 (TIMG1) 时钟使能',
  'Timer Group 0 clock enable': '定时器组 0 (TIMG0) 时钟使能',
  'LEDC PWM controller clock enable': 'LEDC PWM 控制器时钟使能',
  'I2C0 peripheral clock enable': 'I2C0 外设时钟使能',
  'SPI2 (FSPI) peripheral clock enable': 'SPI2 (FSPI) 外设时钟使能',
  'UART1 clock enable': 'UART1 时钟使能',
  'UART0 clock enable': 'UART0 时钟使能',
  'System Clock Source Configuration': '系统主时钟源配置寄存器',
  'SoC clock source select': 'SoC 主时钟源选择',
  '40 MHz External Crystal': '外部 40 MHz 晶振',
  'PLL Clock (80/160 MHz CPU)': 'PLL 锁相环时钟（CPU 80 / 160 MHz）',
  'Internal 17.5 MHz RC Oscillator': '内部 17.5 MHz 快速 RC 振荡器',
  'XTAL clock divider (divisor = PRE_DIV_CNT + 1)':
    '晶振时钟分频值（实际分频系数 = PRE_DIV_CNT + 1）',

  // ESP32-C3 Pins & Warnings
  '2.4 GHz Wi-Fi / BLE RF I/O (50 Ohm impedance matching network)':
    '2.4 GHz Wi-Fi / BLE 射频口（需 50 Ω 阻抗匹配网络）',
  'Analog RF power 3.0-3.6V (10 uF + 100 nF close to pin)':
    '射频模拟电源 3.0-3.6V（就近布置 10 µF + 100 nF 滤波电容）',
  'Analog RF power 3.0-3.6V': '射频模拟电源 3.0-3.6V',
  'Strapping Pin GPIO2': '启动配置脚 (Strapping) GPIO2',
  'GPIO2 MUST remain HIGH during power-on reset for both SPI Flash Boot and Download Boot. Avoid external pull-downs or heavy capacitive loads.':
    '上电复位期间 GPIO2 必须保持高电平（SPI 启动与下载模式均要求 GPIO2=1），避免外接下拉电阻或大容性负载。',
  'STRAPPING PIN: Must stay HIGH at boot (recommend 10 kOhm pull-up)':
    '启动配置脚：上电启动时必须为高电平（建议外接 10 kΩ 上拉）',
  'Active-High Enable / Reset (10 kOhm pull-up + 1 uF RC delay to GND)':
    '高电平使能 / 芯片复位脚（建议 10 kΩ 上拉 + 1 µF 对地 RC 上电延时）',
  'RTC / Analog I/O supply 3.0-3.6V': 'RTC / 模拟 I/O 电源 3.0-3.6V',
  'Strapping Pin GPIO8': '启动配置脚 (Strapping) GPIO8',
  'GPIO8 controls ROM boot message printing and MUST be HIGH when entering Download Boot (GPIO9=0). Do not pull GPIO8 low at reset.':
    'GPIO8 控制 ROM 启动日志输出，且进入下载模式（GPIO9=0）时必须为高电平；复位期间严禁下拉 GPIO8。',
  'STRAPPING PIN: Must be HIGH for Download Boot (10 kOhm pull-up)':
    '启动配置脚：下载模式要求高电平（建议 10 kΩ 上拉）',
  'Boot Mode Strapping Pin GPIO9': '启动模式选择脚 (Strapping) GPIO9',
  'GPIO9 selects boot mode at reset: HIGH (internal weak pull-up) = SPI Flash Boot; LOW = Joint Download Boot (UART/USB). Keep free of external pull-downs.':
    'GPIO9 在复位时选择启动模式：高电平（内部弱上拉）= SPI Flash 启动；低电平 = 联合下载模式（UART/USB）。正常运行时勿外接下拉。',
  'STRAPPING PIN: 1=SPI Boot, 0=Download Boot (has internal pull-up)':
    '启动配置脚：1=SPI 启动，0=下载模式（内置弱上拉）',
  'CPU Digital I/O supply 3.0-3.6V': 'CPU 数字 I/O 电源 3.0-3.6V',
  'Flash power supply output (3.3V) / GPIO11 if eFuse configured':
    '内部 Flash 电源输出 (3.3V) / 烧写 eFuse 后可用作 GPIO11',
  'Internal SPI Flash Pin (SPIHD)': '片内 SPI Flash 专用脚 (SPIHD)',
  'GPIO12-GPIO17 are wired to the in-package SPI Flash on ESP32-C3FH4/FN4. Using them as user GPIO will crash Flash execution!':
    'ESP32-C3FH4/FN4 型号中 GPIO12-GPIO17 已内部连接合封 SPI Flash，挪作普通 GPIO 将导致程序取指崩溃！',
  'Connected to internal SPI Flash on FH4/FN4 variants':
    'FH4/FN4 型号内部已绑定合封 SPI Flash',
  'Internal SPI Flash Pin (SPIWP)': '片内 SPI Flash 专用脚 (SPIWP)',
  'GPIO13 is connected to in-package SPI Flash on ESP32-C3FH4/FN4; do not repurpose.':
    'GPIO13 在 FH4/FN4 型号中连接片内合封 SPI Flash，严禁复用。',
  'Internal SPI Flash Pin (SPICS0)': '片内 SPI Flash 专用脚 (SPICS0)',
  'GPIO14 is Flash CS0 on ESP32-C3FH4/FN4; do not repurpose.':
    'GPIO14 为 FH4/FN4 片内 Flash 片选脚 CS0，严禁复用。',
  'Internal SPI Flash Pin (SPICLK)': '片内 SPI Flash 专用脚 (SPICLK)',
  'GPIO15 is Flash CLK on ESP32-C3FH4/FN4; do not repurpose.':
    'GPIO15 为 FH4/FN4 片内 Flash 时钟脚 CLK，严禁复用。',
  'Internal SPI Flash Pin (SPID)': '片内 SPI Flash 专用脚 (SPID)',
  'GPIO16 is Flash MOSI on ESP32-C3FH4/FN4; do not repurpose.':
    'GPIO16 为 FH4/FN4 片内 Flash 数据脚 MOSI，严禁复用。',
  'Internal SPI Flash Pin (SPIQ)': '片内 SPI Flash 专用脚 (SPIQ)',
  'GPIO17 is Flash MISO on ESP32-C3FH4/FN4; do not repurpose.':
    'GPIO17 为 FH4/FN4 片内 Flash 数据脚 MISO，严禁复用。',
  'Built-in USB Serial/JTAG (D-)': '内置 USB 串口/JTAG 调试脚 (D-)',
  'Reassigning GPIO18 disables the native USB-CDC console and built-in JTAG debugger.':
    '复用 GPIO18 将禁用芯片原生 USB-CDC 串口日志与内置 JTAG 调试功能。',
  'Native USB Serial/JTAG D- differential pair': '原生 USB Serial/JTAG D- 差分信号线',
  'Built-in USB Serial/JTAG (D+)': '内置 USB 串口/JTAG 调试脚 (D+)',
  'Reassigning GPIO19 disables the native USB-CDC console and built-in JTAG debugger.':
    '复用 GPIO19 将禁用芯片原生 USB-CDC 串口日志与内置 JTAG 调试功能。',
  'Native USB Serial/JTAG D+ differential pair': '原生 USB Serial/JTAG D+ 差分信号线',
  '40 MHz main crystal output': '40 MHz 主晶振输出端',
  '40 MHz main crystal input': '40 MHz 主晶振输入端',
  'Analog power 3.0-3.6V': '模拟电源 3.0-3.6V',
  'Center Exposed Ground & Thermal Pad — must be soldered to GND plane with thermal vias':
    '中心裸露接地与散热焊盘 (EPAD) — 必须焊接至主地平面并打散热过孔',

  // === INA219 Registers, Enums & Pins ===
  '9-bit (84 us)': '9 位分辨率（84 µs）',
  '10-bit (148 us)': '10 位分辨率（148 µs）',
  '11-bit (276 us)': '11 位分辨率（276 µs）',
  '12-bit (532 us, reset default)': '12 位分辨率（532 µs，复位默认）',
  '12-bit, 1 sample (532 us)': '12 位，单次采样（532 µs）',
  '12-bit, 2 samples avg (1.06 ms)': '12 位，2 次采样平均（1.06 ms）',
  '12-bit, 4 samples avg (2.13 ms)': '12 位，4 次采样平均（2.13 ms）',
  '12-bit, 8 samples avg (4.26 ms)': '12 位，8 次采样平均（4.26 ms）',
  '12-bit, 16 samples avg (8.51 ms)': '12 位，16 次采样平均（8.51 ms）',
  '12-bit, 32 samples avg (17.02 ms)': '12 位，32 次采样平均（17.02 ms）',
  '12-bit, 64 samples avg (34.05 ms)': '12 位，64 次采样平均（34.05 ms）',
  '12-bit, 128 samples avg (68.10 ms)': '12 位，128 次采样平均（68.10 ms）',
  'High-Side Current, Bus Voltage & Power Monitor (16-bit Big-Endian I2C Registers)':
    '高边电流、总线电压与功率监测器（16 位大端序 I2C 寄存器）',
  'Configuration Register — Reset, Bus Range, PGA Gain, ADC Averaging, Mode (reset = 0x399F)':
    '配置寄存器 — 复位、总线量程、PGA 增益、ADC 平均次数与工作模式（复位 = 0x399F）',
  'System Reset bit (self-clearing; resets all registers to defaults)':
    '系统软复位位（自清除；将全部寄存器恢复出厂默认值）',
  'Normal operation': '正常工作模式',
  'Trigger system reset': '触发芯片软复位',
  'Bus Voltage Range': '总线电压满量程 (BRNG)',
  '16 V Full-Scale Range': '16 V 满量程',
  '32 V Full-Scale Range (reset default)': '32 V 满量程（复位默认）',
  'PGA Shunt Voltage Gain & Range': 'PGA 分流电压增益与量程',
  'Gain 1, ±40 mV range': '增益 ×1，±40 mV 量程',
  'Gain /2, ±80 mV range': '增益 /2，±80 mV 量程',
  'Gain /4, ±160 mV range': '增益 /4，±160 mV 量程',
  'Gain /8, ±320 mV range (reset default)': '增益 /8，±320 mV 量程（复位默认）',
  'Bus ADC Resolution / Sample Averaging': '总线电压 ADC 分辨率 / 平均次数',
  'Shunt ADC Resolution / Sample Averaging': '分流电压 ADC 分辨率 / 平均次数',
  'Operating Mode': '工作模式选择',
  'Power-Down': '掉电休眠模式',
  'Shunt voltage, triggered': '单次触发：仅测分流电压',
  'Bus voltage, triggered': '单次触发：仅测总线电压',
  'Shunt and Bus, triggered': '单次触发：分流与总线电压',
  'ADC Off (disabled)': '关闭 ADC 转换',
  'Shunt voltage, continuous': '连续采样：仅测分流电压',
  'Bus voltage, continuous': '连续采样：仅测总线电压',
  'Shunt and Bus, continuous (reset default)': '连续采样：分流与总线电压（复位默认）',
  "Shunt Voltage Register (Two's complement, 10 uV/LSB)":
    '分流电压寄存器（二进制补码，10 µV/LSB）',
  "Two's complement sign bit (1 = negative shunt voltage)":
    '补码符号位（1 表示负向分流电压）',
  'Shunt voltage magnitude/payload (10 uV per LSB)':
    '分流电压有效数据位（每 LSB 对应 10 µV）',
  'Bus Voltage Register (4 mV/LSB in bits [15:3], plus CNVR & OVF flags)':
    '总线电压寄存器（[15:3] 为 4 mV/LSB 读数，含 CNVR 与 OVF 标志）',
  'Bus Voltage Data (multiply by 4 mV for V_BUS)':
    '总线电压数据（数值乘以 4 mV 即得总线电压 V_BUS）',
  'Conversion Ready flag (1 = new data ready)': '转换完成就绪标志（1 = 有新数据可读）',
  'Math Overflow Flag (Current or Power exceeded range)':
    '内部运算溢出标志（电流或功率寄存器超量程）',
  'Power Register (Power_LSB = 20 * Current_LSB; requires CALIB > 0)':
    '功率寄存器（Power_LSB = 20 × Current_LSB；需先写入 CALIB > 0）',
  'Calculated load power': '内部计算得到的负载功率值',
  "Current Register (Two's complement; computed from SHUNT_V * CALIB / 4096)":
    '电流寄存器（补码格式；由 SHUNT_V × CALIB / 4096 计算）',
  'Calculated shunt current (requires CALIB > 0)': '计算得到的分流电流值（需先配置 CALIB > 0）',
  'Calibration Register (Cal = trunc(0.04096 / (Current_LSB * R_SHUNT)); Bit 0 always 0)':
    '校准寄存器（Cal = trunc(0.04096 / (Current_LSB × R_SHUNT))；Bit 0 恒为 0）',
  'Full-scale calibration value [15:1]': '满量程校准系数 [15:1]',
  'Always 0 (hardwired read-only in INA219)': '硬件固定为 0（只读位）',

  'Positive differential shunt input (0-26V common-mode bus voltage)':
    '差分分流电阻正输入端（支持 0-26V 共模总线电压）',
  'Negative differential shunt input (load side of sense resistor)':
    '差分分流电阻负输入端（接采样电阻负载侧）',
  'System ground reference': '系统参考地',
  'Power supply 3.0-5.5V (place 100 nF ceramic bypass cap close to pin)':
    '供电电源 3.0-5.5V（就近放置 100 nF 陶瓷去耦电容）',
  'I2C Clock input (open-drain; requires external 4.7 kOhm pull-up)':
    'I2C 时钟输入（开漏接口，需外接 4.7 kΩ 上拉电阻）',
  'I2C Bidirectional Data (open-drain; requires external 4.7 kOhm pull-up)':
    'I2C 双向数据线（开漏接口，需外接 4.7 kΩ 上拉电阻）',
  'I2C Address Strapping Pin 0 (GND/VS/SDA/SCL selects 16 addresses 0x40-0x4F)':
    'I2C 地址配置脚 A0（接 GND/VS/SDA/SCL 可选 0x40-0x4F 共 16 个地址）',
  'I2C Address Strapping Pin 1 (A1=GND, A0=GND -> 7-bit address 0x40)':
    'I2C 地址配置脚 A1（A1=GND、A0=GND 时 7 位地址为 0x40）',
  'Before 0.1 Ohm shunt': '0.1 Ω 采样电阻前级',
  'After 0.1 Ohm shunt': '0.1 Ω 采样电阻负载侧',
  '7-bit Addr 0x40': '7 位地址 0x40',

  // === MPU6050 Registers, Enums & Pins ===
  '6-Axis MEMS Gyroscope + Accelerometer + Temperature Sensor (8-bit I2C Registers)':
    '六轴 MEMS 陀螺仪 + 加速度计 + 温度传感器（8 位 I2C 寄存器）',
  'Power Management 1 — Reset, Sleep (reset=1! Clear to wake), Clock Source':
    '电源管理 1 — 复位、休眠（复位默认 SLEEP=1，清零唤醒）与时钟源选择',
  'Reset all internal registers to defaults (self-clearing)':
    '将所有内部寄存器复位为默认值（自清除）',
  'Sleep mode (reset = 1! Must write 0 to wake IMU)':
    '休眠模式（上电复位 = 1！必须写 0 才能唤醒 IMU）',
  'Active measurement mode': '正常唤醒采集模式',
  'Low-power sleep mode (reset default)': '低功耗休眠模式（复位默认）',
  'Cycle between sleep and single-sample wakeup': '休眠与单次唤醒采样循环模式',
  'Disable internal temperature sensor': '关闭内置温度传感器',
  'Clock source selection (PLL with Gyro recommended)':
    '时钟源选择（手册推荐选择陀螺仪 PLL 时钟）',
  'Internal 8 MHz oscillator': '内部 8 MHz 振荡器',
  'PLL with X-axis gyroscope reference (recommended)': '以 X 轴陀螺仪为参考的 PLL（推荐）',
  'PLL with Y-axis gyroscope reference': '以 Y 轴陀螺仪为参考的 PLL',
  'PLL with Z-axis gyroscope reference': '以 Z 轴陀螺仪为参考的 PLL',
  'PLL with external 32.768 kHz reference': '以外部 32.768 kHz 为参考的 PLL',
  'PLL with external 19.2 MHz reference': '以外部 19.2 MHz 为参考的 PLL',
  'Stops clock and keeps timing generator in reset': '停止时钟并保持时序发生器复位',
  'Power Management 2 — Wakeup frequency & per-axis standby':
    '电源管理 2 — 低功耗唤醒频率与各轴待机控制',
  'Low-power accelerometer-only wake-up frequency': '低功耗纯加速度计唤醒频率',
  '1.25 Hz': '1.25 Hz 唤醒',
  '5 Hz': '5 Hz 唤醒',
  '20 Hz': '20 Hz 唤醒',
  '40 Hz': '40 Hz 唤醒',
  'X-axis accelerometer standby': 'X 轴加速度计待机',
  'Y-axis accelerometer standby': 'Y 轴加速度计待机',
  'Z-axis accelerometer standby': 'Z 轴加速度计待机',
  'X-axis gyroscope standby': 'X 轴陀螺仪待机',
  'Y-axis gyroscope standby': 'Y 轴陀螺仪待机',
  'Z-axis gyroscope standby': 'Z 轴陀螺仪待机',
  'Sample Rate Divider (Sample_Rate = Gyro_Output_Rate / (1 + SMPLRT_DIV))':
    '采样率分频器（采样率 = 陀螺仪输出速率 / (1 + SMPLRT_DIV)）',
  '8-bit sample rate divider (e.g. 7 -> 1 kHz / 8 = 125 Hz)':
    '8 位采样率分频值（例：填 7 时 1 kHz / 8 = 125 Hz）',
  'Configuration — External FSYNC & Digital Low-Pass Filter (DLPF)':
    '通用配置 — 外部帧同步 (FSYNC) 与数字低通滤波器 (DLPF)',
  'External Frame Sync (FSYNC) pin sampling': '外部帧同步引脚 (FSYNC) 采样映射',
  'FSYNC disabled': '禁用 FSYNC',
  'TEMP_OUT_L[0]': '映射至 TEMP_OUT_L[0]',
  'GYRO_XOUT_L[0]': '映射至 GYRO_XOUT_L[0]',
  'GYRO_YOUT_L[0]': '映射至 GYRO_YOUT_L[0]',
  'GYRO_ZOUT_L[0]': '映射至 GYRO_ZOUT_L[0]',
  'Digital Low-Pass Filter bandwidth (Gyro rate = 1 kHz when 1..6)':
    '数字低通滤波带宽（配置 1..6 时陀螺仪内部速率为 1 kHz）',
  'Accel 260 Hz / Gyro 256 Hz (8 kHz Fs)': '加速度 260 Hz / 陀螺 256 Hz（8 kHz 采样）',
  'Accel 184 Hz / Gyro 188 Hz (1 kHz Fs)': '加速度 184 Hz / 陀螺 188 Hz（1 kHz 采样）',
  'Accel 94 Hz / Gyro 98 Hz (1 kHz Fs)': '加速度 94 Hz / 陀螺 98 Hz（1 kHz 采样）',
  'Accel 44 Hz / Gyro 42 Hz (1 kHz Fs)': '加速度 44 Hz / 陀螺 42 Hz（1 kHz 采样）',
  'Accel 21 Hz / Gyro 20 Hz (1 kHz Fs)': '加速度 21 Hz / 陀螺 20 Hz（1 kHz 采样）',
  'Accel 10 Hz / Gyro 10 Hz (1 kHz Fs)': '加速度 10 Hz / 陀螺 10 Hz（1 kHz 采样）',
  'Accel 5 Hz / Gyro 5 Hz (1 kHz Fs)': '加速度 5 Hz / 陀螺 5 Hz（1 kHz 采样）',
  'Gyroscope Configuration — Self-test & Full-Scale Range':
    '陀螺仪配置寄存器 — 自检使能与满量程选择',
  'X-axis gyroscope self-test': 'X 轴陀螺仪自检使能',
  'Y-axis gyroscope self-test': 'Y 轴陀螺仪自检使能',
  'Z-axis gyroscope self-test': 'Z 轴陀螺仪自检使能',
  'Gyroscope Full-Scale Range': '陀螺仪满量程范围',
  '±250 °/s (131 LSB/°/s)': '±250 °/s（灵敏度 131 LSB/°/s）',
  '±500 °/s (65.5 LSB/°/s)': '±500 °/s（灵敏度 65.5 LSB/°/s）',
  '±1000 °/s (32.8 LSB/°/s)': '±1000 °/s（灵敏度 32.8 LSB/°/s）',
  '±2000 °/s (16.4 LSB/°/s)': '±2000 °/s（灵敏度 16.4 LSB/°/s）',
  'Accelerometer Configuration — Self-test & Full-Scale Range':
    '加速度计配置寄存器 — 自检使能与满量程选择',
  'X-axis accelerometer self-test': 'X 轴加速度计自检使能',
  'Y-axis accelerometer self-test': 'Y 轴加速度计自检使能',
  'Z-axis accelerometer self-test': 'Z 轴加速度计自检使能',
  'Accelerometer Full-Scale Range': '加速度计满量程范围',
  '±2 g (16384 LSB/g)': '±2 g（灵敏度 16384 LSB/g）',
  '±4 g (8192 LSB/g)': '±4 g（灵敏度 8192 LSB/g）',
  '±8 g (4096 LSB/g)': '±8 g（灵敏度 4096 LSB/g）',
  '±16 g (2048 LSB/g)': '±16 g（灵敏度 2048 LSB/g）',
  'INT Pin / Bypass Enable Configuration': '中断引脚极性 / 辅助 I2C 旁路配置',
  'INT pin polarity': 'INT 中断引脚有效极性',
  'Active High': '高电平有效',
  'Active Low': '低电平有效',
  'INT pin drive type': 'INT 中断引脚输出驱动类型',
  'Push-Pull': '推挽输出 (Push-Pull)',
  'Open-Drain': '开漏输出 (Open-Drain)',
  'Latch INT high until cleared': '锁存 INT 电平直至软件清除',
  'Clear INT on any read (0=INT_STATUS only)':
    '任意读操作即清除中断标志（0=仅读 INT_STATUS 清除）',
  'FSYNC interrupt active low': 'FSYNC 中断低电平有效',
  'Enable FSYNC pin interrupt': '使能 FSYNC 引脚中断',
  'Enable Auxiliary I2C bypass to host bus (e.g. magnetometer)':
    '使能辅助 I2C 旁路直通主机总线（常用于直读磁力计）',
  'Interrupt Enable Register': '中断使能寄存器',
  'FIFO buffer overflow interrupt enable': 'FIFO 缓冲区溢出中断使能',
  'Auxiliary I2C master interrupt enable': '辅助 I2C 主机中断使能',
  'Data Ready interrupt enable': '数据就绪 (DRDY) 中断使能',
  'User Control — FIFO & Auxiliary I2C Master Enables/Resets':
    '用户控制寄存器 — FIFO 与辅助 I2C 主机使能/复位',
  'Enable FIFO buffer': '使能 FIFO 缓冲区',
  'Enable Auxiliary I2C Master mode': '使能辅助 I2C 主机模式',
  'Always 0 on MPU-6050 (SPI disable on MPU-6000)':
    'MPU-6050 恒写 0（MPU-6000 用于禁用 SPI）',
  'Reset FIFO buffer (self-clearing)': '复位 FIFO 缓冲区（自清除）',
  'Reset I2C Master (self-clearing)': '复位辅助 I2C 主机（自清除）',
  'Reset all sensor signal paths': '复位所有传感器内部信号通路',
  'Device Identity Register (read-only; always returns 0x68 regardless of AD0)':
    '器件 ID 寄存器（只读；无论 AD0 接高或接低恒返回 0x68）',
  'Upper 6 bits of I2C address (0x34 -> register reads 0x68)':
    '7 位 I2C 地址高 6 位（值 0x34，整寄存器读出 0x68）',

  'Not internally connected': '内部悬空脚 (NC)',
  'Reserved Pin (Do Not Connect)': '保留引脚（严禁连接）',
  'InvenSense datasheet specifies RESV pins (19, 21, 22) must be left unconnected.':
    'InvenSense 手册明确要求 RESV 引脚（19、21、22）必须悬空，不可接电源、地或信号。',
  'Reserved — leave unconnected': '保留脚 — 必须保持悬空',
  'Optional external reference clock input (connect to GND if unused)':
    '可选外部参考时钟输入（不使用时接 GND）',
  'Auxiliary I2C master serial data (for external magnetometer)':
    '辅助 I2C 主机数据线（可外接三轴磁力计）',
  'Auxiliary I2C master serial clock': '辅助 I2C 主机时钟线',
  'Digital I/O reference supply (1.8V ±5% or tie to VDD; 10 nF bypass cap)':
    '数字 I/O 参考电源（1.8V ±5% 或与 VDD 短接；加 10 nF 旁路电容）',
  'I2C Slave Address LSB: GND -> 0x68, VLOGIC -> 0x69':
    'I2C 从机地址最低位：接 GND 为 0x68，接 VLOGIC 为 0x69',
  'Internal LDO filter capacitor pin (connect 0.1 uF X7R to GND)':
    '内部稳压 LDO 滤波电容脚（外接 0.1 µF X7R 电容到 GND）',
  'Frame synchronization digital input (tie to GND if unused)':
    '外部帧同步数字输入（不使用时接 GND）',
  'Interrupt digital output (configurable push-pull or open-drain)':
    '中断数字输出脚（可配推挽或开漏）',
  'Power supply 2.375-3.46V (0.1 uF ceramic decoupling cap)':
    '芯片供电 2.375-3.46V（就近加 0.1 µF 陶瓷去耦电容）',
  'Power supply ground': '电源地 (GND)',
  'Charge pump capacitor pin (connect 2.2 nF ceramic cap to GND)':
    '电荷泵电容引脚（需外接 2.2 nF 陶瓷电容至 GND）',
  'I2C Serial Clock (open-drain, pull up to VLOGIC)':
    'I2C 串行时钟（开漏，需上拉至 VLOGIC）',
  'I2C Serial Data (open-drain, pull up to VLOGIC)':
    'I2C 串行数据（开漏，需上拉至 VLOGIC）',
  'Mechanical thermal pad — follow InvenSense PCB land pattern (do not route signal traces beneath)':
    '机械散热焊盘 — 请按 InvenSense 封装规范设计，焊盘正下方勿走信号线',
  'Addr 0x68': 'I2C 地址 0x68',

  // === Sample CMSIS-SVD Descriptions ===
  'Sample CMSIS-SVD demonstrating derivedFrom, dual bitfield syntax, W1C, and Bit-31 unsigned safety.':
    'CMSIS-SVD 示例文件：演示 derivedFrom 继承展开、双格式位域、W1C 与 Bit 31 无符号安全。',
  '32-bit General-Purpose Timer 2': '32 位通用定时器 2 (TIM2)',
  'General-Purpose Timer 3 (derivedFrom TIM2, rebased to 0x40000400)':
    '通用定时器 3（继承自 TIM2，物理基址自动重映射至 0x40000400）',
  'Timer Control Register 1': '定时器控制寄存器 1',
  'UIF status bit remapping onto CNT[31]': '将 UIF 状态标志重映射至 CNT[31]',
  'No remapping': '不重映射',
  'Copy UIF to CNT bit 31': '将 UIF 拷贝至 CNT 寄存器 Bit 31',
  'Clock division ratio': '时钟分频比',
  'Counter direction': '计数方向',
  'Timer Status & Interrupt Flags (W1C example)':
    '定时器状态与中断标志寄存器（W1C 写 1 清零示例）',
  'Update interrupt flag (Write 1 to clear)': '更新中断标志（写 1 清除）',
  '32-bit Counter Register with Bit 31 UIF Copy Flag':
    '32 位计数器寄存器（含 Bit 31 UIF 拷贝只读标志）',
  'Read-only UIF Copy flag at Bit 31 (tests unsigned 0x80000000)':
    'Bit 31 只读 UIF 拷贝位（用于验证 0x80000000 无符号安全）',
  '31-bit counter value': '31 位计数器当前值',
};

/**
 * Translate built-in datasheet hardware text into Chinese when `locale === 'zh'`.
 * Preserves unknown / user-imported custom SVD descriptions as-is.
 */
export function localizeHwText(text: string | undefined, locale: Locale): string {
  if (!text) return '';
  if (locale === 'en') return text;

  const exact = HW_ZH_MAP[text];
  if (exact) return exact;

  // Dynamic patterns generated by GPIO pin array helpers
  const modeMatch = /^Port pin (\d+) direction & max output slew rate$/.exec(text);
  if (modeMatch?.[1]) {
    return `引脚 ${modeMatch[1]} 方向与最大输出翻转速率`;
  }
  const cnfMatch = /^Port pin (\d+) input\/output electrical configuration$/.exec(text);
  if (cnfMatch?.[1]) {
    return `引脚 ${cnfMatch[1]} 输入/输出电气模式配置`;
  }
  const idrMatch = /^Input data pin (\d+)$/.exec(text);
  if (idrMatch?.[1]) {
    return `引脚 ${idrMatch[1]} 采样输入电平`;
  }
  const odrMatch = /^Output data pin (\d+)$/.exec(text);
  if (odrMatch?.[1]) {
    return `引脚 ${odrMatch[1]} 输出数据位`;
  }
  const brMatch = /^Reset ODR bit \(write 1 to clear\) pin (\d+)$/.exec(text);
  if (brMatch?.[1]) {
    return `清除引脚 ${brMatch[1]} ODR 位（写 1 原子清零）`;
  }
  const bsMatch = /^Set ODR bit \(write 1 to set\) pin (\d+)$/.exec(text);
  if (bsMatch?.[1]) {
    return `置位引脚 ${bsMatch[1]} ODR 位（写 1 原子置高）`;
  }
  const lckMatch = /^Port configuration lock pin (\d+)$/.exec(text);
  if (lckMatch?.[1]) {
    return `锁定引脚 ${lckMatch[1]} 端口配置`;
  }

  // I2C address range strings
  if (text === '0x40 - 0x4F (A1, A0 configurable)') {
    return '0x40 - 0x4F（由 A1、A0 引脚配置）';
  }
  if (text === '0x68 (AD0=0) / 0x69 (AD0=1)') {
    return '0x68（AD0 接地）/ 0x69（AD0 接高）';
  }

  // Generic offline CMSIS-SVD pattern fallback for user-imported third-party .svd files
  const svdPatterns: Array<[RegExp, (...groups: string[]) => string]> = [
    [/^(.+?)\s+clock enable$/i, (m) => `${m} 时钟使能`],
    [/^(.+?)\s+interrupt enable$/i, (m) => `${m} 中断使能`],
    [/^(.+?)\s+interrupt flag$/i, (m) => `${m} 中断标志`],
    [/^(.+?)\s+DMA(?: request)? enable$/i, (m) => `${m} DMA 请求使能`],
    [/^(.+?)\s+enable$/i, (m) => `${m} 使能`],
    [/^(.+?)\s+disable$/i, (m) => `${m} 禁用`],
    [/^(.+?)\s+reset$/i, (m) => `${m} 复位`],
    [/^(.+?)\s+prescaler$/i, (m) => `${m} 预分频器`],
    [/^(.+?)\s+status register$/i, (m) => `${m} 状态寄存器`],
    [/^(.+?)\s+control register(\s+\d+)?$/i, (m, n = '') => `${m} 控制寄存器${n}`],
    [/^(.+?)\s+data register$/i, (m) => `${m} 数据寄存器`],
    [/^(.+?)\s+configuration register(\s+\d+)?$/i, (m, n = '') => `${m} 配置寄存器${n}`],
  ];
  for (const [pattern, builder] of svdPatterns) {
    const match = pattern.exec(text);
    if (match) {
      return builder(...match.slice(1));
    }
  }

  return text;
}

/**
 * Localize numeric parsing errors from `parseNumericInput` into Chinese when needed.
 */
export function localizeNumericError(errorMsg: string, locale: Locale): string {
  if (locale === 'en') return errorMsg;
  if (errorMsg === 'Empty numeric input') {
    return '数值输入不能为空';
  }
  if (errorMsg.startsWith('Negative values')) {
    return '无符号寄存器不支持输入负数';
  }
  const invalidMatch = /^Invalid numeric syntax: "(.+)"$/.exec(errorMsg);
  if (invalidMatch?.[1]) {
    return `数值格式无效："${invalidMatch[1]}"（支持 0x 十六进制、0b 二进制或无符号十进制）`;
  }
  const rangeMatch =
    /^Value out of range for (\d+)-bit unsigned integer \((.+)\)$/.exec(errorMsg);
  if (rangeMatch?.[1] && rangeMatch[2]) {
    return `数值超出 ${rangeMatch[1]} 位无符号整数范围（允许 ${rangeMatch[2]}）`;
  }
  return errorMsg;
}
