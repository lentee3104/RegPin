import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, Upload, X } from 'lucide-react';
import { parseSvdXml } from './core/svdParser';
import type { ChipDefinition, PinAssignment } from './core/types';
import { BUILTIN_CHIPS } from './data/chips';
import { SAMPLE_CMSIS_SVD } from './data/chips/sampleSvd';
import { TRANSLATIONS, type Locale } from './i18n/translations';
import { HeaderBar, type ActiveWorkspace } from './components/HeaderBar';
import { PinoutStudio } from './components/PinoutStudio';
import { RegisterWorkbench } from './components/RegisterWorkbench';

interface ToastMessage {
  kind: 'success' | 'error';
  text: string;
}

const LOCALE_STORAGE_KEY = 'regpin-locale';

function detectInitialLocale(): Locale {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const urlLang = params.get('lang')?.toLowerCase();
    if (urlLang === 'zh' || urlLang === 'zh-cn') return 'zh';
    if (urlLang === 'en') return 'en';

    try {
      const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (saved === 'zh' || saved === 'en') return saved;
    } catch {
      // Ignore storage access restrictions
    }

    if (window.navigator.language?.toLowerCase().startsWith('zh')) {
      return 'zh';
    }
  }
  return 'en';
}

export const App: React.FC = () => {
  const [locale, setLocaleState] = useState<Locale>(detectInitialLocale);
  const t = TRANSLATIONS[locale];

  const handleSelectLocale = useCallback((nextLocale: Locale) => {
    setLocaleState(nextLocale);
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, nextLocale);
    } catch {
      // Ignore storage access restrictions
    }
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('lang', nextLocale);
      window.history.replaceState(null, '', url.toString());
    } catch {
      // Ignore history API restrictions
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale === 'zh' ? 'zh-CN' : 'en';
    document.title = t.pageTitle;
  }, [locale, t.pageTitle]);

  const [importedChips, setImportedChips] = useState<ChipDefinition[]>([]);
  const allChips = useMemo(
    () => [...BUILTIN_CHIPS, ...importedChips],
    [importedChips]
  );

  const [activeChipId, setActiveChipId] = useState<string>(BUILTIN_CHIPS[0]!.id);
  const activeChip = useMemo(
    () => allChips.find((c) => c.id === activeChipId) ?? BUILTIN_CHIPS[0]!,
    [allChips, activeChipId]
  );

  const [activeWorkspace, setActiveWorkspace] =
    useState<ActiveWorkspace>('register');
  const [diffMode, setDiffMode] = useState(false);

  // Persistent in-memory register values keyed by `chipId::periph::reg`
  const [registerValues, setRegisterValues] = useState<Record<string, number>>(
    {}
  );

  // Per-chip pin assignments keyed by `chipId -> pinNumber -> PinAssignment`
  const [pinAssignmentsByChip, setPinAssignmentsByChip] = useState<
    Record<string, Record<number, PinAssignment>>
  >({});

  const [isDraggingSvd, setIsDraggingSvd] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const dragDepthRef = useRef(0);
  const regSearchRef = useRef<HTMLInputElement | null>(null);
  const pinSearchRef = useRef<HTMLInputElement | null>(null);

  const showToast = useCallback((next: ToastMessage) => {
    setToast(next);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 5000);
  }, []);

  const ingestSvdContent = useCallback(
    (xmlText: string, fileName?: string) => {
      try {
        const result = parseSvdXml(xmlText, fileName);
        setImportedChips((prev) => {
          const filtered = prev.filter((c) => c.name !== result.chip.name);
          return [...filtered, result.chip];
        });
        setActiveChipId(result.chip.id);
        setActiveWorkspace('register');
        showToast({
          kind: 'success',
          text: t.svdImportedToast(
            result.chip.name,
            result.stats.peripheralCount,
            result.stats.registerCount,
            result.stats.derivedPeripheralsResolved
          ),
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        showToast({
          kind: 'error',
          text: `${t.svdErrorPrefix}: ${msg}`,
        });
      }
    },
    [showToast, t]
  );

  const handleImportSvdFile = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          ingestSvdContent(reader.result, file.name);
        }
      };
      reader.onerror = () => {
        showToast({
          kind: 'error',
          text: `${t.svdErrorPrefix}: Failed to read ${file.name}`,
        });
      };
      reader.readAsText(file);
    },
    [ingestSvdContent, showToast, t.svdErrorPrefix]
  );

  const handleLoadSampleSvd = useCallback(() => {
    ingestSvdContent(SAMPLE_CMSIS_SVD, 'STM32F4_SAMPLE.svd');
  }, [ingestSvdContent]);

  // Global keyboard shortcuts: 1/2 switch views, / focuses search, D toggles Diff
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
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key === '1') {
        e.preventDefault();
        setActiveWorkspace('register');
      } else if (e.key === '2') {
        e.preventDefault();
        setActiveWorkspace('pinout');
      } else if (e.key === '/') {
        e.preventDefault();
        if (activeWorkspace === 'register') {
          regSearchRef.current?.focus();
        } else {
          pinSearchRef.current?.focus();
        }
      } else if (
        (e.key === 'd' || e.key === 'D') &&
        activeWorkspace === 'register'
      ) {
        e.preventDefault();
        setDiffMode((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeWorkspace]);

  const activeChipPins = pinAssignmentsByChip[activeChip.id] ?? {};

  const handleUpdatePin = useCallback(
    (pinNumber: number, next: PinAssignment | null) => {
      setPinAssignmentsByChip((prev) => {
        const currentMap = { ...(prev[activeChip.id] ?? {}) };
        if (next === null) {
          delete currentMap[pinNumber];
        } else {
          currentMap[pinNumber] = next;
        }
        return { ...prev, [activeChip.id]: currentMap };
      });
    },
    [activeChip.id]
  );

  const handleReplacePins = useCallback(
    (nextMap: Record<number, PinAssignment>) => {
      setPinAssignmentsByChip((prev) => ({
        ...prev,
        [activeChip.id]: nextMap,
      }));
    },
    [activeChip.id]
  );

  return (
    <div
      className="relative flex h-screen flex-col overflow-hidden bg-[#0a0e14] text-slate-100"
      onDragEnter={(e) => {
        e.preventDefault();
        dragDepthRef.current++;
        setIsDraggingSvd(true);
      }}
      onDragOver={(e) => {
        e.preventDefault();
      }}
      onDragLeave={(e) => {
        e.preventDefault();
        dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
        if (dragDepthRef.current === 0) setIsDraggingSvd(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        dragDepthRef.current = 0;
        setIsDraggingSvd(false);
        const file = e.dataTransfer.files?.[0];
        if (file) handleImportSvdFile(file);
      }}
    >
      <HeaderBar
        chips={allChips}
        activeChip={activeChip}
        onSelectChip={setActiveChipId}
        activeWorkspace={activeWorkspace}
        onSwitchWorkspace={setActiveWorkspace}
        onImportSvdFile={handleImportSvdFile}
        onLoadSampleSvd={handleLoadSampleSvd}
        locale={locale}
        onSelectLocale={handleSelectLocale}
        t={t}
      />

      {toast && (
        <div
          role="status"
          className={`flex shrink-0 items-center justify-between gap-2 border-b px-4 py-2 font-mono text-xs ${
            toast.kind === 'success'
              ? 'border-emerald-500/40 bg-emerald-500/12 text-emerald-200'
              : 'border-rose-500/40 bg-rose-500/12 text-rose-200'
          }`}
        >
          <span className="flex items-center gap-2">
            {toast.kind === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
            )}
            <span>{toast.text}</span>
          </span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss message"
            className="rounded p-0.5 hover:bg-white/10"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {activeWorkspace === 'register' ? (
        <RegisterWorkbench
          chip={activeChip}
          registerValues={registerValues}
          onChangeRegisterValue={(regKey, nextVal) =>
            setRegisterValues((prev) => ({ ...prev, [regKey]: nextVal }))
          }
          locale={locale}
          t={t}
          searchInputRef={regSearchRef}
          diffMode={diffMode}
          onToggleDiffMode={() => setDiffMode((d) => !d)}
        />
      ) : (
        <PinoutStudio
          chip={activeChip}
          assignments={activeChipPins}
          onUpdateAssignment={handleUpdatePin}
          onReplaceAssignments={handleReplacePins}
          onSwitchToStm32={() => setActiveChipId(BUILTIN_CHIPS[0]!.id)}
          locale={locale}
          t={t}
          searchInputRef={pinSearchRef}
        />
      )}

      {/* Global Drag-and-Drop SVD Overlay */}
      {isDraggingSvd && (
        <div className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-[#0a0e14]/85 backdrop-blur-xs">
          <div className="flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed border-cyan-400 bg-[#11161f] px-10 py-8 text-center shadow-2xl">
            <Upload className="h-10 w-10 text-cyan-400" />
            <div className="font-mono text-base font-bold text-slate-100">
              {t.dropSvdOverlayTitle}
            </div>
            <div className="text-xs text-slate-400">
              {t.dropSvdOverlaySubtitle}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
