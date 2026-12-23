import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeftRight,
  Check,
  ChevronDown,
  ChevronRight,
  Code2,
  Copy,
  GitCompare,
  RotateCcw,
  Search,
} from 'lucide-react';
import {
  diffRegisters,
  extractField,
  formatBin,
  formatDec,
  formatHex,
  formatShortHex,
  insertField,
  maskToWidth,
  parseNumericInput,
  toggleBit,
  widthMask,
} from '../core/bitMath';
import { generateRegisterCCode, type CodeGenOptions } from '../core/codeGen';
import { searchPeripherals } from '../core/svdParser';
import type {
  ChipDefinition,
  PeripheralDef,
  RegisterDef,
  RegisterField,
} from '../core/types';
import { localizeHwText, localizeNumericError } from '../i18n/hardwareZh';
import type { Locale, Translations } from '../i18n/translations';
import { ACCESS_BADGE_STYLES, getFieldColor } from '../ui/colors';
import { BitGrid } from './BitGrid';

interface RegisterWorkbenchProps {
  chip: ChipDefinition;
  registerValues: Record<string, number>;
  onChangeRegisterValue: (regKey: string, nextValue: number) => void;
  locale: Locale;
  t: Translations;
  searchInputRef?: React.RefObject<HTMLInputElement | null>;
  diffMode: boolean;
  onToggleDiffMode: () => void;
}

export function makeRegisterKey(
  chipId: string,
  peripheralName: string,
  registerName: string
): string {
  return `${chipId}::${peripheralName}::${registerName}`;
}

