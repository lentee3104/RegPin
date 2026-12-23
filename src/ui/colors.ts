import type { AccessType, PinDomain } from '../core/types';

export interface FieldColorStyle {
  name: string;
  bgActive: string;
  bgIdle: string;
  border: string;
  text: string;
  bar: string;
  dot: string;
}

/**
 * 8 high-contrast oscilloscope channel colors for adjacent bitfields.
 */
export const FIELD_PALETTE: FieldColorStyle[] = [
  {
    name: 'cyan',
    bgActive: 'bg-cyan-500/25',
    bgIdle: 'bg-cyan-950/35',
    border: 'border-cyan-400/55',
    text: 'text-cyan-300',
    bar: 'bg-cyan-400',
    dot: 'bg-cyan-400',
  },
  {
    name: 'emerald',
    bgActive: 'bg-emerald-500/25',
    bgIdle: 'bg-emerald-950/35',
    border: 'border-emerald-400/55',
    text: 'text-emerald-300',
    bar: 'bg-emerald-400',
    dot: 'bg-emerald-400',
  },
  {
    name: 'amber',
    bgActive: 'bg-amber-500/25',
    bgIdle: 'bg-amber-950/35',
    border: 'border-amber-400/55',
    text: 'text-amber-300',
    bar: 'bg-amber-400',
    dot: 'bg-amber-400',
  },
  {
    name: 'violet',
    bgActive: 'bg-violet-500/25',
    bgIdle: 'bg-violet-950/35',
    border: 'border-violet-400/55',
    text: 'text-violet-300',
    bar: 'bg-violet-400',
    dot: 'bg-violet-400',
  },
  {
    name: 'sky',
    bgActive: 'bg-sky-500/25',
    bgIdle: 'bg-sky-950/35',
    border: 'border-sky-400/55',
    text: 'text-sky-300',
    bar: 'bg-sky-400',
    dot: 'bg-sky-400',
  },
  {
    name: 'rose',
    bgActive: 'bg-rose-500/25',
    bgIdle: 'bg-rose-950/35',
    border: 'border-rose-400/55',
    text: 'text-rose-300',
    bar: 'bg-rose-400',
    dot: 'bg-rose-400',
  },
  {
    name: 'teal',
    bgActive: 'bg-teal-500/25',
    bgIdle: 'bg-teal-950/35',
    border: 'border-teal-400/55',
    text: 'text-teal-300',
    bar: 'bg-teal-400',
    dot: 'bg-teal-400',
  },
  {
    name: 'orange',
    bgActive: 'bg-orange-500/25',
    bgIdle: 'bg-orange-950/35',
    border: 'border-orange-400/55',
    text: 'text-orange-300',
    bar: 'bg-orange-400',
    dot: 'bg-orange-400',
  },
];

export function getFieldColor(index: number): FieldColorStyle {
  return FIELD_PALETTE[index % FIELD_PALETTE.length]!;
}

export const ACCESS_BADGE_STYLES: Record<AccessType, string> = {
  RW: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40',
  RO: 'bg-slate-600/25 text-slate-300 border-slate-500/40',
  WO: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
  W1C: 'bg-rose-500/15 text-rose-300 border-rose-500/40',
  W1S: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
  W1T: 'bg-violet-500/15 text-violet-300 border-violet-500/40',
  RW1O: 'bg-orange-500/15 text-orange-300 border-orange-500/40',
  W1O: 'bg-orange-500/15 text-orange-300 border-orange-500/40',
};

export interface DomainHexColors {
  stroke: string;
  fill: string;
  text: string;
  badgeClass: string;
  dotClass: string;
}

export const DOMAIN_COLORS: Record<PinDomain, DomainHexColors> = {
  power: {
    stroke: '#f43f5e',
    fill: '#3b101d',
    text: '#fda4af',
    badgeClass: 'bg-rose-500/15 text-rose-300 border-rose-500/40',
    dotClass: 'bg-rose-400',
  },
  gnd: {
    stroke: '#64748b',
    fill: '#18202c',
    text: '#cbd5e1',
    badgeClass: 'bg-slate-500/20 text-slate-300 border-slate-500/40',
    dotClass: 'bg-slate-400',
  },
  analog: {
    stroke: '#a78bfa',
    fill: '#231942',
    text: '#ddd6fe',
    badgeClass: 'bg-violet-500/15 text-violet-300 border-violet-500/40',
    dotClass: 'bg-violet-400',
  },
  uart: {
    stroke: '#22d3ee',
    fill: '#0d2b36',
    text: '#a5f3fc',
    badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40',
    dotClass: 'bg-cyan-400',
  },
  spi: {
    stroke: '#fbbf24',
    fill: '#332409',
    text: '#fde68a',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
    dotClass: 'bg-amber-400',
  },
  i2c: {
    stroke: '#c084fc',
    fill: '#2d1645',
    text: '#e9d5ff',
    badgeClass: 'bg-purple-500/15 text-purple-300 border-purple-500/40',
    dotClass: 'bg-purple-400',
  },
  timer: {
    stroke: '#38bdf8',
    fill: '#0e283c',
    text: '#bae6fd',
    badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-500/40',
    dotClass: 'bg-sky-400',
  },
  debug: {
    stroke: '#fb923c',
    fill: '#381e0b',
    text: '#fed7aa',
    badgeClass: 'bg-orange-500/15 text-orange-300 border-orange-500/40',
    dotClass: 'bg-orange-400',
  },
  boot: {
    stroke: '#facc15',
    fill: '#332908',
    text: '#fef08a',
    badgeClass: 'bg-yellow-500/15 text-yellow-300 border-yellow-500/40',
    dotClass: 'bg-yellow-400',
  },
  clock: {
    stroke: '#2dd4bf',
    fill: '#0d2c2a',
    text: '#99f6e4',
    badgeClass: 'bg-teal-500/15 text-teal-300 border-teal-500/40',
    dotClass: 'bg-teal-400',
  },
  reset: {
    stroke: '#ef4444',
    fill: '#381214',
    text: '#fca5a5',
    badgeClass: 'bg-red-500/15 text-red-300 border-red-500/40',
    dotClass: 'bg-red-400',
  },
  gpio: {
    stroke: '#34d399',
    fill: '#0f2b22',
    text: '#a7f3d0',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
    dotClass: 'bg-emerald-400',
  },
  rf: {
    stroke: '#f472b6',
    fill: '#3a1328',
    text: '#fbcfe8',
    badgeClass: 'bg-pink-500/15 text-pink-300 border-pink-500/40',
    dotClass: 'bg-pink-400',
  },
  can: {
    stroke: '#a3e635',
    fill: '#23310c',
    text: '#d9f99d',
    badgeClass: 'bg-lime-500/15 text-lime-300 border-lime-500/40',
    dotClass: 'bg-lime-400',
  },
  usb: {
    stroke: '#60a5fa',
    fill: '#122442',
    text: '#bfdbfe',
    badgeClass: 'bg-blue-500/15 text-blue-300 border-blue-500/40',
    dotClass: 'bg-blue-400',
  },
  nc: {
    stroke: '#475569',
    fill: '#131822',
    text: '#94a3b8',
    badgeClass: 'bg-slate-700/30 text-slate-400 border-slate-600/40',
    dotClass: 'bg-slate-500',
  },
};
