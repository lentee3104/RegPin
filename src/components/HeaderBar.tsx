import React, { useRef } from 'react';
import {
  Cpu,
  FileCode2,
  Globe,
  HardDrive,
  Keyboard,
  SlidersHorizontal,
  Upload,
} from 'lucide-react';
import type { ChipDefinition } from '../core/types';
import { localizeHwText } from '../i18n/hardwareZh';
import type { Locale, Translations } from '../i18n/translations';

export type ActiveWorkspace = 'register' | 'pinout';

interface HeaderBarProps {
  chips: ChipDefinition[];
  activeChip: ChipDefinition;
  onSelectChip: (chipId: string) => void;
  activeWorkspace: ActiveWorkspace;
  onSwitchWorkspace: (ws: ActiveWorkspace) => void;
  onImportSvdFile: (file: File) => void;
  onLoadSampleSvd: () => void;
  locale: Locale;
  onSelectLocale: (locale: Locale) => void;
  t: Translations;
}

export const HeaderBar: React.FC<HeaderBarProps> = ({
  chips,
  activeChip,
  onSelectChip,
  activeWorkspace,
  onSwitchWorkspace,
  onImportSvdFile,
  onLoadSampleSvd,
  locale,
  onSelectLocale,
  t,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const builtinChips = chips.filter((c) => c.source === 'builtin');
  const importedChips = chips.filter((c) => c.source === 'svd');

  return (
    <header className="shrink-0 border-b border-[#243044] bg-[#0e131b] px-3 py-2 lg:px-4">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        {/* Brand & Device Selector */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-md border border-cyan-500/40 bg-[#141c28] shadow-inner">
              <Cpu className="h-4.5 w-4.5 text-cyan-400" />
            </div>
            <div className="leading-tight">
              <div className="flex items-center gap-1.5">
                <span className="font-mono text-sm font-bold tracking-tight text-slate-100">
                  RegPin
                </span>
                <span className="hidden items-center gap-1 rounded border border-emerald-500/35 bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-emerald-300 sm:inline-flex">
                  <HardDrive className="h-2.5 w-2.5" />
                  {t.offlineBadge}
                </span>
              </div>
              <p className="hidden text-[11px] text-slate-400 xl:block">
                {t.appSubtitle}
              </p>
            </div>
          </div>

          <div className="h-5 w-px bg-[#243044] hidden sm:block" />

          {/* Chip selector */}
          <div className="flex items-center gap-1.5">
            <label
              htmlFor="chip-selector"
              className="sr-only"
            >
              {t.chipSelectLabel}
            </label>
            <select
              id="chip-selector"
              aria-label={t.chipSelectLabel}
              value={activeChip.id}
              onChange={(e) => onSelectChip(e.target.value)}
              className="rounded-md border border-[#2c3b54] bg-[#141b26] px-2.5 py-1.5 font-mono text-xs font-medium text-slate-100 outline-none transition hover:border-cyan-500/50 focus:border-cyan-400"
            >
              <optgroup label={t.builtinGroup}>
                {builtinChips.map((chip) => (
                  <option key={chip.id} value={chip.id}>
                    {chip.name}
                    {chip.packageSpec ? ` (${chip.packageSpec.type})` : ''}
                  </option>
                ))}
              </optgroup>
              {importedChips.length > 0 && (
                <optgroup label={t.importedGroup}>
                  {importedChips.map((chip) => (
                    <option key={chip.id} value={chip.id}>
                      [SVD] {chip.name}
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
            <span
              title={localizeHwText(activeChip.architecture, locale)}
              className="hidden max-w-[190px] truncate rounded border border-[#243044] bg-[#111722] px-2 py-1 font-mono text-[11px] text-slate-400 2xl:inline-block"
            >
              {localizeHwText(activeChip.architecture, locale)}
            </span>
          </div>
        </div>

        {/* Workspace Switcher */}
        <nav
          aria-label="Workspace navigation"
          className="flex items-center rounded-md border border-[#243044] bg-[#0a0e14] p-0.5"
        >
          <button
            type="button"
            onClick={() => onSwitchWorkspace('register')}
            className={`flex items-center gap-1.5 rounded px-3 py-1 text-xs font-medium transition ${
              activeWorkspace === 'register'
                ? 'bg-cyan-500/20 text-cyan-200 shadow-sm ring-1 ring-cyan-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>{t.tabRegister}</span>
            <kbd className="hidden rounded bg-[#161e2b] px-1 font-mono text-[10px] text-slate-400 sm:inline">
              1
            </kbd>
          </button>
          <button
            type="button"
            onClick={() => onSwitchWorkspace('pinout')}
            className={`flex items-center gap-1.5 rounded px-3 py-1 text-xs font-medium transition ${
              activeWorkspace === 'pinout'
                ? 'bg-cyan-500/20 text-cyan-200 shadow-sm ring-1 ring-cyan-500/40'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Cpu className="h-3.5 w-3.5" />
            <span>{t.tabPinout}</span>
            <kbd className="hidden rounded bg-[#161e2b] px-1 font-mono text-[10px] text-slate-400 sm:inline">
              2
            </kbd>
          </button>
        </nav>

        {/* Actions: Import SVD + Sample SVD + Locale + Shortcuts */}
        <div className="flex items-center gap-1.5">
          <input
            ref={fileInputRef}
            type="file"
            accept=".svd,.xml"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                onImportSvdFile(file);
                e.target.value = '';
              }
            }}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-md border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1.5 text-xs font-medium text-cyan-200 transition hover:bg-cyan-500/20"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>{t.importSvd}</span>
          </button>

          <button
            type="button"
            onClick={onLoadSampleSvd}
            title={t.loadSampleSvdTitle}
            className="inline-flex items-center gap-1.5 rounded-md border border-[#2c3b54] bg-[#141b26] px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-500 hover:text-slate-100"
          >
            <FileCode2 className="h-3.5 w-3.5 text-amber-400" />
            <span className="hidden sm:inline">{t.loadSampleSvd}</span>
          </button>

          {/* Prominent Top-Right Bilingual Switcher (中文 | EN) */}
          <div
            role="group"
            aria-label={t.languageSwitchLabel}
            className="inline-flex items-center rounded-md border border-cyan-500/40 bg-[#0a0e14] p-0.5"
          >
            <Globe className="mx-1.5 h-3.5 w-3.5 shrink-0 text-cyan-400" />
            <button
              type="button"
              aria-pressed={locale === 'zh'}
              onClick={() => onSelectLocale('zh')}
              className={`rounded px-2 py-1 text-xs font-semibold transition ${
                locale === 'zh'
                  ? 'bg-cyan-500/25 text-cyan-100 ring-1 ring-cyan-400/50'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              中文
            </button>
            <button
              type="button"
              aria-pressed={locale === 'en'}
              onClick={() => onSelectLocale('en')}
              className={`rounded px-2 py-1 font-mono text-xs font-semibold transition ${
                locale === 'en'
                  ? 'bg-cyan-500/25 text-cyan-100 ring-1 ring-cyan-400/50'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              EN
            </button>
          </div>

          <span
            title={t.shortcutsTitle}
            className="hidden cursor-help items-center justify-center rounded-md border border-[#243044] bg-[#11161f] p-1.5 text-slate-400 hover:text-slate-200 lg:inline-flex"
          >
            <Keyboard className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </header>
  );
};
