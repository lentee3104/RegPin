import React, { useMemo, useRef, useState } from 'react';
import { getPinWorstSeverity } from '../core/pinDrc';
import type {
  ChipDefinition,
  DrcIssue,
  PackageSpec,
  PinAssignment,
  PinDef,
  PinDomain,
} from '../core/types';
import { DOMAIN_COLORS } from '../ui/colors';

interface IcPackageSvgProps {
  chip: ChipDefinition;
  pkg: PackageSpec;
  assignments: Record<number, PinAssignment>;
  drcIssues: DrcIssue[];
  selectedPinNumber: number | null;
  matchedPinNumbers: Set<number> | null;
  activeDomainFilter: PinDomain | 'all';
  zoom: number;
  pan: { x: number; y: number };
  onZoomChange: (nextZoom: number) => void;
  onPanChange: (nextPan: { x: number; y: number }) => void;
  onSelectPin: (pinNumber: number) => void;
}

interface PackageLayoutConfig {
  viewWidth: number;
  viewHeight: number;
  bx: number;
  by: number;
  bw: number;
  bh: number;
  pinsPerSide: number;
  pitch: number;
  leadLen: number;
  leadThick: number;
  pillLen: number;
  pillHeight: number;
  isQfn: boolean;
  isSoic: boolean;
  epadSize: number;
}

function getLayoutConfig(pkg: PackageSpec): PackageLayoutConfig {
  switch (pkg.type) {
    case 'LQFP48':
      return {
        viewWidth: 1000,
        viewHeight: 1000,
        bx: 308,
        by: 308,
        bw: 384,
        bh: 384,
        pinsPerSide: 12,
        pitch: 28,
        leadLen: 26,
        leadThick: 12,
        pillLen: 210,
        pillHeight: 22,
        isQfn: false,
        isSoic: false,
        epadSize: 0,
      };
    case 'QFN32':
      return {
        viewWidth: 1000,
        viewHeight: 1000,
        bx: 316,
        by: 316,
        bw: 368,
        bh: 368,
        pinsPerSide: 8,
        pitch: 38,
        leadLen: 14,
        leadThick: 16,
        pillLen: 218,
        pillHeight: 26,
        isQfn: true,
        isSoic: false,
        epadSize: 168,
      };
    case 'QFN24':
      return {
        viewWidth: 1000,
        viewHeight: 1000,
        bx: 328,
        by: 328,
        bw: 344,
        bh: 344,
        pinsPerSide: 6,
        pitch: 46,
        leadLen: 14,
        leadThick: 18,
        pillLen: 224,
        pillHeight: 30,
        isQfn: true,
        isSoic: false,
        epadSize: 152,
      };
    case 'SOIC8':
      return {
        viewWidth: 920,
        viewHeight: 520,
        bx: 340,
        by: 100,
        bw: 240,
        bh: 320,
        pinsPerSide: 4,
        pitch: 68,
        leadLen: 36,
        leadThick: 22,
        pillLen: 248,
        pillHeight: 38,
        isQfn: false,
        isSoic: true,
        epadSize: 0,
      };
  }
}

function truncateLabel(text: string, maxChars: number): string {
  if (text.length <= maxChars) return text;
  return text.slice(0, maxChars - 1) + '…';
}

