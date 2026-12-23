export type Locale = 'en' | 'zh';

export interface Translations {
  pageTitle: string;
  appSubtitle: string;
  tabRegister: string;
  tabPinout: string;
  importSvd: string;
  loadSampleSvd: string;
  loadSampleSvdTitle: string;
  dropSvdOverlayTitle: string;
  dropSvdOverlaySubtitle: string;
  chipSelectLabel: string;
  builtinGroup: string;
  importedGroup: string;
  offlineBadge: string;
  shortcutsTitle: string;
  languageSwitchLabel: string;

  // Register Workbench
  searchRegistersPlaceholder: string;
  peripheralsHeading: string;
  periphStats: (peripherals: number, registers: number) => string;
  noRegistersFound: string;
  addressLabel: string;
  copyAddrTooltip: string;
  i2cAddrLabel: string;
  regAddrLabel: string;
  widthLabel: string;
  resetValueLabel: string;
  modifiedBadge: string;
  resetBtn: string;
  zeroBtn: string;
  allOnesBtn: string;
  diffModeBtn: string;
  exitDiffModeBtn: string;
  allowRoOverride: string;
  hexLabel: string;
  binLabel: string;
  decLabel: string;
  copyHex: string;
  copied: string;
  customValueTag: string;
  beforeHexLabel: string;
  afterHexLabel: string;
  useResetAsBefore: string;
  swapSnapshots: string;
  diffSummaryTitle: string;
  changedBitsLabel: string;
  xorMaskLabel: string;
  noDifferences: string;
  bitGridTitle: string;
  reservedBitLabel: string;
  roWarningBanner: (bit: number, fieldName: string, access: string) => string;
  reservedWarningBanner: (bit: number) => string;
  fieldTableTitle: string;
  colBits: string;
  colField: string;
  colAccess: string;
  colValue: string;
  colReset: string;
  colDescription: string;
  colBefore: string;
  colAfter: string;
  codeGenTitle: string;
  scopeChanged: string;
  scopeNonZero: string;
  scopeAll: string;
  copyCCode: string;
  svdImportedToast: (name: string, pCount: number, rCount: number, derivedCount: number) => string;
  svdErrorPrefix: string;

  // Pinout Studio
  pinSearchPlaceholder: string;
  allDomains: string;
  loadExamplePinout: string;
  clearPinout: string;
  zoomFit: string;
  noPackageTitle: string;
  noPackageDesc: string;
  switchToStm32: string;
  selectedPinTitle: string;
  selectPinPrompt: string;
  pinNumberLabel: string;
  packageSideLabel: string;
  alternateFuncLabel: string;
  netLabelLabel: string;
  netLabelPlaceholder: string;
  pinNoteLabel: string;
  pinNotePlaceholder: string;
  clearPinBtn: string;
  fixedPinNote: string;
  fiveVoltBadge: string;
  remapBadge: string;
  hardwareNotesHeading: string;
  drcPanelTitle: string;
  drcClean: string;
  drcErrors: string;
  drcWarnings: string;
  drcInfo: string;
  exportHeading: string;
  exportHeaderBtn: string;
  exportMarkdownBtn: string;
  exportCsvBtn: string;
  previewClose: string;
  downloadFile: string;
  copyContent: string;
  assignedPinsCount: (assigned: number, total: number) => string;
  sides: Record<string, string>;
  domains: Record<string, string>;
}

