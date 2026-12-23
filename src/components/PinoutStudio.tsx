import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Cpu,
  Download,
  FileCode2,
  FileSpreadsheet,
  FileText,
  Info,
  Maximize2,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  generateBoardPinsHeader,
  generatePinMapCsv,
  generatePinMapMarkdown,
} from '../core/codeGen';
import { runPinDrc } from '../core/pinDrc';
import type {
  ChipDefinition,
  PinAssignment,
  PinDomain,
} from '../core/types';
import { localizeHwText } from '../i18n/hardwareZh';
import type { Locale, Translations } from '../i18n/translations';
import { DOMAIN_COLORS } from '../ui/colors';
import { IcPackageSvg } from './IcPackageSvg';

interface PinoutStudioProps {
  chip: ChipDefinition;
  assignments: Record<number, PinAssignment>;
  onUpdateAssignment: (pinNumber: number, next: PinAssignment | null) => void;
  onReplaceAssignments: (next: Record<number, PinAssignment>) => void;
  onSwitchToStm32: () => void;
  locale: Locale;
  t: Translations;
  searchInputRef?: React.RefObject<HTMLInputElement | null>;
}

type ExportKind = 'header' | 'markdown' | 'csv';

const FILTER_DOMAINS: PinDomain[] = [
  'power',
  'gnd',
  'uart',
  'spi',
  'i2c',
  'timer',
  'analog',
  'debug',
  'boot',
  'gpio',
];