export const RegisterWorkbench: React.FC<RegisterWorkbenchProps> = ({
  chip,
  registerValues,
  onChangeRegisterValue,
  locale,
  t,
  searchInputRef,
  diffMode,
  onToggleDiffMode,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [collapsedPeriphs, setCollapsedPeriphs] = useState<Record<string, boolean>>({});
  const [selectedPeripheralName, setSelectedPeripheralName] = useState<string>(
    chip.peripherals[0]?.name ?? ''
  );
  const [selectedRegisterName, setSelectedRegisterName] = useState<string>(
    chip.peripherals[0]?.registers[0]?.name ?? ''
  );

  const [hoveredFieldName, setHoveredFieldName] = useState<string | null>(null);
  const [allowRoOverride, setAllowRoOverride] = useState(false);
  const [protectedWarning, setProtectedWarning] = useState<string | null>(null);

  // Sync local chip change -> select first peripheral & register
  useEffect(() => {
    const firstP = chip.peripherals[0];
    setSelectedPeripheralName(firstP?.name ?? '');
    setSelectedRegisterName(firstP?.registers[0]?.name ?? '');
    setSearchQuery('');
    setCollapsedPeriphs({});
    setProtectedWarning(null);
  }, [chip.id, chip.peripherals]);

  const filteredPeripherals = useMemo(
    () => searchPeripherals(chip.peripherals, searchQuery),
    [chip.peripherals, searchQuery]
  );

  const activePeripheral: PeripheralDef | undefined = useMemo(() => {
    return (
      chip.peripherals.find((p) => p.name === selectedPeripheralName) ??
      chip.peripherals[0]
    );
  }, [chip.peripherals, selectedPeripheralName]);

  const activeRegister: RegisterDef | undefined = useMemo(() => {
    if (!activePeripheral) return undefined;
    return (
      activePeripheral.registers.find((r) => r.name === selectedRegisterName) ??
      activePeripheral.registers[0]
    );
  }, [activePeripheral, selectedRegisterName]);

  const regKey =
    activePeripheral && activeRegister
      ? makeRegisterKey(chip.id, activePeripheral.name, activeRegister.name)
      : '';

  const currentValue = activeRegister
    ? registerValues[regKey] ?? activeRegister.resetValue
    : 0;

  // Snapshot A for Before-vs-After Hex Diff mode (per register)
  const [beforeSnapshots, setBeforeSnapshots] = useState<Record<string, number>>({});
  const beforeValue = activeRegister
    ? beforeSnapshots[regKey] ?? activeRegister.resetValue
    : 0;

  // Text input states for Hex / Bin / Dec & Diff inputs
  const [hexDraft, setHexDraft] = useState('');
  const [binDraft, setBinDraft] = useState('');
  const [decDraft, setDecDraft] = useState('');
  const [inputError, setInputError] = useState<string | null>(null);

  const [beforeHexDraft, setBeforeHexDraft] = useState('');
  const [afterHexDraft, setAfterHexDraft] = useState('');
  const [diffInputError, setDiffInputError] = useState<string | null>(null);

  const [codeScope, setCodeScope] = useState<CodeGenOptions['scope']>('changed');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const copiedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!activeRegister) return;
    setHexDraft(formatHex(currentValue, activeRegister.size));
    setBinDraft(formatBin(currentValue, activeRegister.size, true));
    setDecDraft(formatDec(currentValue, activeRegister.size));
    setAfterHexDraft(formatHex(currentValue, activeRegister.size));
    setInputError(null);
  }, [currentValue, activeRegister]);

  useEffect(() => {
    if (!activeRegister) return;
    setBeforeHexDraft(formatHex(beforeValue, activeRegister.size));
    setDiffInputError(null);
  }, [beforeValue, activeRegister]);

  useEffect(() => {
    setProtectedWarning(null);
  }, [regKey]);

  const triggerCopy = (id: string, text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedId(id);
    if (copiedTimerRef.current) window.clearTimeout(copiedTimerRef.current);
    copiedTimerRef.current = window.setTimeout(() => setCopiedId(null), 1600);
  };

  // Keyboard shortcut 'R' to reset current register
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }
      if ((e.key === 'r' || e.key === 'R') && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (activeRegister && regKey) {
          e.preventDefault();
          onChangeRegisterValue(regKey, activeRegister.resetValue);
          setProtectedWarning(null);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeRegister, regKey, onChangeRegisterValue]);

  const handleNumericEdit = (
    raw: string,
    setter: React.Dispatch<React.SetStateAction<string>>,
    kind: 'hex' | 'bin' | 'dec'
  ) => {
    setter(raw);
    if (!activeRegister || !regKey) return;

    let normalized = raw.trim();
    if (kind === 'hex' && normalized && !/^0[xX]/.test(normalized) && /^[0-9a-fA-F_\s]+$/.test(normalized)) {
      normalized = '0x' + normalized;
    } else if (kind === 'bin' && normalized && !/^0[bB]/.test(normalized) && /^[01_\s]+$/.test(normalized)) {
      normalized = '0b' + normalized;
    }

    const res = parseNumericInput(normalized, activeRegister.size);
    if (res.ok) {
      setInputError(null);
      onChangeRegisterValue(regKey, res.value);
    } else {
      setInputError(localizeNumericError(res.error, locale));
    }
  };

  const handleDiffHexEdit = (raw: string, which: 'before' | 'after') => {
    if (which === 'before') setBeforeHexDraft(raw);
    else setAfterHexDraft(raw);

    if (!activeRegister || !regKey) return;
    let normalized = raw.trim();
    if (normalized && !/^0[xX]/.test(normalized) && /^[0-9a-fA-F_\s]+$/.test(normalized)) {
      normalized = '0x' + normalized;
    }

    const res = parseNumericInput(normalized, activeRegister.size);
    if (res.ok) {
      setDiffInputError(null);
      if (which === 'before') {
        setBeforeSnapshots((prev) => ({ ...prev, [regKey]: res.value }));
      } else {
        onChangeRegisterValue(regKey, res.value);
      }
    } else {
      setDiffInputError(localizeNumericError(res.error, locale));
    }
  };

  const handleBitClick = (
    bitIndex: number,
    owningField: RegisterField | undefined
  ) => {
    if (!activeRegister || !regKey) return;
    if (!owningField) {
      if (!allowRoOverride) {
        setProtectedWarning(t.reservedWarningBanner(bitIndex));
        return;
      }
    } else if (owningField.access === 'RO' && !allowRoOverride) {
      setProtectedWarning(
        t.roWarningBanner(bitIndex, owningField.name, owningField.access)
      );
      return;
    }

    setProtectedWarning(null);
    const next = toggleBit(currentValue, bitIndex, activeRegister.size);
    onChangeRegisterValue(regKey, next);
  };

  const handleFieldValueChange = (field: RegisterField, nextFieldVal: number) => {
    if (!activeRegister || !regKey) return;
    if (field.access === 'RO' && !allowRoOverride) {
      setProtectedWarning(
        t.roWarningBanner(field.bitOffset, field.name, field.access)
      );
      return;
    }
    setProtectedWarning(null);
    const next = insertField(
      currentValue,
      field.bitOffset,
      field.bitWidth,
      nextFieldVal,
      activeRegister.size
    );
    onChangeRegisterValue(regKey, next);
  };

  const diffResult = useMemo(() => {
    if (!activeRegister) return null;
    return diffRegisters(
      beforeValue,
      currentValue,
      activeRegister.fields,
      activeRegister.size
    );
  }, [activeRegister, beforeValue, currentValue]);

  const generatedCCode = useMemo(() => {
    if (!activePeripheral || !activeRegister) return '';
    return generateRegisterCCode(
      chip,
      activePeripheral,
      activeRegister,
      currentValue,
      { scope: codeScope }
    );
  }, [chip, activePeripheral, activeRegister, currentValue, codeScope]);

  const isModified = activeRegister
    ? maskToWidth(currentValue, activeRegister.size) !==
      maskToWidth(activeRegister.resetValue, activeRegister.size)
    : false;

  const isI2c =
    chip.busType === 'I2C' || activePeripheral?.busType === 'I2C';

  return (
    <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
      {/* Left Sidebar: Peripheral & Register Explorer */}
      <aside className="flex w-full shrink-0 flex-col border-b border-[#243044] bg-[#0d121a] lg:w-72 lg:border-r lg:border-b-0">
        <div className="border-b border-[#1f2a3c] p-2.5">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.searchRegistersPlaceholder}
              className="w-full rounded-md border border-[#243044] bg-[#131924] py-1.5 pr-3 pl-8 font-mono text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-cyan-500/70"
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
            <span className="font-medium uppercase tracking-wider text-slate-500">
              {t.peripheralsHeading}
            </span>
            <span className="font-mono text-slate-400">
              {t.periphStats(
                chip.peripherals.length,
                chip.peripherals.reduce((acc, p) => acc + p.registers.length, 0)
              )}
            </span>
          </div>
        </div>

        <div className="max-h-56 overflow-y-auto p-1.5 lg:max-h-none lg:flex-1">
          {filteredPeripherals.length === 0 ? (
            <div className="px-3 py-8 text-center text-xs text-slate-500">
              {t.noRegistersFound}
            </div>
          ) : (
            filteredPeripherals.map((periph) => {
              const isCollapsed = Boolean(collapsedPeriphs[periph.name]) && !searchQuery;
              return (
                <div key={periph.name} className="mb-1">
                  <button
                    type="button"
                    onClick={() =>
                      setCollapsedPeriphs((prev) => ({
                        ...prev,
                        [periph.name]: !prev[periph.name],
                      }))
                    }
                    className="flex w-full items-center justify-between rounded px-2 py-1.5 text-left transition hover:bg-[#161e2c]"
                  >
                    <div className="flex min-w-0 items-center gap-1.5">
                      {isCollapsed ? (
                        <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                      ) : (
                        <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                      )}
                      <span className="truncate font-mono text-xs font-semibold text-slate-200">
                        {periph.name}
                      </span>
                      {periph.derivedFrom && (
                        <span
                          title={`derivedFrom ${periph.derivedFrom}`}
                          className="rounded bg-violet-500/15 px-1 font-mono text-[9px] text-violet-300"
                        >
                          ←{periph.derivedFrom}
                        </span>
                      )}
                    </div>
                    <span className="ml-2 shrink-0 font-mono text-[10px] text-slate-500">
                      {periph.busType === 'I2C' && periph.i2cAddress !== undefined
                        ? `I2C ${formatHex(periph.i2cAddress, 8)}`
                        : formatHex(periph.baseAddress, 32)}
                    </span>
                  </button>

                  {!isCollapsed && (
                    <div className="mt-0.5 space-y-0.5 pl-4">
                      {periph.registers.map((r) => {
                        const rKey = makeRegisterKey(chip.id, periph.name, r.name);
                        const isSelected =
                          activePeripheral?.name === periph.name &&
                          activeRegister?.name === r.name;
                        const val = registerValues[rKey] ?? r.resetValue;
                        const regModified = val !== r.resetValue;

                        return (
                          <button
                            key={r.name}
                            type="button"
                            onClick={() => {
                              setSelectedPeripheralName(periph.name);
                              setSelectedRegisterName(r.name);
                            }}
                            className={`flex w-full items-center justify-between rounded px-2 py-1 text-left font-mono text-xs transition ${
                              isSelected
                                ? 'bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-500/40'
                                : 'text-slate-400 hover:bg-[#141c28] hover:text-slate-200'
                            }`}
                          >
                            <span className="flex min-w-0 items-center gap-1.5">
                              <span className="truncate">{r.name}</span>
                              {regModified && (
                                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                              )}
                            </span>
                            <span className="ml-2 shrink-0 text-[10px] text-slate-500">
                              +{formatShortHex(r.addressOffset)}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </aside>

      {/* Main Workbench Area */}
      <main className="flex min-w-0 flex-1 flex-col overflow-y-auto bg-[#0a0e14] p-3 lg:p-4">
        {!activePeripheral || !activeRegister ? (
          <div className="flex flex-1 items-center justify-center text-sm text-slate-500">
            {t.noRegistersFound}
          </div>
        ) : (
          <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-3.5">
            {/* Top Register Metadata & Quick Action Bar */}
            <section className="rounded-lg border border-[#243044] bg-[#11161f] p-3.5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="font-mono text-base font-bold text-slate-100">
                      {activePeripheral.name}
                      <span className="text-slate-500">{isI2c ? '.' : '->'}</span>
                      <span className="text-cyan-300">{activeRegister.name}</span>
                    </h1>
                    <span
                      className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                        ACCESS_BADGE_STYLES[activeRegister.access]
                      }`}
                    >
                      {activeRegister.access}
                    </span>
                    <span className="rounded border border-[#2b3952] bg-[#161d29] px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                      {activeRegister.size}-bit
                    </span>
                    {isModified && (
                      <span className="rounded border border-amber-500/40 bg-amber-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-amber-300">
                        {t.modifiedBadge}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    {localizeHwText(
                      activeRegister.description || activePeripheral.description,
                      locale
                    )}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-2 font-mono text-[11px]">
                    {isI2c ? (
                      <>
                        <span className="rounded bg-[#161d29] px-2 py-0.5 text-slate-300">
                          <span className="text-slate-500">{t.i2cAddrLabel}: </span>
                          <span className="text-purple-300">
                            {formatHex(
                              activePeripheral.i2cAddress ?? chip.i2cAddress ?? 0,
                              8
                            )}
                          </span>
                          {activePeripheral.i2cAddressRange && (
                            <span className="ml-1 text-slate-500">
                              ({localizeHwText(activePeripheral.i2cAddressRange, locale)})
                            </span>
                          )}
                        </span>
                        <span className="rounded bg-[#161d29] px-2 py-0.5 text-slate-300">
                          <span className="text-slate-500">{t.regAddrLabel}: </span>
                          <span className="text-cyan-300">
                            {formatHex(activeRegister.addressOffset, 8)}
                          </span>
                        </span>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          triggerCopy(
                            'addr',
                            formatHex(activeRegister.absoluteAddress, 32)
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded bg-[#161d29] px-2 py-0.5 text-slate-300 transition hover:bg-[#1e2738]"
                        title={t.copyAddrTooltip}
                      >
                        <span className="text-slate-500">{t.addressLabel}:</span>
                        <span className="text-cyan-300">
                          {formatHex(activeRegister.absoluteAddress, 32)}
                        </span>
                        {copiedId === 'addr' ? (
                          <Check className="h-3 w-3 text-emerald-400" />
                        ) : (
                          <Copy className="h-3 w-3 text-slate-500" />
                        )}
                      </button>
                    )}
                    <span className="rounded bg-[#161d29] px-2 py-0.5 text-slate-300">
                      <span className="text-slate-500">{t.resetValueLabel}: </span>
                      <span className="text-slate-200">
                        {formatHex(activeRegister.resetValue, activeRegister.size)}
                      </span>
                    </span>
                    <span className="hidden text-slate-500 sm:inline">
                      {chip.datasheetRef}
                    </span>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      onChangeRegisterValue(regKey, activeRegister.resetValue);
                      setProtectedWarning(null);
                    }}
                    className="inline-flex items-center gap-1 rounded border border-[#2c3b54] bg-[#161d29] px-2.5 py-1 text-xs font-medium text-slate-200 transition hover:border-cyan-500/50 hover:text-cyan-200"
                  >
                    <RotateCcw className="h-3 w-3" />
                    {t.resetBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeRegisterValue(regKey, 0)}
                    className="rounded border border-[#2c3b54] bg-[#161d29] px-2 py-1 font-mono text-xs text-slate-300 transition hover:border-slate-500 hover:text-white"
                  >
                    {t.zeroBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeRegisterValue(regKey, widthMask(activeRegister.size))
                    }
                    className="rounded border border-[#2c3b54] bg-[#161d29] px-2 py-1 font-mono text-xs text-slate-300 transition hover:border-slate-500 hover:text-white"
                  >
                    {t.allOnesBtn}
                  </button>
                  <button
                    type="button"
                    onClick={onToggleDiffMode}
                    className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1 text-xs font-medium transition ${
                      diffMode
                        ? 'border-amber-500/60 bg-amber-500/20 text-amber-200'
                        : 'border-[#2c3b54] bg-[#161d29] text-slate-200 hover:border-amber-500/50 hover:text-amber-200'
                    }`}
                  >
                    <GitCompare className="h-3.5 w-3.5" />
                    {diffMode ? t.exitDiffModeBtn : t.diffModeBtn}
                  </button>
                </div>
              </div>

              {/* Numeric Input Strip OR Diff Mode Snapshot Inputs */}
              {!diffMode ? (
                <div className="mt-3 grid grid-cols-1 gap-2.5 md:grid-cols-12">
                  <div className="md:col-span-3">
                    <label className="mb-1 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-slate-400">
                      <span>{t.hexLabel}</span>
                      <button
                        type="button"
                        onClick={() =>
                          triggerCopy(
                            'hex',
                            formatHex(currentValue, activeRegister.size)
                          )
                        }
                        className="text-cyan-400 hover:text-cyan-300"
                      >
                        {copiedId === 'hex' ? t.copied : t.copyHex}
                      </button>
                    </label>
                    <input
                      aria-label="Hexadecimal register value"
                      type="text"
                      value={hexDraft}
                      onChange={(e) =>
                        handleNumericEdit(e.target.value, setHexDraft, 'hex')
                      }
                      spellCheck={false}
                      className="w-full rounded-md border border-[#2b3b54] bg-[#0a0e14] px-2.5 py-1.5 font-mono text-sm font-semibold text-cyan-300 outline-none focus:border-cyan-400"
                    />
                  </div>
                  <div className="md:col-span-6">
                    <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-slate-400">
                      {t.binLabel}
                    </label>
                    <input
                      aria-label="Binary register value"
                      type="text"
                      value={binDraft}
                      onChange={(e) =>
                        handleNumericEdit(e.target.value, setBinDraft, 'bin')
                      }
                      spellCheck={false}
                      className="w-full rounded-md border border-[#2b3b54] bg-[#0a0e14] px-2.5 py-1.5 font-mono text-xs text-emerald-300 outline-none focus:border-emerald-400"
                    />
                  </div>
                  <div className="md:col-span-3">
                    <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-slate-400">
                      {t.decLabel}
                    </label>
                    <input
                      aria-label="Unsigned decimal register value"
                      type="text"
                      value={decDraft}
                      onChange={(e) =>
                        handleNumericEdit(e.target.value, setDecDraft, 'dec')
                      }
                      spellCheck={false}
                      className="w-full rounded-md border border-[#2b3b54] bg-[#0a0e14] px-2.5 py-1.5 font-mono text-sm text-amber-300 outline-none focus:border-amber-400"
                    />
                  </div>
                  {inputError && (
                    <div className="md:col-span-12 rounded border border-rose-500/40 bg-rose-500/10 px-2.5 py-1 font-mono text-xs text-rose-300">
                      {inputError}
                    </div>
                  )}
                </div>
              ) : (
                <div className="mt-3 space-y-2.5 rounded-md border border-amber-500/35 bg-[#141214] p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="flex items-center gap-1.5 text-xs font-semibold text-amber-300">
                      <GitCompare className="h-3.5 w-3.5" />
                      {t.diffSummaryTitle}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          setBeforeSnapshots((prev) => ({
                            ...prev,
                            [regKey]: activeRegister.resetValue,
                          }))
                        }
                        className="rounded border border-[#2c3b54] bg-[#161d29] px-2 py-0.5 font-mono text-[11px] text-slate-300 hover:border-amber-400/50 hover:text-amber-200"
                      >
                        {t.useResetAsBefore}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const prevA = beforeValue;
                          const prevB = currentValue;
                          setBeforeSnapshots((prev) => ({
                            ...prev,
                            [regKey]: prevB,
                          }));
                          onChangeRegisterValue(regKey, prevA);
                        }}
                        className="inline-flex items-center gap-1 rounded border border-[#2c3b54] bg-[#161d29] px-2 py-0.5 font-mono text-[11px] text-slate-300 hover:border-amber-400/50 hover:text-amber-200"
                      >
                        <ArrowLeftRight className="h-3 w-3" />
                        {t.swapSnapshots}
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-slate-400">
                        {t.beforeHexLabel}
                      </label>
                      <input
                        aria-label="Before snapshot hex"
                        type="text"
                        value={beforeHexDraft}
                        onChange={(e) => handleDiffHexEdit(e.target.value, 'before')}
                        spellCheck={false}
                        className="w-full rounded-md border border-[#3a3346] bg-[#0a0e14] px-2.5 py-1.5 font-mono text-sm font-semibold text-slate-200 outline-none focus:border-amber-400"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-slate-400">
                        {t.afterHexLabel}
                      </label>
                      <input
                        aria-label="After snapshot hex"
                        type="text"
                        value={afterHexDraft}
                        onChange={(e) => handleDiffHexEdit(e.target.value, 'after')}
                        spellCheck={false}
                        className="w-full rounded-md border border-amber-500/50 bg-[#0a0e14] px-2.5 py-1.5 font-mono text-sm font-semibold text-cyan-300 outline-none focus:border-cyan-400"
                      />
                    </div>
                  </div>
                  {diffInputError && (
                    <div className="rounded border border-rose-500/40 bg-rose-500/10 px-2.5 py-1 font-mono text-xs text-rose-300">
                      {diffInputError}
                    </div>
                  )}
                  {diffResult && (
                    <div className="flex flex-wrap items-center gap-3 rounded bg-[#0c1018] px-2.5 py-1.5 font-mono text-xs">
                      {diffResult.changedBits.length === 0 ? (
                        <span className="text-slate-400">{t.noDifferences}</span>
                      ) : (
                        <>
                          <span className="text-slate-400">
                            {t.xorMaskLabel}:{' '}
                            <strong className="text-amber-300">
                              {formatHex(diffResult.xorMask, activeRegister.size)}
                            </strong>
                          </span>
                          <span className="text-slate-400">
                            {t.changedBitsLabel} ({diffResult.changedBits.length}):{' '}
                            <strong className="text-emerald-300">
                              [{diffResult.changedBits.join(', ')}]
                            </strong>
                          </span>
                        </>
                      )}
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* Interactive Bit Grid Card */}
            <section className="rounded-lg border border-[#243044] bg-[#11161f] p-3.5">
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-300">
                  {t.bitGridTitle} ({activeRegister.size}-bit)
                </h2>
                <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs text-slate-400 select-none hover:text-slate-200">
                  <input
                    type="checkbox"
                    checked={allowRoOverride}
                    onChange={(e) => {
                      setAllowRoOverride(e.target.checked);
                      if (e.target.checked) setProtectedWarning(null);
                    }}
                    className="h-3.5 w-3.5 rounded border-slate-600 bg-[#0a0e14] accent-cyan-400"
                  />
                  <span>{t.allowRoOverride}</span>
                </label>
              </div>

              {protectedWarning && (
                <div
                  role="alert"
                  className="mb-3 flex items-start gap-2 rounded-md border border-amber-500/45 bg-amber-500/10 px-3 py-2 text-xs text-amber-200"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  <span>{protectedWarning}</span>
                </div>
              )}

              <BitGrid
                bitWidth={activeRegister.size}
                value={currentValue}
                resetValue={activeRegister.resetValue}
                compareValue={diffMode ? beforeValue : undefined}
                diffMode={diffMode}
                fields={activeRegister.fields}
                hoveredFieldName={hoveredFieldName}
                onHoverField={setHoveredFieldName}
                onClickBit={handleBitClick}
                locale={locale}
                t={t}
              />
            </section>

            {/* Bottom Split: Bitfield Decoder Table + CMSIS C Code Generator */}
            <div className="grid grid-cols-1 gap-3.5 xl:grid-cols-12">
              {/* Bitfield Decoder Table */}
              <section className="overflow-hidden rounded-lg border border-[#243044] bg-[#11161f] xl:col-span-7">
                <div className="flex items-center justify-between border-b border-[#1f2a3c] px-3.5 py-2.5">
                  <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-300">
                    {t.fieldTableTitle} ({activeRegister.fields.length})
                  </h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-[#1f2a3c] bg-[#0d121a] font-mono text-[10px] uppercase tracking-wider whitespace-nowrap text-slate-400">
                        <th className="px-3 py-2">{t.colBits}</th>
                        <th className="px-3 py-2">{t.colField}</th>
                        <th className="px-2 py-2">{t.colAccess}</th>
                        {diffMode ? (
                          <>
                            <th className="px-3 py-2">{t.colBefore}</th>
                            <th className="px-3 py-2">{t.colAfter}</th>
                          </>
                        ) : (
                          <>
                            <th className="px-3 py-2">{t.colValue}</th>
                            <th className="px-2 py-2">{t.colReset}</th>
                          </>
                        )}
                        <th className="px-3 py-2">{t.colDescription}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#1a2232]">
                      {activeRegister.fields.map((f, idx) => {
                        const palette = getFieldColor(idx);
                        const fVal = extractField(
                          currentValue,
                          f.bitOffset,
                          f.bitWidth
                        );
                        const fReset = extractField(
                          activeRegister.resetValue,
                          f.bitOffset,
                          f.bitWidth
                        );
                        const fBefore = extractField(
                          beforeValue,
                          f.bitOffset,
                          f.bitWidth
                        );
                        const msb = f.bitOffset + f.bitWidth - 1;
                        const rangeText =
                          f.bitWidth === 1
                            ? `[${f.bitOffset}]`
                            : `[${msb}:${f.bitOffset}]`;
                        const isChanged = diffMode
                          ? fVal !== fBefore
                          : fVal !== fReset;
                        const isHovered = hoveredFieldName === f.name;
                        const isReadOnlyLocked =
                          f.access === 'RO' && !allowRoOverride;
                        const matchedEnum = f.enumeratedValues.find(
                          (e) => e.value === fVal
                        );
                        const matchedBeforeEnum = f.enumeratedValues.find(
                          (e) => e.value === fBefore
                        );

                        return (
                          <tr
                            key={`${f.name}-${f.bitOffset}`}
                            onMouseEnter={() => setHoveredFieldName(f.name)}
                            onMouseLeave={() => setHoveredFieldName(null)}
                            className={`transition ${
                              isHovered
                                ? 'bg-cyan-500/12'
                                : isChanged
                                  ? 'bg-amber-500/6'
                                  : 'hover:bg-[#151c29]'
                            }`}
                          >
                            <td className="whitespace-nowrap px-3 py-2 font-mono text-[11px] text-slate-400">
                              <span className="inline-flex items-center gap-1.5">
                                <span
                                  className={`h-2 w-2 rounded-full ${palette.dot}`}
                                />
                                {rangeText}
                              </span>
                            </td>
                            <td className="whitespace-nowrap px-3 py-2 font-mono font-semibold text-slate-100">
                              {f.name}
                            </td>
                            <td className="whitespace-nowrap px-2 py-2">
                              <span
                                className={`rounded border px-1.5 py-0.5 font-mono text-[10px] ${
                                  ACCESS_BADGE_STYLES[f.access]
                                }`}
                              >
                                {f.access}
                              </span>
                            </td>
                            {diffMode ? (
                              <>
                                <td className="whitespace-nowrap px-3 py-2 font-mono text-slate-300">
                                  <span>{formatShortHex(fBefore)}</span>
                                  {matchedBeforeEnum && (
                                    <span className="ml-1.5 text-[10px] text-slate-400">
                                      ({matchedBeforeEnum.name})
                                    </span>
                                  )}
                                </td>
                                <td
                                  className={`whitespace-nowrap px-3 py-2 font-mono font-semibold ${
                                    isChanged ? 'text-amber-300' : 'text-slate-300'
                                  }`}
                                >
                                  <span>{formatShortHex(fVal)}</span>
                                  {matchedEnum && (
                                    <span className="ml-1.5 text-[10px] text-cyan-300">
                                      ({matchedEnum.name})
                                    </span>
                                  )}
                                </td>
                              </>
                            ) : (
                              <>
                                <td className="px-3 py-1.5">
                                  {f.enumeratedValues.length > 0 ? (
                                    <select
                                      aria-label={`${f.name} value`}
                                      disabled={isReadOnlyLocked}
                                      value={
                                        matchedEnum ? String(fVal) : '__custom__'
                                      }
                                      onChange={(e) => {
                                        if (e.target.value !== '__custom__') {
                                          handleFieldValueChange(
                                            f,
                                            Number(e.target.value)
                                          );
                                        }
                                      }}
                                      className="max-w-[200px] rounded border border-[#2a3952] bg-[#0a0e14] px-2 py-1 font-mono text-[11px] text-cyan-200 outline-none focus:border-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
                                    >
                                      {!matchedEnum && (
                                        <option value="__custom__">
                                          {formatShortHex(fVal)} ({t.customValueTag})
                                        </option>
                                      )}
                                      {f.enumeratedValues.map((ev) => (
                                        <option
                                          key={`${ev.name}-${ev.value}`}
                                          value={String(ev.value)}
                                        >
                                          {formatShortHex(ev.value)} · {ev.name}
                                        </option>
                                      ))}
                                    </select>
                                  ) : f.bitWidth === 1 ? (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleFieldValueChange(
                                          f,
                                          fVal === 1 ? 0 : 1
                                        )
                                      }
                                      className={`rounded border px-2.5 py-0.5 font-mono text-[11px] font-semibold transition ${
                                        fVal === 1
                                          ? 'border-cyan-400/60 bg-cyan-500/25 text-cyan-200'
                                          : 'border-[#2a3952] bg-[#0a0e14] text-slate-400 hover:text-slate-200'
                                      }`}
                                    >
                                      {fVal}
                                    </button>
                                  ) : (
                                    <input
                                      aria-label={`${f.name} value`}
                                      type="text"
                                      disabled={isReadOnlyLocked}
                                      value={formatShortHex(fVal)}
                                      onChange={(e) => {
                                        const res = parseNumericInput(
                                          e.target.value,
                                          f.bitWidth
                                        );
                                        if (res.ok) {
                                          handleFieldValueChange(f, res.value);
                                        }
                                      }}
                                      className="w-24 rounded border border-[#2a3952] bg-[#0a0e14] px-2 py-0.5 font-mono text-[11px] text-cyan-200 outline-none focus:border-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
                                    />
                                  )}
                                </td>
                                <td className="whitespace-nowrap px-2 py-2 font-mono text-[11px] text-slate-500">
                                  {formatShortHex(fReset)}
                                </td>
                              </>
                            )}
                            <td className="min-w-[160px] px-3 py-2 text-slate-400">
                              <div>{localizeHwText(f.description, locale)}</div>
                              {matchedEnum?.description && (
                                <div className="mt-0.5 font-mono text-[10px] text-cyan-300/85">
                                  → {localizeHwText(matchedEnum.description, locale)}
                                </div>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>

              {/* CMSIS C Code Generator Panel */}
              <section className="flex flex-col overflow-hidden rounded-lg border border-[#243044] bg-[#11161f] xl:col-span-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1f2a3c] px-3.5 py-2">
                  <h2 className="flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-wider text-slate-300">
                    <Code2 className="h-3.5 w-3.5 text-cyan-400" />
                    {t.codeGenTitle}
                  </h2>
                  <div className="flex items-center gap-1.5">
                    <div className="flex rounded border border-[#243044] bg-[#0a0e14] p-0.5 font-mono text-[10px]">
                      {(
                        [
                          ['changed', t.scopeChanged],
                          ['nonzero', t.scopeNonZero],
                          ['all', t.scopeAll],
                        ] as const
                      ).map(([scopeKey, label]) => (
                        <button
                          key={scopeKey}
                          type="button"
                          onClick={() => setCodeScope(scopeKey)}
                          className={`rounded px-2 py-0.5 transition ${
                            codeScope === scopeKey
                              ? 'bg-cyan-500/20 text-cyan-200'
                              : 'text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => triggerCopy('ccode', generatedCCode)}
                      className="inline-flex items-center gap-1 rounded border border-cyan-500/40 bg-cyan-500/15 px-2.5 py-1 font-mono text-[11px] font-medium text-cyan-200 transition hover:bg-cyan-500/25"
                    >
                      {copiedId === 'ccode' ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-400" />
                          {t.copied}
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          {t.copyCCode}
                        </>
                      )}
                    </button>
                  </div>
                </div>
                <pre className="flex-1 overflow-auto bg-[#090d13] p-3.5 font-mono text-[11.5px] leading-relaxed text-slate-200">
                  <code>{generatedCCode}</code>
                </pre>
              </section>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
