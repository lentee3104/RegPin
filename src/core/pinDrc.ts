import type {
  DrcIssue,
  PackageSpec,
  PinAssignment,
  PinDef,
} from './types';
import { localizeHwText } from '../i18n/hardwareZh';
import type { Locale } from '../i18n/translations';

const VALID_C_IDENT = /^[A-Za-z_][A-Za-z0-9_]*$/;

/**
 * Evaluate all hardware pin-multiplexing & electrical Design Rule Checks (DRC)
 * for a chip package and its current pin assignments.
 */
export function runPinDrc(
  pkg: PackageSpec | undefined,
  assignments: Record<number, PinAssignment>,
  locale: Locale = 'en'
): DrcIssue[] {
  if (!pkg) return [];

  const isZh = locale === 'zh';
  const issues: DrcIssue[] = [];
  const pinByNumber = new Map<number, PinDef>();
  for (const pin of pkg.pins) {
    pinByNumber.set(pin.number, pin);
  }

  // Track exclusive peripheral signals mapped across pins
  const signalUsage = new Map<string, number[]>();
  // Track custom net labels on non-power/gnd pins
  const netLabelUsage = new Map<string, number[]>();

  for (const pin of pkg.pins) {
    const assign = assignments[pin.number];
    if (!assign) continue;

    const trimmedNet = assign.netLabel.trim();
    const selectedFnObj = pin.functions.find(
      (f) => f.name === assign.selectedFunction
    );
    const hasActiveAssignment =
      Boolean(trimmedNet) ||
      (assign.selectedFunction && assign.selectedFunction !== pin.defaultFunction);

    if (!hasActiveAssignment) continue;

    // 1. Track exclusive peripheral bus signals (e.g. I2C1_SDA, USART1_TX, SPI1_SCK)
    if (selectedFnObj?.signal) {
      const list = signalUsage.get(selectedFnObj.signal) ?? [];
      list.push(pin.number);
      signalUsage.set(selectedFnObj.signal, list);
    }

    // 2. Track custom net labels & validate C identifier cleanliness
    if (trimmedNet) {
      if (!VALID_C_IDENT.test(trimmedNet)) {
        issues.push({
          id: `invalid-ident-${pin.number}`,
          code: 'INVALID_NET_IDENTIFIER',
          severity: 'warning',
          pinNumbers: [pin.number],
          netLabel: trimmedNet,
          title: isZh
            ? `引脚 #${pin.designator} 的网络名 "${trimmedNet}" 不符合 C 标识符规范`
            : `Non-C identifier "${trimmedNet}" on Pin ${pin.designator}`,
          detail: isZh
            ? `网络名 "${trimmedNet}" 包含 C 语言宏非法字符，导出 board_pins.h 时将自动净化替换。`
            : `Net label "${trimmedNet}" contains characters invalid in C macros; board_pins.h export will sanitize it.`,
        });
      }

      if (
        pin.defaultDomain !== 'power' &&
        pin.defaultDomain !== 'gnd' &&
        pin.defaultDomain !== 'nc'
      ) {
        const key = trimmedNet.toUpperCase();
        const pinsWithNet = netLabelUsage.get(key) ?? [];
        pinsWithNet.push(pin.number);
        netLabelUsage.set(key, pinsWithNet);
      }
    }

    // 3. Hardware pin constraint warnings (Strapping, Debug, Oscillator, Flash, RTC limit, Reserved)
    if (pin.warnings && pin.warnings.length > 0) {
      for (const warn of pin.warnings) {
        const localizedDetail = localizeHwText(warn.detail, locale);
        if (warn.kind === 'debug') {
          // Only warn when user repurposes a debug pin away from debug function
          const isStillDebug = selectedFnObj?.domain === 'debug';
          if (!isStillDebug) {
            issues.push({
              id: `debug-${pin.number}`,
              code: 'DEBUG_PIN_USED',
              severity: 'warning',
              pinNumbers: [pin.number],
              signal: assign.selectedFunction,
              netLabel: trimmedNet || undefined,
              title: isZh
                ? `调试接口引脚 ${pin.name}（Pin #${pin.designator}）被复用占用`
                : `Debug interface pin ${pin.name} (Pin ${pin.designator}) repurposed`,
              detail: localizedDetail,
            });
          }
        } else if (warn.kind === 'strapping') {
          issues.push({
            id: `strap-${pin.number}`,
            code: 'STRAPPING_PIN_USED',
            severity: 'warning',
            pinNumbers: [pin.number],
            signal: assign.selectedFunction,
            netLabel: trimmedNet || undefined,
            title: isZh
              ? `启动配置脚 (Strapping) ${pin.name}（Pin #${pin.designator}）已分配`
              : `Boot strapping pin ${pin.name} (Pin ${pin.designator}) assigned`,
            detail: localizedDetail,
          });
        } else if (warn.kind === 'osc') {
          const isStillClock = selectedFnObj?.domain === 'clock';
          if (!isStillClock) {
            issues.push({
              id: `osc-${pin.number}`,
              code: 'OSC_PIN_USED',
              severity: 'warning',
              pinNumbers: [pin.number],
              signal: assign.selectedFunction,
              netLabel: trimmedNet || undefined,
              title: isZh
                ? `外部晶振引脚 ${pin.name}（Pin #${pin.designator}）被用作 GPIO`
                : `External crystal pin ${pin.name} (Pin ${pin.designator}) used as GPIO`,
              detail: localizedDetail,
            });
          }
        } else if (warn.kind === 'flash') {
          issues.push({
            id: `flash-${pin.number}`,
            code: 'FLASH_PIN_USED',
            severity: 'error',
            pinNumbers: [pin.number],
            signal: assign.selectedFunction,
            netLabel: trimmedNet || undefined,
            title: isZh
              ? `片内 SPI Flash 专用脚 ${pin.name}（Pin #${pin.designator}）冲突`
              : `Internal SPI flash pin ${pin.name} (Pin ${pin.designator}) conflict`,
            detail: localizedDetail,
          });
        } else if (warn.kind === 'rtc_limit') {
          issues.push({
            id: `rtc-${pin.number}`,
            code: 'RTC_DOMAIN_LIMIT',
            severity: 'info',
            pinNumbers: [pin.number],
            signal: assign.selectedFunction,
            netLabel: trimmedNet || undefined,
            title: isZh
              ? `RTC 备份域引脚 ${pin.name}（Pin #${pin.designator}）存在 3 mA 限流约束`
              : `RTC backup domain current limit on ${pin.name} (Pin ${pin.designator})`,
            detail: localizedDetail,
          });
        } else if (warn.kind === 'reserved') {
          issues.push({
            id: `resv-${pin.number}`,
            code: 'RESERVED_PIN_ASSIGNED',
            severity: 'error',
            pinNumbers: [pin.number],
            netLabel: trimmedNet || undefined,
            title: isZh
              ? `保留 / 悬空脚 ${pin.name}（Pin #${pin.designator}）严禁驱动或接线`
              : `Reserved / NC pin ${pin.name} (Pin ${pin.designator}) should not be driven`,
            detail: localizedDetail,
          });
        }
      }
    }
  }

  // 4. Duplicate exclusive peripheral signals across multiple pins -> ERROR
  for (const [signal, pinNums] of signalUsage.entries()) {
    if (pinNums.length > 1) {
      const pinLabels = pinNums
        .map((n) => {
          const p = pinByNumber.get(n);
          return p ? `${p.name} (#${p.designator})` : `#${n}`;
        })
        .join(', ');
      issues.push({
        id: `dup-signal-${signal}`,
        code: 'DUPLICATE_SIGNAL',
        severity: 'error',
        pinNumbers: pinNums,
        signal,
        title: isZh
          ? `外设信号 "${signal}" 重复映射到 ${pinNums.length} 个引脚`
          : `Duplicate peripheral signal "${signal}" mapped to ${pinNums.length} pins`,
        detail: isZh
          ? `信号 ${signal} 同时分配给了 ${pinLabels}。同一外设通道在同一时刻只能路由至单个物理引脚映射。`
          : `Signal ${signal} is assigned simultaneously to ${pinLabels}. A peripheral channel can only be routed to one physical pin mapping at a time.`,
      });
    }
  }

  // 5. Duplicate custom net label across multiple signal pins -> WARNING
  for (const [netUpper, pinNums] of netLabelUsage.entries()) {
    if (pinNums.length > 1) {
      const pinLabels = pinNums
        .map((n) => {
          const p = pinByNumber.get(n);
          return p ? `${p.name} (#${p.designator})` : `#${n}`;
        })
        .join(', ');
      issues.push({
        id: `dup-net-${netUpper}`,
        code: 'DUPLICATE_NET_LABEL',
        severity: 'warning',
        pinNumbers: pinNums,
        netLabel: netUpper,
        title: isZh
          ? `多个引脚重复使用网络名 "${netUpper}"（${pinLabels}）`
          : `Duplicate net label "${netUpper}" on pins ${pinLabels}`,
        detail: isZh
          ? `多个信号引脚共用了网络名 "${netUpper}"，请确认硬件无电平冲突且 C 宏定义不重名。`
          : `Multiple signal pins share net label "${netUpper}". Verify that electrical contention will not occur and that C macro names stay distinct.`,
      });
    }
  }

  // Sort by severity: error -> warning -> info
  const rank: Record<DrcIssue['severity'], number> = {
    error: 0,
    warning: 1,
    info: 2,
  };
  issues.sort((a, b) => rank[a.severity] - rank[b.severity]);

  return issues;
}

/**
 * Helper to return the highest severity DRC issue affecting a specific pin.
 */
export function getPinWorstSeverity(
  pinNumber: number,
  issues: DrcIssue[]
): DrcIssue['severity'] | undefined {
  let worst: DrcIssue['severity'] | undefined;
  for (const issue of issues) {
    if (!issue.pinNumbers.includes(pinNumber)) continue;
    if (issue.severity === 'error') return 'error';
    if (issue.severity === 'warning') worst = 'warning';
    else if (!worst) worst = 'info';
  }
  return worst;
}