export const PinoutStudio: React.FC<PinoutStudioProps> = ({
  chip,
  assignments,
  onUpdateAssignment,
  onReplaceAssignments,
  onSwitchToStm32,
  locale,
  t,
  searchInputRef,
}) => {
  const pkg = chip.packageSpec;
  const [selectedPinNumber, setSelectedPinNumber] = useState<number | null>(
    pkg?.pins[0]?.number ?? null
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [domainFilter, setDomainFilter] = useState<PinDomain | 'all'>('all');
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [exportModal, setExportModal] = useState<{
    kind: ExportKind;
    fileName: string;
    content: string;
  } | null>(null);
  const [copiedModal, setCopiedModal] = useState(false);

  // Reset selected pin & view when switching chip
  useEffect(() => {
    setSelectedPinNumber(pkg?.pins[0]?.number ?? null);
    setSearchQuery('');
    setDomainFilter('all');
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [chip.id, pkg]);

  const drcIssues = useMemo(
    () => runPinDrc(pkg, assignments, locale),
    [pkg, assignments, locale]
  );

  const errorCount = useMemo(
    () => drcIssues.filter((i) => i.severity === 'error').length,
    [drcIssues]
  );
  const warningCount = useMemo(
    () => drcIssues.filter((i) => i.severity === 'warning').length,
    [drcIssues]
  );
  const infoCount = useMemo(
    () => drcIssues.filter((i) => i.severity === 'info').length,
    [drcIssues]
  );

  const matchedPinNumbers = useMemo<Set<number> | null>(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q || !pkg) return null;
    const set = new Set<number>();
    for (const pin of pkg.pins) {
      const assign = assignments[pin.number];
      const haystacks = [
        pin.designator,
        `pin${pin.designator}`,
        pin.name,
        pin.defaultFunction,
        pin.electricalNote ?? '',
        assign?.netLabel ?? '',
        assign?.selectedFunction ?? '',
        ...pin.functions.map((f) => `${f.name} ${f.peripheral ?? ''} ${f.signal ?? ''} ${f.domain}`),
      ];
      if (haystacks.some((h) => h.toLowerCase().includes(q))) {
        set.add(pin.number);
      }
      // Friendly aliases: PWM -> TIM / LEDC, ADC -> analog
      if (
        (q === 'pwm' &&
          pin.functions.some((f) => f.domain === 'timer')) ||
        (q === 'jtag' &&
          pin.functions.some((f) => f.domain === 'debug')) ||
        (q === 'strap' &&
          pin.warnings?.some((w) => w.kind === 'strapping'))
      ) {
        set.add(pin.number);
      }
    }
    return set;
  }, [searchQuery, pkg, assignments]);

  const selectedPin = useMemo(
    () => pkg?.pins.find((p) => p.number === selectedPinNumber) ?? null,
    [pkg, selectedPinNumber]
  );

  const assignedCount = useMemo(() => {
    if (!pkg) return 0;
    return pkg.pins.filter((p) => {
      const a = assignments[p.number];
      return Boolean(
        a && (a.netLabel.trim() || a.selectedFunction !== p.defaultFunction)
      );
    }).length;
  }, [pkg, assignments]);

  const openExport = (kind: ExportKind) => {
    const baseSlug = chip.name.toLowerCase().replace(/[^a-z0-9]+/g, '_');
    if (kind === 'header') {
      setExportModal({
        kind,
        fileName: 'board_pins.h',
        content: generateBoardPinsHeader(chip, assignments, drcIssues),
      });
    } else if (kind === 'markdown') {
      setExportModal({
        kind,
        fileName: `${baseSlug}_pinmap.md`,
        content: generatePinMapMarkdown(chip, assignments),
      });
    } else {
      setExportModal({
        kind,
        fileName: `${baseSlug}_pinmap.csv`,
        content: generatePinMapCsv(chip, assignments),
      });
    }
    setCopiedModal(false);
  };

  const triggerDownload = (fileName: string, content: string) => {
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!pkg) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center bg-[#0a0e14] p-6 text-center">
        <div className="max-w-md rounded-xl border border-[#243044] bg-[#11161f] p-6">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-lg border border-cyan-500/30 bg-cyan-500/10">
            <Cpu className="h-6 w-6 text-cyan-400" />
          </div>
          <h2 className="font-mono text-sm font-bold text-slate-100">
            {t.noPackageTitle}
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-slate-400">
            {t.noPackageDesc}
          </p>
          <button
            type="button"
            onClick={onSwitchToStm32}
            className="mt-4 inline-flex items-center gap-1.5 rounded-md border border-cyan-500/50 bg-cyan-500/15 px-4 py-2 font-mono text-xs font-medium text-cyan-200 transition hover:bg-cyan-500/25"
          >
            <Cpu className="h-3.5 w-3.5" />
            {t.switchToStm32}
          </button>
        </div>
      </div>
    );
  }

  const currentAssign: PinAssignment | undefined = selectedPin
    ? assignments[selectedPin.number]
    : undefined;
  const activeFnName =
    currentAssign?.selectedFunction || selectedPin?.defaultFunction || '';
  const activeNetLabel = currentAssign?.netLabel ?? '';
  const activeNote = currentAssign?.note ?? '';

  const patchSelectedPin = (patch: Partial<PinAssignment>) => {
    if (!selectedPin) return;
    const next: PinAssignment = {
      pinNumber: selectedPin.number,
      selectedFunction: patch.selectedFunction ?? activeFnName,
      netLabel: patch.netLabel ?? activeNetLabel,
      note: patch.note ?? activeNote,
    };
    onUpdateAssignment(selectedPin.number, next);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
      {/* Left/Center Canvas Area */}
      <div className="flex min-h-[420px] min-w-0 flex-1 flex-col bg-[#0a0e14]">
        {/* Pinout Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#243044] bg-[#0e131b] px-3 py-2">
          <div className="flex min-w-[220px] flex-1 items-center gap-2">
            <div className="relative max-w-xs flex-1">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.pinSearchPlaceholder}
                className="w-full rounded-md border border-[#243044] bg-[#131924] py-1 pr-7 pl-8 font-mono text-xs text-slate-100 placeholder-slate-500 outline-none focus:border-cyan-500/70"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear pin search"
                  className="absolute top-1/2 right-2 -translate-y-1/2 text-slate-400 hover:text-slate-200"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <span className="hidden rounded border border-[#243044] bg-[#11161f] px-2 py-1 font-mono text-[11px] text-slate-400 sm:inline-block">
              {pkg.label} · {t.assignedPinsCount(assignedCount, pkg.pins.length)}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {chip.exampleAssignments && (
              <button
                type="button"
                onClick={() => {
                  const localized: Record<number, PinAssignment> = {};
                  for (const [k, v] of Object.entries(chip.exampleAssignments!)) {
                    localized[Number(k)] = {
                      ...v,
                      note: v.note ? localizeHwText(v.note, locale) : undefined,
                    };
                  }
                  onReplaceAssignments(localized);
                }}
                className="inline-flex items-center gap-1 rounded border border-cyan-500/40 bg-cyan-500/10 px-2 py-1 text-xs font-medium text-cyan-200 transition hover:bg-cyan-500/20"
              >
                <Sparkles className="h-3 w-3" />
                {t.loadExamplePinout}
              </button>
            )}
            <button
              type="button"
              onClick={() => onReplaceAssignments({})}
              className="inline-flex items-center gap-1 rounded border border-[#2c3b54] bg-[#161d29] px-2 py-1 text-xs text-slate-300 transition hover:border-rose-500/50 hover:text-rose-200"
            >
              <Trash2 className="h-3 w-3" />
              {t.clearPinout}
            </button>
            <div className="ml-1 flex items-center rounded border border-[#243044] bg-[#11161f] p-0.5 font-mono text-[11px]">
              <button
                type="button"
                onClick={() =>
                  setZoom((z) => Math.max(0.5, Number((z - 0.15).toFixed(2))))
                }
                aria-label="Zoom out"
                className="rounded p-1 text-slate-400 hover:bg-[#1b2434] hover:text-slate-100"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <span className="px-1.5 text-slate-300">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() =>
                  setZoom((z) => Math.min(2.6, Number((z + 0.15).toFixed(2))))
                }
                aria-label="Zoom in"
                className="rounded p-1 text-slate-400 hover:bg-[#1b2434] hover:text-slate-100"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setZoom(1);
                  setPan({ x: 0, y: 0 });
                }}
                title={t.zoomFit}
                className="rounded p-1 text-slate-400 hover:bg-[#1b2434] hover:text-slate-100"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Function Domain Filter Legend */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-[#1c2638] bg-[#0b1017] px-3 py-1.5">
          <button
            type="button"
            onClick={() => setDomainFilter('all')}
            className={`rounded border px-2 py-0.5 font-mono text-[10px] transition ${
              domainFilter === 'all'
                ? 'border-cyan-500/50 bg-cyan-500/20 text-cyan-200'
                : 'border-[#243044] bg-[#11161f] text-slate-400 hover:text-slate-200'
            }`}
          >
            {t.allDomains}
          </button>
          {FILTER_DOMAINS.map((dom) => {
            const dc = DOMAIN_COLORS[dom];
            const active = domainFilter === dom;
            return (
              <button
                key={dom}
                type="button"
                onClick={() => setDomainFilter(active ? 'all' : dom)}
                className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[10px] transition ${
                  active
                    ? dc.badgeClass
                    : 'border-[#243044] bg-[#11161f] text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${dc.dotClass}`} />
                {t.domains[dom] ?? dom}
              </button>
            );
          })}
        </div>

        {/* Interactive SVG Canvas */}
        <div className="relative min-h-[380px] flex-1">
          <IcPackageSvg
            chip={chip}
            pkg={pkg}
            assignments={assignments}
            drcIssues={drcIssues}
            selectedPinNumber={selectedPinNumber}
            matchedPinNumbers={matchedPinNumbers}
            activeDomainFilter={domainFilter}
            zoom={zoom}
            pan={pan}
            onZoomChange={setZoom}
            onPanChange={setPan}
            onSelectPin={setSelectedPinNumber}
          />
        </div>
      </div>

      {/* Right Sidebar: Pin Configurator + Live DRC + Exporters */}
      <aside className="flex w-full shrink-0 flex-col overflow-y-auto border-t border-[#243044] bg-[#0d121a] lg:w-96 lg:border-t-0 lg:border-l">
        {/* 1. Pin Configurator */}
        <section className="border-b border-[#243044] p-3.5">
          <div className="mb-2.5 flex items-center justify-between">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-300">
              {t.selectedPinTitle}
            </h2>
            {selectedPin && currentAssign && (
              <button
                type="button"
                onClick={() => onUpdateAssignment(selectedPin.number, null)}
                className="inline-flex items-center gap-1 rounded border border-[#2c3b54] bg-[#161d29] px-2 py-0.5 text-[11px] text-slate-300 hover:border-cyan-500/50 hover:text-cyan-200"
              >
                <RotateCcw className="h-3 w-3" />
                {t.clearPinBtn}
              </button>
            )}
          </div>

          {!selectedPin ? (
            <p className="text-xs text-slate-500">{t.selectPinPrompt}</p>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[#243044] bg-[#121822] px-3 py-2">
                <div className="flex items-center gap-2">
                  <span className="rounded bg-cyan-500/20 px-2 py-0.5 font-mono text-xs font-bold text-cyan-200">
                    #{selectedPin.designator}
                  </span>
                  <span className="font-mono text-sm font-bold text-slate-100">
                    {selectedPin.name}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  {selectedPin.fiveVoltTolerant && (
                    <span className="rounded border border-emerald-500/40 bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                      {t.fiveVoltBadge}
                    </span>
                  )}
                  <span className="rounded border border-[#2b3952] bg-[#18202e] px-1.5 py-0.5 font-mono text-[10px] uppercase text-slate-400">
                    {t.sides[selectedPin.side] ?? selectedPin.side}
                  </span>
                </div>
              </div>

              {/* Alternate Function Selector */}
              <div>
                <label
                  htmlFor="pin-af-select"
                  className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-slate-400"
                >
                  {t.alternateFuncLabel}
                </label>
                <select
                  id="pin-af-select"
                  disabled={selectedPin.fixed && selectedPin.functions.length <= 1}
                  value={activeFnName}
                  onChange={(e) =>
                    patchSelectedPin({ selectedFunction: e.target.value })
                  }
                  className="w-full rounded-md border border-[#2a3952] bg-[#0a0e14] px-2.5 py-1.5 font-mono text-xs text-cyan-200 outline-none focus:border-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {selectedPin.functions.map((f) => (
                    <option key={f.name} value={f.name}>
                      {f.name} [{(t.domains[f.domain] ?? f.domain).toUpperCase()}]
                      {f.isRemap ? ` (${t.remapBadge})` : ''}
                    </option>
                  ))}
                </select>
                {selectedPin.fixed && selectedPin.functions.length <= 1 && (
                  <p className="mt-1 text-[11px] text-slate-500">
                    {t.fixedPinNote}
                  </p>
                )}
              </div>

              {/* Net Label Input */}
              <div>
                <label
                  htmlFor="pin-net-label"
                  className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-slate-400"
                >
                  {t.netLabelLabel}
                </label>
                <input
                  id="pin-net-label"
                  type="text"
                  value={activeNetLabel}
                  onChange={(e) =>
                    patchSelectedPin({ netLabel: e.target.value })
                  }
                  placeholder={t.netLabelPlaceholder}
                  spellCheck={false}
                  className="w-full rounded-md border border-[#2a3952] bg-[#0a0e14] px-2.5 py-1.5 font-mono text-xs text-slate-100 placeholder-slate-600 outline-none focus:border-cyan-400"
                />
              </div>

              {/* Note Input */}
              <div>
                <label
                  htmlFor="pin-note-input"
                  className="mb-1 block font-mono text-[10px] uppercase tracking-wider text-slate-400"
                >
                  {t.pinNoteLabel}
                </label>
                <input
                  id="pin-note-input"
                  type="text"
                  value={activeNote}
                  onChange={(e) => patchSelectedPin({ note: e.target.value })}
                  placeholder={t.pinNotePlaceholder}
                  className="w-full rounded-md border border-[#2a3952] bg-[#0a0e14] px-2.5 py-1.5 text-xs text-slate-200 placeholder-slate-600 outline-none focus:border-cyan-400"
                />
              </div>

              {/* Hardware / Electrical Warnings & Notes */}
              {(selectedPin.electricalNote ||
                (selectedPin.warnings && selectedPin.warnings.length > 0)) && (
                <div className="space-y-1.5 rounded-md border border-[#243044] bg-[#11161f] p-2.5">
                  <div className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    {t.hardwareNotesHeading}
                  </div>
                  {selectedPin.electricalNote && (
                    <p className="text-[11px] leading-relaxed text-slate-300">
                      {localizeHwText(selectedPin.electricalNote, locale)}
                    </p>
                  )}
                  {selectedPin.warnings?.map((w, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-1.5 rounded border border-amber-500/35 bg-amber-500/10 p-2 text-[11px] text-amber-200"
                    >
                      <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                      <div>
                        <div className="font-semibold">
                          {localizeHwText(w.title, locale)}
                        </div>
                        <div className="mt-0.5 text-amber-200/85">
                          {localizeHwText(w.detail, locale)}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        {/* 2. Live Hardware DRC Engine Panel */}
        <section className="flex-1 border-b border-[#243044] p-3.5">
          <div className="mb-2.5 flex items-center justify-between">
            <h2 className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-300">
              {t.drcPanelTitle}
            </h2>
            <div className="flex items-center gap-1.5 font-mono text-[10px]">
              <span
                className={`rounded border px-1.5 py-0.5 ${
                  errorCount > 0
                    ? 'border-rose-500/50 bg-rose-500/20 text-rose-200'
                    : 'border-[#243044] bg-[#141a24] text-slate-500'
                }`}
              >
                {errorCount} {t.drcErrors}
              </span>
              <span
                className={`rounded border px-1.5 py-0.5 ${
                  warningCount > 0
                    ? 'border-amber-500/50 bg-amber-500/20 text-amber-200'
                    : 'border-[#243044] bg-[#141a24] text-slate-500'
                }`}
              >
                {warningCount} {t.drcWarnings}
              </span>
              {infoCount > 0 && (
                <span className="rounded border border-sky-500/40 bg-sky-500/15 px-1.5 py-0.5 text-sky-300">
                  {infoCount} {t.drcInfo}
                </span>
              )}
            </div>
          </div>

          {drcIssues.length === 0 ? (
            <div className="flex items-center gap-2 rounded-md border border-emerald-500/30 bg-emerald-500/10 px-3 py-2.5 text-xs text-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              <span>{t.drcClean}</span>
            </div>
          ) : (
            <div className="space-y-2">
              {drcIssues.map((issue) => {
                const style =
                  issue.severity === 'error'
                    ? 'border-rose-500/45 bg-rose-500/10 text-rose-200 hover:bg-rose-500/15'
                    : issue.severity === 'warning'
                      ? 'border-amber-500/45 bg-amber-500/10 text-amber-200 hover:bg-amber-500/15'
                      : 'border-sky-500/40 bg-sky-500/10 text-sky-200 hover:bg-sky-500/15';

                const Icon =
                  issue.severity === 'error'
                    ? AlertCircle
                    : issue.severity === 'warning'
                      ? AlertTriangle
                      : Info;

                return (
                  <button
                    key={issue.id}
                    type="button"
                    onClick={() => {
                      const firstPin = issue.pinNumbers[0];
                      if (firstPin !== undefined) setSelectedPinNumber(firstPin);
                    }}
                    className={`flex w-full items-start gap-2 rounded-md border p-2.5 text-left text-xs transition ${style}`}
                  >
                    <Icon className="mt-0.5 h-4 w-4 shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="font-mono text-[11px] font-semibold">
                        {issue.title}
                      </div>
                      <p className="mt-0.5 text-[11px] leading-snug opacity-85">
                        {issue.detail}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* 3. One-Click Exporters */}
        <section className="p-3.5">
          <h2 className="mb-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-slate-300">
            {t.exportHeading}
          </h2>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => openExport('header')}
              className="flex flex-col items-center gap-1 rounded-md border border-cyan-500/40 bg-cyan-500/10 px-2 py-2 font-mono text-[11px] font-medium text-cyan-200 transition hover:bg-cyan-500/20"
            >
              <FileCode2 className="h-4 w-4" />
              <span>{t.exportHeaderBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => openExport('markdown')}
              className="flex flex-col items-center gap-1 rounded-md border border-[#2c3b54] bg-[#161d29] px-2 py-2 font-mono text-[11px] font-medium text-slate-200 transition hover:border-cyan-500/50 hover:text-cyan-200"
            >
              <FileText className="h-4 w-4" />
              <span>{t.exportMarkdownBtn}</span>
            </button>
            <button
              type="button"
              onClick={() => openExport('csv')}
              className="flex flex-col items-center gap-1 rounded-md border border-[#2c3b54] bg-[#161d29] px-2 py-2 font-mono text-[11px] font-medium text-slate-200 transition hover:border-cyan-500/50 hover:text-cyan-200"
            >
              <FileSpreadsheet className="h-4 w-4" />
              <span>{t.exportCsvBtn}</span>
            </button>
          </div>
        </section>
      </aside>

      {/* Export Preview & Download Modal */}
      {exportModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Export ${exportModal.fileName}`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-xs"
        >
          <div className="flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-[#2b3b54] bg-[#11161f] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#243044] px-4 py-3">
              <div className="flex items-center gap-2 font-mono text-sm font-bold text-slate-100">
                <FileCode2 className="h-4 w-4 text-cyan-400" />
                <span>{exportModal.fileName}</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(exportModal.content).catch(() => {});
                    setCopiedModal(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded border border-cyan-500/40 bg-cyan-500/15 px-3 py-1 font-mono text-xs text-cyan-200 hover:bg-cyan-500/25"
                >
                  {copiedModal ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      {t.copied}
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      {t.copyContent}
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    triggerDownload(exportModal.fileName, exportModal.content)
                  }
                  className="inline-flex items-center gap-1.5 rounded border border-emerald-500/45 bg-emerald-500/15 px-3 py-1 font-mono text-xs text-emerald-200 hover:bg-emerald-500/25"
                >
                  <Download className="h-3.5 w-3.5" />
                  {t.downloadFile}
                </button>
                <button
                  type="button"
                  onClick={() => setExportModal(null)}
                  aria-label={t.previewClose}
                  className="rounded p-1 text-slate-400 hover:bg-[#1e2738] hover:text-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
            <pre className="flex-1 overflow-auto bg-[#090d13] p-4 font-mono text-xs leading-relaxed text-slate-200">
              <code>{exportModal.content}</code>
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};
