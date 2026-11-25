import type { ReactNode } from 'react';

/** Small schematic drawings of the thirteen step layouts. They use the theme colours, so they follow light and dark mode. */

const ITEM = 'var(--muted)';
const LIT = 'var(--accent)';
const GOOD = 'var(--accent)';
const BAD = 'var(--heading)';

function Box({ x, y, w = 14, h = 9, fill = ITEM }: { x: number; y: number; w?: number; h?: number; fill?: string }) {
  return <rect x={x} y={y} width={w} height={h} rx={2} fill={fill} />;
}

function Frame({ x, y, w, h, lit = false }: { x: number; y: number; w: number; h: number; lit?: boolean }) {
  return <rect x={x} y={y} width={w} height={h} rx={5} fill="none" stroke={lit ? LIT : ITEM} strokeWidth={lit ? 2 : 1} strokeDasharray={lit ? undefined : '3 2'} />;
}

const ART: Record<string, ReactNode> = {
  row: (
    <>
      {[10, 30, 50, 70, 90].map((x) => <Box key={x} x={x} y={27} />)}
    </>
  ),
  stack: (
    <>
      {[12, 22, 32, 42].map((y, i) => <Box key={y} x={40 + i * 4} y={y - 4} w={40} />)}
    </>
  ),
  chunks: (
    <>
      <Frame x={6} y={12} w={44} h={40} />
      <Frame x={70} y={12} w={44} h={40} />
      <Box x={14} y={22} w={12} /><Box x={30} y={22} w={12} /><Box x={14} y={38} w={12} /><Box x={30} y={38} w={12} />
      <Box x={78} y={22} w={12} /><Box x={94} y={22} w={12} /><Box x={78} y={38} w={12} /><Box x={94} y={38} w={12} />
    </>
  ),
  parallel: (
    <>
      <Frame x={6} y={12} w={44} h={40} />
      <Frame x={70} y={12} w={44} h={40} lit />
      <Box x={14} y={22} w={12} /><Box x={30} y={22} w={12} /><Box x={14} y={38} w={12} /><Box x={30} y={38} w={12} />
      <Box x={78} y={22} w={12} fill={LIT} /><Box x={94} y={22} w={12} fill={LIT} /><Box x={78} y={38} w={12} fill={LIT} /><Box x={94} y={38} w={12} fill={LIT} />
    </>
  ),
  funnel: (
    <>
      {[16, 36, 56, 76, 96].map((x) => <Box key={x} x={x - 6} y={10} w={12} h={8} />)}
      <path d="M14 22 L106 22 L72 52 L48 52 Z" fill="none" stroke={LIT} strokeWidth={2} />
      <Box x={50} y={50} w={20} h={8} fill={LIT} />
    </>
  ),
  gate: (
    <>
      <line x1={6} y1={32} x2={114} y2={32} stroke={ITEM} strokeWidth={1} />
      <Box x={14} y={14} w={12} fill={GOOD} /><Box x={32} y={14} w={12} fill={GOOD} /><Box x={50} y={14} w={12} fill={GOOD} />
      <Box x={14} y={42} w={12} fill={BAD} /><Box x={32} y={42} w={12} fill={BAD} />
      <Box x={78} y={14} w={28} fill={GOOD} />
    </>
  ),
  match: (
    <>
      <Box x={8} y={10} w={14} /><Box x={8} y={26} w={14} /><Box x={8} y={42} w={14} />
      <Box x={98} y={10} w={14} /><Box x={98} y={26} w={14} /><Box x={98} y={42} w={14} />
      <line x1={22} y1={14} x2={98} y2={14} stroke={GOOD} strokeWidth={2} />
      <line x1={22} y1={30} x2={98} y2={42} stroke={BAD} strokeWidth={2} strokeDasharray="4 3" />
      <line x1={22} y1={46} x2={98} y2={30} stroke={GOOD} strokeWidth={2} />
    </>
  ),
  graph: (
    <>
      <circle cx={30} cy={22} r={7} fill={ITEM} /><circle cx={60} cy={12} r={7} fill={ITEM} />
      <circle cx={90} cy={22} r={7} fill={ITEM} /><circle cx={60} cy={44} r={7} fill={ITEM} />
      <line x1={37} y1={22} x2={53} y2={13} stroke={ITEM} strokeWidth={1.5} />
      <line x1={67} y1={13} x2={83} y2={22} stroke={ITEM} strokeWidth={1.5} />
      <line x1={37} y1={24} x2={53} y2={42} stroke={ITEM} strokeWidth={1.5} />
      <path d="M90 29 C 100 50, 80 58, 67 48" fill="none" stroke="#60a5fa" strokeWidth={2} />
    </>
  ),
  bins: (
    <>
      <Frame x={6} y={6} w={34} h={52} />
      <Frame x={43} y={6} w={34} h={52} />
      <Frame x={80} y={6} w={34} h={52} />
      <Box x={12} y={14} w={22} /><Box x={12} y={28} w={22} />
      <Box x={49} y={14} w={22} fill={LIT} />
      <Box x={86} y={14} w={22} /><Box x={86} y={28} w={22} /><Box x={86} y={42} w={22} />
    </>
  ),
  timeline: (
    <>
      <line x1={8} y1={36} x2={112} y2={36} stroke={ITEM} strokeWidth={1.5} />
      {[14, 34, 54, 74, 94].map((x, i) => (
        <g key={x}>
          <circle cx={x} cy={36} r={3.5} fill={LIT} />
          <Box x={x - 7} y={i % 2 ? 14 : 44} w={14} h={8} />
        </g>
      ))}
    </>
  ),
  store: (
    <>
      <ellipse cx={92} cy={14} rx={18} ry={5} fill="none" stroke={ITEM} />
      <path d="M74 14 L74 50 A18 5 0 0 0 110 50 L110 14" fill="none" stroke={ITEM} />
      <Box x={12} y={22} w={20} /><Box x={12} y={36} w={20} /><Box x={12} y={50} w={20} />
      <path d="M36 30 L68 30" stroke={LIT} strokeWidth={2} />
      <path d="M64 26 L70 30 L64 34" fill="none" stroke={LIT} strokeWidth={2} />
    </>
  ),
  doc: (
    <>
      <rect x={70} y={6} width={42} height={52} rx={3} fill="none" stroke={ITEM} />
      <line x1={78} y1={18} x2={104} y2={18} stroke={LIT} strokeWidth={2} />
      <line x1={78} y1={26} x2={104} y2={26} stroke={ITEM} />
      <line x1={78} y1={34} x2={104} y2={34} stroke={ITEM} />
      <line x1={78} y1={42} x2={104} y2={42} stroke={ITEM} />
      <Box x={10} y={10} w={14} /><Box x={10} y={26} w={14} /><Box x={10} y={42} w={14} />
      <path d="M28 14 L66 14 M28 30 L66 30 M28 46 L66 46" stroke={ITEM} strokeDasharray="3 3" />
    </>
  ),
  shrink: (
    <>
      <Box x={8} y={22} w={26} h={20} />
      <Box x={40} y={24} w={18} h={16} />
      <Box x={64} y={26} w={12} h={12} />
      <Box x={82} y={28} w={8} h={8} fill={LIT} />
    </>
  ),
};

export default function LayoutArt({ name }: { name: string }) {
  return (
    <svg viewBox="0 0 120 64" role="img" aria-label={`${name} layout`} className="layout-art">
      {ART[name] ?? null}
    </svg>
  );
}

export const LAYOUT_NAMES = Object.keys(ART);