const en: Translations = {
  pageTitle: 'RegPin — Embedded Register Bitfield & Pinout Workbench',
  appSubtitle: 'Register Bitfield & Pinout Workbench',
  tabRegister: 'Register Workbench',
  tabPinout: 'SVG Pinout Studio',
  importSvd: 'Import .SVD',
  loadSampleSvd: 'Sample SVD',
  loadSampleSvdTitle: 'Load built-in sample CMSIS-SVD (derivedFrom + Bit 31 + W1C)',
  dropSvdOverlayTitle: 'Drop CMSIS-SVD (.svd / .xml) file',
  dropSvdOverlaySubtitle: 'Parsed 100% locally in your browser — zero network upload',
  chipSelectLabel: 'Target Device',
  builtinGroup: 'Built-in Verified Chips',
  importedGroup: 'Imported CMSIS-SVD',
  offlineBadge: '100% Offline',
  shortcutsTitle: 'Shortcuts: 1/2 Switch View · / Search · R Reset Register · D Toggle Diff',
  languageSwitchLabel: 'Switch UI language',

  searchRegistersPlaceholder: 'Search peripheral, register, field, or 0x addr… (/)',
  peripheralsHeading: 'Peripherals',
  periphStats: (p, r) => `${p}P · ${r}R`,
  noRegistersFound: 'No matching peripherals or registers',
  addressLabel: 'Phys Addr',
  copyAddrTooltip: 'Click to copy physical address',
  i2cAddrLabel: 'I2C 7-bit',
  regAddrLabel: 'Reg Addr',
  widthLabel: 'Width',
  resetValueLabel: 'Reset',
  modifiedBadge: 'MODIFIED',
  resetBtn: 'Reset',
  zeroBtn: '0x0',
  allOnesBtn: 'All 1s',
  diffModeBtn: 'Hex Diff',
  exitDiffModeBtn: 'Exit Diff',
  allowRoOverride: 'Allow RO/Resv Click',
  hexLabel: 'HEX',
  binLabel: 'BIN',
  decLabel: 'UDEC',
  copyHex: 'Copy',
  copied: 'Copied',
  customValueTag: 'Custom',
  beforeHexLabel: 'Before (Snapshot A)',
  afterHexLabel: 'After (Snapshot B)',
  useResetAsBefore: 'Reset → A',
  swapSnapshots: 'Swap A ↔ B',
  diffSummaryTitle: 'Snapshot Diff Analysis',
  changedBitsLabel: 'Changed Bits',
  xorMaskLabel: 'XOR Mask',
  noDifferences: 'Snapshots A and B are identical.',
  bitGridTitle: 'Interactive Bit Map',
  reservedBitLabel: 'Reserved',
  roWarningBanner: (bit, fieldName, access) =>
    `Bit ${bit} (${fieldName}) is ${access} (Read-Only). Hardware ignores writes; enable "Allow RO/Resv Click" or paste Hex directly to decode memory dumps.`,
  reservedWarningBanner: (bit) =>
    `Bit ${bit} is Reserved. Datasheet requires keeping reset value; enable "Allow RO/Resv Click" to inspect non-zero raw dumps.`,
  fieldTableTitle: 'Bitfield Decoder',
  colBits: 'Bits',
  colField: 'Field',
  colAccess: 'Access',
  colValue: 'Value / Enum',
  colReset: 'Reset',
  colDescription: 'Description',
  colBefore: 'Before (A)',
  colAfter: 'After (B)',
  codeGenTitle: 'CMSIS C Code Generator',
  scopeChanged: 'Changed',
  scopeNonZero: 'Non-Zero',
  scopeAll: 'All RW',
  copyCCode: 'Copy C',
  svdImportedToast: (name, pCount, rCount, derivedCount) =>
    `Parsed ${name}: ${pCount} peripherals (${derivedCount} derivedFrom expanded), ${rCount} registers.`,
  svdErrorPrefix: 'SVD Parse Error',

  pinSearchPlaceholder: 'Search pin, peripheral, signal (e.g. I2C1, ADC, PWM)…',
  allDomains: 'All',
  loadExamplePinout: 'Load Example',
  clearPinout: 'Clear',
  zoomFit: 'Fit',
  noPackageTitle: 'No Physical Package Metadata',
  noPackageDesc:
    'CMSIS-SVD files describe peripheral registers and memory maps, but do not include IC package pinouts. Switch to a built-in chip (STM32F103C8T6, ESP32-C3, INA219, MPU6050) to plan physical pinouts.',
  switchToStm32: 'Open STM32F103C8T6 LQFP48',
  selectedPinTitle: 'Pin Configurator',
  selectPinPrompt: 'Click any pin on the IC package to assign Alternate Function and Net Label.',
  pinNumberLabel: 'Pin #',
  packageSideLabel: 'Side',
  alternateFuncLabel: 'Alternate Function',
  netLabelLabel: 'Net Label',
  netLabelPlaceholder: 'e.g. NET_I2C_SDA',
  pinNoteLabel: 'Engineering Note',
  pinNotePlaceholder: 'e.g. 4.7k pull-up to 3V3',
  clearPinBtn: 'Reset Pin',
  fixedPinNote: 'Fixed electrical pin (multiplexing locked; Net Label editable)',
  fiveVoltBadge: '5V-Tol',
  remapBadge: 'REMAP',
  hardwareNotesHeading: 'Hardware / Electrical Notes',
  drcPanelTitle: 'Hardware DRC',
  drcClean: '0 conflicts — all assigned pins pass hardware DRC checks.',
  drcErrors: 'Errors',
  drcWarnings: 'Warnings',
  drcInfo: 'Info',
  exportHeading: 'Export Pinout',
  exportHeaderBtn: 'board_pins.h',
  exportMarkdownBtn: 'Markdown',
  exportCsvBtn: 'CSV',
  previewClose: 'Close',
  downloadFile: 'Download',
  copyContent: 'Copy',
  assignedPinsCount: (assigned, total) => `${assigned} / ${total} configured`,
  sides: {
    left: 'LEFT',
    right: 'RIGHT',
    top: 'TOP',
    bottom: 'BOTTOM',
    epad: 'EPAD',
  },
  domains: {
    power: 'Power',
    gnd: 'GND',
    analog: 'Analog',
    uart: 'UART',
    spi: 'SPI',
    i2c: 'I2C',
    timer: 'Timer/PWM',
    debug: 'Debug',
    boot: 'Boot/Strap',
    clock: 'Clock',
    reset: 'Reset',
    gpio: 'GPIO',
    rf: 'RF',
    can: 'CAN',
    usb: 'USB',
    nc: 'NC/Resv',
  },
};

