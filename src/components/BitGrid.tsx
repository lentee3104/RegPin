import React, { useMemo } from 'react';
import { findFieldAtBit, getBit } from '../core/bitMath';
import type { BitWidth, RegisterField } from '../core/types';
import { localizeHwText } from '../i18n/hardwareZh';
import type { Locale, Translations } from '../i18n/translations';
import { getFieldColor } from '../ui/colors';

interface BitGridProps {
  bitWidth: BitWidth;
  value: number;
  resetValue: number;
  compareValue?: number;
  diffMode: boolean;
  fields: RegisterField[];
  hoveredFieldName: string | null;
  onHoverField: (fieldName: string | null) => void;
  onClickBit: (bitIndex: number, owningField: RegisterField | undefined) => void;
  locale: Locale;
  t: Translations;
}

interface RowSpec {
  msb: number;
  lsb: number;
}

interface BracketSpan {
  key: string;
  field?: RegisterField;
  startCol: number; // 1-based CSS grid column
  spanCols: number;
  colorIndex: number;
  label: string;
  rangeLabel: string;
}

export const BitGrid: React.FC<BitGridProps> = ({
  bitWidth,
  value,
  resetValue,
  compareValue,
  diffMode,
  fields,
  hoveredFieldName,
  onHoverField,
  onClickBit,
  locale,
  t,
}) => {
  const fieldColorIndexMap = useMemo(() => {
    const map = new Map<string, number>();
    fields.forEach((f, idx) => {
      map.set(`${f.name}:${f.bitOffset}`, idx);
    });
    return map;
  }, [fields]);

  const rows: RowSpec[] = useMemo(() => {
    if (bitWidth === 32) {
      return [
        { msb: 31, lsb: 16 },
        { msb: 15, lsb: 0 },
      ];
    }
    if (bitWidth === 16) {
      return [{ msb: 15, lsb: 0 }];
    }
    return [{ msb: 7, lsb: 0 }];
  }, [bitWidth]);

  const colsPerRow = bitWidth === 8 ? 8 : 16;

  function buildRowBrackets(row: RowSpec): BracketSpan[] {
    const spans: BracketSpan[] = [];
    let bit = row.msb;
    while (bit >= row.lsb) {
      const f = findFieldAtBit(fields, bit);
      const startCol = row.msb - bit + 1;
      if (f) {
        const clampedLsb = Math.max(f.bitOffset, row.lsb);
        const spanCols = bit - clampedLsb + 1;
        const colorIdx =
          fieldColorIndexMap.get(`${f.name}:${f.bitOffset}`) ?? 0;
        const fMsb = f.bitOffset + f.bitWidth - 1;
        const rangeLabel =
          f.bitWidth === 1 ? `[${f.bitOffset}]` : `[${fMsb}:${f.bitOffset}]`;
        spans.push({
          key: `f-${f.name}-${f.bitOffset}-${row.lsb}`,
          field: f,
          startCol,
          spanCols,
          colorIndex: colorIdx,
          label: f.name,
          rangeLabel,
        });
        bit = clampedLsb - 1;
      } else {
        let nextBit = bit - 1;
        while (nextBit >= row.lsb && !findFieldAtBit(fields, nextBit)) {
          nextBit--;
        }
        const spanCols = bit - nextBit;
        spans.push({
          key: `resv-${bit}-${nextBit + 1}`,
          startCol,
          spanCols,
          colorIndex: -1,
          label: t.reservedBitLabel,
          rangeLabel:
            spanCols === 1 ? `[${bit}]` : `[${bit}:${nextBit + 1}]`,
        });
        bit = nextBit;
      }
    }
    return spans;
  }

  return (
    <div className="space-y-3">
      {rows.map((row) => {
        const bits: number[] = [];
        for (let b = row.msb; b >= row.lsb; b--) bits.push(b);
        const brackets = buildRowBrackets(row);

        return (
          <div
            key={`${row.msb}-${row.lsb}`}
            className="overflow-x-auto pb-1"
          >
            <div
              className="min-w-[540px]"
              style={{
                display: 'grid',
                gridTemplateColumns: `repeat(${colsPerRow}, minmax(0, 1fr))`,
                columnGap: '4px',
                rowGap: '4px',
              }}
            >
              {/* Row 1: Bit index labels */}
              {bits.map((b) => {
                const isNibbleEnd = b % 4 === 0 && b !== row.lsb;
                return (
                  <div
                    key={`idx-${b}`}
                    className={`flex items-center justify-center font-mono text-[10px] leading-none text-slate-500 ${
                      isNibbleEnd ? 'mr-1.5' : ''
                    }`}
                  >
                    {b}
                  </div>
                );
              })}

              {/* Row 2: Clickable Bit Cells */}
              {bits.map((b) => {
                const f = findFieldAtBit(fields, b);
                const bitVal = getBit(value, b);
                const baseline = diffMode && compareValue !== undefined ? compareValue : resetValue;
                const baseBitVal = getBit(baseline, b);
                const isChanged = bitVal !== baseBitVal;
                const isHovered = Boolean(f && hoveredFieldName === f.name);
                const isNibbleEnd = b % 4 === 0 && b !== row.lsb;

                const colorIdx = f
                  ? fieldColorIndexMap.get(`${f.name}:${f.bitOffset}`) ?? 0
                  : -1;
                const palette = colorIdx >= 0 ? getFieldColor(colorIdx) : null;

                let cellStyle =
                  'bg-reserved-hatch border-[#263246] text-slate-500 hover:border-slate-500';
                if (palette) {
                  cellStyle =
                    bitVal === 1
                      ? `${palette.bgActive} ${palette.border} ${palette.text} font-bold`
                      : `${palette.bgIdle} border-[#263246] text-slate-300 hover:border-slate-500`;
                }

                const hoverRing = isHovered
                  ? 'ring-2 ring-cyan-400/80 border-cyan-300'
                  : '';
                const changedRing =
                  isChanged && !isHovered
                    ? diffMode
                      ? bitVal === 1
                        ? 'ring-1 ring-emerald-400/90'
                        : 'ring-1 ring-rose-400/90'
                      : 'ring-1 ring-amber-400/85'
                    : '';

                const tooltipText = f
                  ? `Bit ${b} · ${f.name} (${f.access})${
                      isChanged ? ` · ${baseBitVal} → ${bitVal}` : ''
                    }`
                  : `Bit ${b} · ${t.reservedBitLabel}`;

                return (
                  <button
                    key={`bit-${b}`}
                    type="button"
                    data-bit={b}
                    aria-label={tooltipText}
                    title={tooltipText}
                    onMouseEnter={() => onHoverField(f?.name ?? null)}
                    onMouseLeave={() => onHoverField(null)}
                    onClick={() => onClickBit(b, f)}
                    className={`relative flex h-10 select-none flex-col items-center justify-center rounded border font-mono text-sm transition ${cellStyle} ${hoverRing} ${changedRing} ${
                      isNibbleEnd ? 'mr-1.5' : ''
                    }`}
                  >
                    <span>{bitVal}</span>
                    {isChanged && (
                      <span
                        className={`absolute top-1 right-1 h-1.5 w-1.5 rounded-full ${
                          diffMode
                            ? bitVal === 1
                              ? 'bg-emerald-400'
                              : 'bg-rose-400'
                            : 'bg-amber-400'
                        }`}
                      />
                    )}
                    {f && f.access === 'RO' && (
                      <span className="absolute bottom-0.5 font-mono text-[8px] leading-none text-slate-400/80">
                        RO
                      </span>
                    )}
                  </button>
                );
              })}

              {/* Row 3: Contiguous Field Brackets */}
              {brackets.map((span) => {
                const palette =
                  span.colorIndex >= 0 ? getFieldColor(span.colorIndex) : null;
                const isHovered = Boolean(
                  span.field && hoveredFieldName === span.field.name
                );

                return (
                  <div
                    key={span.key}
                    style={{
                      gridColumn: `${span.startCol} / span ${span.spanCols}`,
                    }}
                    title={`${span.label} ${span.rangeLabel}${
                      span.field?.description
                        ? ` — ${localizeHwText(span.field.description, locale)}`
                        : ''
                    }`}
                    onMouseEnter={() => onHoverField(span.field?.name ?? null)}
                    onMouseLeave={() => onHoverField(null)}
                    className={`flex min-w-0 cursor-default flex-col items-center rounded-b px-1 pt-0.5 pb-1 transition ${
                      isHovered
                        ? 'bg-cyan-500/15'
                        : palette
                          ? 'bg-[#121822]'
                          : 'bg-transparent'
                    }`}
                  >
                    <div
                      className={`mb-1 h-0.5 w-full rounded-full ${
                        palette ? palette.bar : 'bg-slate-700/60'
                      } ${isHovered ? 'opacity-100' : 'opacity-70'}`}
                    />
                    <span
                      className={`max-w-full truncate font-mono text-[10px] leading-tight ${
                        palette
                          ? isHovered
                            ? 'font-semibold text-white'
                            : palette.text
                          : 'text-slate-600'
                      }`}
                    >
                      {span.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};