export const IcPackageSvg: React.FC<IcPackageSvgProps> = ({
  chip,
  pkg,
  assignments,
  drcIssues,
  selectedPinNumber,
  matchedPinNumbers,
  activeDomainFilter,
  zoom,
  pan,
  onZoomChange,
  onPanChange,
  onSelectPin,
}) => {
  const cfg = useMemo(() => getLayoutConfig(pkg), [pkg]);
  const [hoveredPin, setHoveredPin] = useState<number | null>(null);
  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origPanX: number;
    origPanY: number;
  }>({ active: false, startX: 0, startY: 0, origPanX: 0, origPanY: 0 });

  const bx2 = cfg.bx + cfg.bw;
  const by2 = cfg.by + cfg.bh;
  const cx = cfg.bx + cfg.bw / 2;
  const cy = cfg.by + cfg.bh / 2;
  const span = (cfg.pinsPerSide - 1) * cfg.pitch;
  const startOffsetX = (cfg.bw - span) / 2;
  const startOffsetY = (cfg.bh - span) / 2;

  const epadPin = useMemo(
    () => pkg.pins.find((p) => p.side === 'epad'),
    [pkg.pins]
  );

  const perimeterPins = useMemo(
    () => pkg.pins.filter((p) => p.side !== 'epad'),
    [pkg.pins]
  );

  function getPinVisualState(pin: PinDef) {
    const assign = assignments[pin.number];
    const selectedFn = assign?.selectedFunction || pin.defaultFunction;
    const fnObj = pin.functions.find((f) => f.name === selectedFn);
    const domain = fnObj?.domain ?? pin.defaultDomain;
    const netLabel = assign?.netLabel?.trim() ?? '';
    const isAssigned = Boolean(netLabel) || selectedFn !== pin.defaultFunction;
    const severity = getPinWorstSeverity(pin.number, drcIssues);
    const isSelected = selectedPinNumber === pin.number;
    const isHovered = hoveredPin === pin.number;

    const searchDimmed =
      matchedPinNumbers !== null && !matchedPinNumbers.has(pin.number);
    const domainDimmed =
      activeDomainFilter !== 'all' &&
      domain !== activeDomainFilter &&
      !pin.functions.some((f) => f.domain === activeDomainFilter);
    const dimmed = searchDimmed || domainDimmed;

    return {
      selectedFn,
      domain,
      netLabel,
      isAssigned,
      severity,
      isSelected,
      isHovered,
      dimmed,
    };
  }

  const handleWheel: React.WheelEventHandler<SVGSVGElement> = (e) => {
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.12 : 0.89;
    const next = Math.min(2.6, Math.max(0.5, Number((zoom * factor).toFixed(2))));
    onZoomChange(next);
  };

  const handlePointerDown: React.PointerEventHandler<SVGSVGElement> = (e) => {
    if ((e.target as Element).closest('[data-pin-hit="true"]')) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origPanX: pan.x,
      origPanY: pan.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove: React.PointerEventHandler<SVGSVGElement> = (e) => {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    onPanChange({
      x: dragRef.current.origPanX + dx,
      y: dragRef.current.origPanY + dy,
    });
  };

  const handlePointerUp: React.PointerEventHandler<SVGSVGElement> = (e) => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  const chamfer = cfg.isSoic ? 0 : 20;
  const bodyPath = cfg.isSoic
    ? ''
    : `M ${cfg.bx + chamfer} ${cfg.by} L ${bx2} ${cfg.by} L ${bx2} ${by2} L ${cfg.bx} ${by2} L ${cfg.bx} ${cfg.by + chamfer} Z`;

  return (
    <div
      className="relative h-full w-full overflow-hidden select-none"
      style={{
        backgroundImage:
          'radial-gradient(circle, rgba(56, 76, 107, 0.35) 1px, transparent 1px)',
        backgroundSize: '20px 20px',
      }}
    >
      <svg
        role="img"
        aria-label={`${chip.name} ${pkg.type} interactive pinout diagram`}
        viewBox={`0 0 ${cfg.viewWidth} ${cfg.viewHeight}`}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        className="h-full w-full cursor-grab active:cursor-grabbing"
      >
        <defs>
          <pattern
            id="epad-copper-hatch"
            width="10"
            height="10"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <rect width="10" height="10" fill="#182230" />
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="10"
              stroke="#3b506e"
              strokeWidth="2.5"
            />
          </pattern>
          <linearGradient id="ic-body-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1b2330" />
            <stop offset="100%" stopColor="#0f151e" />
          </linearGradient>
          <linearGradient id="lead-metal" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#94a3b8" />
            <stop offset="50%" stopColor="#cbd5e1" />
            <stop offset="100%" stopColor="#64748b" />
          </linearGradient>
        </defs>

        <g
          transform={`translate(${pan.x}, ${pan.y}) translate(${cfg.viewWidth / 2}, ${cfg.viewHeight / 2}) scale(${zoom}) translate(${-cfg.viewWidth / 2}, ${-cfg.viewHeight / 2})`}
        >
          {/* IC Package Body */}
          {cfg.isSoic ? (
            <g>
              <rect
                x={cfg.bx}
                y={cfg.by}
                width={cfg.bw}
                height={cfg.bh}
                rx="10"
                fill="url(#ic-body-grad)"
                stroke="#3a4c68"
                strokeWidth="2.5"
              />
              {/* SOIC-8 Pin 1 Top Notch */}
              <path
                d={`M ${cx - 24} ${cfg.by} A 24 24 0 0 0 ${cx + 24} ${cfg.by}`}
                fill="#0a0e14"
                stroke="#3a4c68"
                strokeWidth="2"
              />
            </g>
          ) : (
            <path
              d={bodyPath}
              fill="url(#ic-body-grad)"
              stroke="#3a4c68"
              strokeWidth="2.5"
            />
          )}

          {/* Inner Silkscreen Mold Outline */}
          <rect
            x={cfg.bx + 18}
            y={cfg.by + 18}
            width={cfg.bw - 36}
            height={cfg.bh - 36}
            rx="4"
            fill="none"
            stroke="#243146"
            strokeWidth="1"
            strokeDasharray="4 4"
          />

          {/* Pin 1 Orientation Marker (Laser Dot) */}
          <circle
            cx={cfg.bx + (cfg.isSoic ? 28 : 34)}
            cy={cfg.by + (cfg.isSoic ? 28 : 34)}
            r="6.5"
            fill="#fbbf24"
            opacity="0.9"
          />
          <text
            x={cfg.bx + (cfg.isSoic ? 42 : 47)}
            y={cfg.by + (cfg.isSoic ? 32 : 38)}
            fill="#fbbf24"
            fontSize="10"
            fontFamily="var(--font-mono)"
            fontWeight="700"
          >
            PIN 1
          </text>

          {/* QFN Center Exposed Thermal Pad (EPAD) */}
          {cfg.isQfn && pkg.hasEpad && cfg.epadSize > 0 && (() => {
            const eX = cx - cfg.epadSize / 2;
            const eY = cy - cfg.epadSize / 2;
            const eSelected = epadPin && selectedPinNumber === epadPin.number;
            const eChamfer = 14;
            const epadPath = `M ${eX + eChamfer} ${eY} L ${eX + cfg.epadSize} ${eY} L ${eX + cfg.epadSize} ${eY + cfg.epadSize} L ${eX} ${eY + cfg.epadSize} L ${eX} ${eY + eChamfer} Z`;

            return (
              <g
                data-pin-hit="true"
                onClick={() => epadPin && onSelectPin(epadPin.number)}
                className="cursor-pointer"
              >
                <path
                  d={epadPath}
                  fill="url(#epad-copper-hatch)"
                  stroke={eSelected ? '#22d3ee' : '#4d6485'}
                  strokeWidth={eSelected ? 3 : 1.75}
                />
                <text
                  x={cx}
                  y={cy - 22}
                  textAnchor="middle"
                  fill="#e2e8f0"
                  fontSize="14"
                  fontFamily="var(--font-mono)"
                  fontWeight="700"
                >
                  {chip.name}
                </text>
                <text
                  x={cx}
                  y={cy - 4}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="10.5"
                  fontFamily="var(--font-mono)"
                >
                  {pkg.type}
                </text>
                <rect
                  x={cx - 46}
                  y={cy + 10}
                  width="92"
                  height="22"
                  rx="4"
                  fill="#0f172a"
                  stroke="#64748b"
                  strokeWidth="1"
                />
                <text
                  x={cx}
                  y={cy + 25}
                  textAnchor="middle"
                  fill="#cbd5e1"
                  fontSize="10"
                  fontFamily="var(--font-mono)"
                  fontWeight="600"
                >
                  {pkg.epadLabel ?? 'EPAD (GND)'}
                </text>
              </g>
            );
          })()}

          {/* Center Laser Marking for non-QFN packages (LQFP48 & SOIC-8) */}
          {!cfg.isQfn && (
            <g pointerEvents="none">
              <text
                x={cx}
                y={cy - 14}
                textAnchor="middle"
                fill="#e2e8f0"
                fontSize={cfg.isSoic ? '18' : '20'}
                fontFamily="var(--font-mono)"
                fontWeight="700"
                letterSpacing="0.04em"
              >
                {chip.name}
              </text>
              <text
                x={cx}
                y={cy + 10}
                textAnchor="middle"
                fill="#64748b"
                fontSize="12"
                fontFamily="var(--font-mono)"
                fontWeight="600"
              >
                {pkg.label}
              </text>
              <text
                x={cx}
                y={cy + 30}
                textAnchor="middle"
                fill="#475569"
                fontSize="10.5"
                fontFamily="var(--font-mono)"
              >
                {chip.busType === 'I2C' && chip.i2cAddress !== undefined
                  ? `I2C 7-bit 0x${chip.i2cAddress.toString(16).toUpperCase().padStart(2, '0')}`
                  : chip.vendor}
              </text>
            </g>
          )}

          {/* Perimeter Leads & External Signal / Net Label Pills */}
          {perimeterPins.map((pin) => {
            const st = getPinVisualState(pin);
            const colors = DOMAIN_COLORS[st.domain];
            const isSearchHit =
              matchedPinNumbers !== null && matchedPinNumbers.has(pin.number);

            // Calculate anchor coordinates on body edge & lead/pill geometry
            let edgeX = 0;
            let edgeY = 0;
            let numX = 0;
            let numY = 0;
            let numAnchor: 'start' | 'end' | 'middle' = 'middle';
            let pillTransform = '';
            let pillAlignRight = false;

            if (pin.side === 'left') {
              edgeX = cfg.bx;
              edgeY = cfg.by + startOffsetY + pin.indexOnSide * cfg.pitch;
              numX = cfg.bx + (cfg.isQfn ? 22 : 12);
              numY = edgeY + 3.5;
              numAnchor = 'start';
              pillTransform = `translate(${edgeX - cfg.leadLen - 6}, ${edgeY})`;
              pillAlignRight = true;
            } else if (pin.side === 'right') {
              edgeX = bx2;
              edgeY = by2 - startOffsetY - pin.indexOnSide * cfg.pitch;
              numX = bx2 - (cfg.isQfn ? 22 : 12);
              numY = edgeY + 3.5;
              numAnchor = 'end';
              pillTransform = `translate(${edgeX + cfg.leadLen + 6}, ${edgeY})`;
              pillAlignRight = false;
            } else if (pin.side === 'bottom') {
              edgeX = cfg.bx + startOffsetX + pin.indexOnSide * cfg.pitch;
              edgeY = by2;
              numX = edgeX;
              numY = by2 - (cfg.isQfn ? 20 : 12);
              numAnchor = 'middle';
              pillTransform = `translate(${edgeX}, ${edgeY + cfg.leadLen + 6}) rotate(90)`;
              pillAlignRight = false;
            } else {
              // top side: pins proceed right -> left
              edgeX = bx2 - startOffsetX - pin.indexOnSide * cfg.pitch;
              edgeY = cfg.by;
              numX = edgeX;
              numY = cfg.by + (cfg.isQfn ? 26 : 18);
              numAnchor = 'middle';
              pillTransform = `translate(${edgeX}, ${edgeY - cfg.leadLen - 6}) rotate(-90)`;
              pillAlignRight = false;
            }

            // Lead rect coordinates
            let leadRect = { x: 0, y: 0, w: 0, h: 0 };
            if (pin.side === 'left') {
              leadRect = {
                x: edgeX - cfg.leadLen,
                y: edgeY - cfg.leadThick / 2,
                w: cfg.leadLen + (cfg.isQfn ? 14 : 2),
                h: cfg.leadThick,
              };
            } else if (pin.side === 'right') {
              leadRect = {
                x: edgeX - (cfg.isQfn ? 14 : 2),
                y: edgeY - cfg.leadThick / 2,
                w: cfg.leadLen + (cfg.isQfn ? 14 : 2),
                h: cfg.leadThick,
              };
            } else if (pin.side === 'bottom') {
              leadRect = {
                x: edgeX - cfg.leadThick / 2,
                y: edgeY - (cfg.isQfn ? 14 : 2),
                w: cfg.leadThick,
                h: cfg.leadLen + (cfg.isQfn ? 14 : 2),
              };
            } else {
              leadRect = {
                x: edgeX - cfg.leadThick / 2,
                y: edgeY - cfg.leadLen,
                w: cfg.leadThick,
                h: cfg.leadLen + (cfg.isQfn ? 14 : 2),
              };
            }

            const primaryDisplay = st.netLabel
              ? truncateLabel(st.netLabel, cfg.isSoic ? 18 : 14)
              : truncateLabel(st.selectedFn, cfg.isSoic ? 18 : 14);
            const secondaryDisplay = st.netLabel
              ? truncateLabel(st.selectedFn, 11)
              : pin.name !== st.selectedFn
                ? pin.name
                : '';

            const pillStroke =
              st.severity === 'error'
                ? '#f43f5e'
                : st.isSelected
                  ? '#22d3ee'
                  : isSearchHit
                    ? '#fbbf24'
                    : st.isAssigned
                      ? colors.stroke
                      : '#26344a';

            const pillFill = st.isSelected
              ? '#112c3b'
              : st.isAssigned
                ? colors.fill
                : '#111722';

            const pillX = pillAlignRight ? -cfg.pillLen : 0;
            const pillY = -cfg.pillHeight / 2;

            return (
              <g
                key={pin.number}
                data-pin-hit="true"
                data-pin-number={pin.number}
                onClick={() => onSelectPin(pin.number)}
                onMouseEnter={() => setHoveredPin(pin.number)}
                onMouseLeave={() => setHoveredPin(null)}
                opacity={st.dimmed ? 0.22 : 1}
                className="cursor-pointer transition-opacity duration-150"
              >
                <title>
                  {`Pin ${pin.designator} (${pin.name}) · ${st.selectedFn}${
                    st.netLabel ? ` · Net: ${st.netLabel}` : ''
                  }`}
                </title>

                {/* Metallic Lead / QFN Pad */}
                <rect
                  x={leadRect.x}
                  y={leadRect.y}
                  width={leadRect.w}
                  height={leadRect.h}
                  rx={cfg.isQfn ? 3 : 2}
                  fill={
                    st.isSelected
                      ? '#22d3ee'
                      : st.severity === 'error'
                        ? '#fb7185'
                        : st.isHovered
                          ? '#e2e8f0'
                          : 'url(#lead-metal)'
                  }
                  stroke={st.isSelected ? '#67e8f9' : '#334155'}
                  strokeWidth={st.isSelected ? 1.5 : 0.8}
                />

                {/* Pin Number inside package edge */}
                <text
                  x={numX}
                  y={numY}
                  textAnchor={numAnchor}
                  fill={st.isSelected ? '#67e8f9' : '#64748b'}
                  fontSize="9.5"
                  fontFamily="var(--font-mono)"
                  fontWeight={st.isSelected ? '700' : '500'}
                  pointerEvents="none"
                >
                  {pin.designator}
                </text>

                {/* External Signal / Net Label Pill */}
                <g transform={pillTransform}>
                  <rect
                    x={pillX}
                    y={pillY}
                    width={cfg.pillLen}
                    height={cfg.pillHeight}
                    rx="4"
                    fill={pillFill}
                    stroke={pillStroke}
                    strokeWidth={
                      st.isSelected || st.severity === 'error' || isSearchHit
                        ? 2
                        : 1
                    }
                  />

                  {/* Domain color bar at inner edge of pill */}
                  <rect
                    x={pillAlignRight ? -5 : 0}
                    y={pillY}
                    width="5"
                    height={cfg.pillHeight}
                    rx="2"
                    fill={colors.stroke}
                  />

                  {/* Pin Primary Name / Net Label */}
                  <text
                    x={pillAlignRight ? -11 : 11}
                    y={cfg.isSoic && secondaryDisplay ? -2 : 4}
                    textAnchor={pillAlignRight ? 'end' : 'start'}
                    fill={st.netLabel ? '#f8fafc' : colors.text}
                    fontSize={cfg.isSoic ? '13' : '11'}
                    fontFamily="var(--font-mono)"
                    fontWeight={st.isAssigned ? '700' : '500'}
                    pointerEvents="none"
                  >
                    {primaryDisplay}
                  </text>

                  {/* Secondary pin name / selected AF tag */}
                  {secondaryDisplay && (
                    <text
                      x={
                        cfg.isSoic
                          ? pillAlignRight
                            ? -11
                            : 11
                          : pillAlignRight
                            ? pillX + 8
                            : cfg.pillLen - 8
                      }
                      y={cfg.isSoic ? 12 : 3.5}
                      textAnchor={
                        cfg.isSoic
                          ? pillAlignRight
                            ? 'end'
                            : 'start'
                          : pillAlignRight
                            ? 'start'
                            : 'end'
                      }
                      fill="#94a3b8"
                      fontSize={cfg.isSoic ? '10' : '9.5'}
                      fontFamily="var(--font-mono)"
                      pointerEvents="none"
                    >
                      {secondaryDisplay}
                    </text>
                  )}

                  {/* DRC Warning / Error Indicator Badge */}
                  {st.severity && (st.severity === 'error' || st.severity === 'warning') && (
                    <g
                      transform={`translate(${pillAlignRight ? pillX - 10 : cfg.pillLen + 10}, 0)`}
                    >
                      <circle
                        r="8"
                        fill={st.severity === 'error' ? '#e11d48' : '#d97706'}
                        stroke="#0a0e14"
                        strokeWidth="1.5"
                      />
                      <text
                        y="3.5"
                        textAnchor="middle"
                        fill="#ffffff"
                        fontSize="10"
                        fontFamily="var(--font-mono)"
                        fontWeight="800"
                      >
                        !
                      </text>
                    </g>
                  )}
                </g>
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
};