const zh: Translations = {
  pageTitle: 'RegPin — 嵌入式寄存器位域解码 & 封装引脚规划工作台',
  appSubtitle: '寄存器位域解码 & 封装引脚规划工作台',
  tabRegister: '寄存器工作台',
  tabPinout: '封装引脚规划',
  importSvd: '导入 .SVD',
  loadSampleSvd: '示例 SVD',
  loadSampleSvdTitle: '载入内置标准 CMSIS-SVD 示例（含 derivedFrom + Bit 31 + W1C）',
  dropSvdOverlayTitle: '松开鼠标即可解析 CMSIS-SVD (.svd / .xml) 文件',
  dropSvdOverlaySubtitle: '100% 本地浏览器解析，不上传任何文件',
  chipSelectLabel: '目标芯片',
  builtinGroup: '内置核验芯片库',
  importedGroup: '已导入 CMSIS-SVD',
  offlineBadge: '纯离线运行',
  shortcutsTitle: '快捷键：1/2 切换工作台 · / 搜索 · R 复位寄存器 · D 开关快照对比',
  languageSwitchLabel: '切换界面语言',

  searchRegistersPlaceholder: '模糊搜索外设、寄存器、位域或 0x 地址… (/)',
  peripheralsHeading: '外设列表',
  periphStats: (p, r) => `${p} 外设 · ${r} 寄存器`,
  noRegistersFound: '未匹配到外设或寄存器',
  addressLabel: '物理地址',
  copyAddrTooltip: '点击复制物理地址',
  i2cAddrLabel: 'I2C 7位地址',
  regAddrLabel: '寄存器地址',
  widthLabel: '位宽',
  resetValueLabel: '复位值',
  modifiedBadge: '已修改',
  resetBtn: '复位',
  zeroBtn: '清零',
  allOnesBtn: '全置1',
  diffModeBtn: '快照 Diff',
  exitDiffModeBtn: '退出 Diff',
  allowRoOverride: '允许点击 RO/保留位',
  hexLabel: 'HEX 十六进制',
  binLabel: 'BIN 二进制',
  decLabel: '无符号十进制',
  copyHex: '复制',
  copied: '已复制',
  customValueTag: '自定义值',
  beforeHexLabel: '变更前 (快照 A)',
  afterHexLabel: '变更后 (快照 B)',
  useResetAsBefore: '复位值 → A',
  swapSnapshots: '交换 A ↔ B',
  diffSummaryTitle: '寄存器快照差异分析',
  changedBitsLabel: '变化位',
  xorMaskLabel: 'XOR 异或掩码',
  noDifferences: '快照 A 与快照 B 完全一致。',
  bitGridTitle: '交互式位图',
  reservedBitLabel: '保留位',
  roWarningBanner: (bit, fieldName, access) =>
    `Bit ${bit}（${fieldName}）为 ${access} 只读位，硬件写入无效；如需分析抓包快照，可直接输入 Hex 或勾选“允许点击 RO/保留位”。`,
  reservedWarningBanner: (bit) =>
    `Bit ${bit} 为手册保留位（Reserved），应保持复位值；如需分析异常抓包数据，可勾选“允许点击 RO/保留位”。`,
  fieldTableTitle: '位域解码明细',
  colBits: '位段',
  colField: '位域名称',
  colAccess: '权限',
  colValue: '当前值 / 枚举',
  colReset: '复位值',
  colDescription: '功能说明',
  colBefore: '变更前 (A)',
  colAfter: '变更后 (B)',
  codeGenTitle: 'CMSIS C 代码生成',
  scopeChanged: '仅变更位域',
  scopeNonZero: '非零位域',
  scopeAll: '全部可写',
  copyCCode: '复制 C 代码',
  svdImportedToast: (name, pCount, rCount, derivedCount) =>
    `已解析 ${name}：共 ${pCount} 个外设（展开 ${derivedCount} 个 derivedFrom 继承），${rCount} 个寄存器。`,
  svdErrorPrefix: 'SVD 解析失败',

  pinSearchPlaceholder: '搜索引脚、外设或信号（如 I2C1、ADC、PWM）…',
  allDomains: '全部',
  loadExamplePinout: '载入示例连线',
  clearPinout: '清空',
  zoomFit: '适配视图',
  noPackageTitle: '无物理封装引脚数据',
  noPackageDesc:
    '标准 CMSIS-SVD 仅包含外设寄存器与内存映射，不包含物理封装引脚信息。请切换到内置芯片（STM32F103C8T6、ESP32-C3、INA219、MPU6050）体验引脚规划与 DRC 检查。',
  switchToStm32: '切换到 STM32F103C8T6 (LQFP48)',
  selectedPinTitle: '引脚属性配置',
  selectPinPrompt: '点击左侧芯片封装图上的任意引脚，即可配置复用功能与网络名。',
  pinNumberLabel: '引脚号',
  packageSideLabel: '封装边',
  alternateFuncLabel: '复用功能 (AF)',
  netLabelLabel: '自定义网络名 (Net Label)',
  netLabelPlaceholder: '例如 NET_I2C_SDA',
  pinNoteLabel: '硬件备注',
  pinNotePlaceholder: '例如 4.7k 上拉至 3.3V',
  clearPinBtn: '恢复默认',
  fixedPinNote: '固定电气引脚（复用功能锁定，仍可标注网络名）',
  fiveVoltBadge: '5V耐压',
  remapBadge: '重映射',
  hardwareNotesHeading: '硬件与电气注意事项',
  drcPanelTitle: '实时硬件 DRC 检查',
  drcClean: '0 项冲突 — 当前所有引脚配置均通过硬件 DRC 规则检查。',
  drcErrors: '错误',
  drcWarnings: '警告',
  drcInfo: '提示',
  exportHeading: '一键导出',
  exportHeaderBtn: 'board_pins.h',
  exportMarkdownBtn: 'Markdown 表',
  exportCsvBtn: 'CSV 表格',
  previewClose: '关闭',
  downloadFile: '下载文件',
  copyContent: '复制全文',
  assignedPinsCount: (assigned, total) => `已配置 ${assigned} / ${total} 脚`,
  sides: {
    left: '左侧',
    right: '右侧',
    top: '顶部',
    bottom: '底部',
    epad: '中心焊盘',
  },
  domains: {
    power: '电源',
    gnd: '地线',
    analog: '模拟/ADC',
    uart: 'UART',
    spi: 'SPI',
    i2c: 'I2C',
    timer: '定时器/PWM',
    debug: '调试 SWD/JTAG',
    boot: '启动/Strapping',
    clock: '时钟晶振',
    reset: '复位',
    gpio: '通用 GPIO',
    rf: '射频 RF',
    can: 'CAN',
    usb: 'USB',
    nc: '悬空/保留',
  },
};

export const TRANSLATIONS: Record<Locale, Translations> = { en, zh };
