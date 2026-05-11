/**
 * Hand-drawn-style inline SVG icons. Pastel/illustrated, sized via CSS.
 * Each icon uses currentColor for stroke so it can be tinted per tile.
 */
import type { ReactNode } from 'react';

interface P { size?: number; className?: string; }

const wrap = (size: number, content: ReactNode, className?: string) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 64 64"
    fill="none"
    stroke="currentColor"
    strokeWidth={2.2}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    {content}
  </svg>
);

/** Lotus — for Bhagavad Gita */
export function LotusIcon({ size = 44, className }: P) {
  return wrap(size, (
    <>
      <path d="M32 46c-9 0-15-5-16-12 4 1 8 3 11 7" fill="#fde2e7" />
      <path d="M32 46c9 0 15-5 16-12-4 1-8 3-11 7" fill="#fde2e7" />
      <path d="M32 46c-7-2-12-8-12-16 4 2 8 6 10 12" fill="#fbcfe8" />
      <path d="M32 46c7-2 12-8 12-16-4 2-8 6-10 12" fill="#fbcfe8" />
      <path d="M32 46c-3-4-4-10-2-18 3 4 4 10 4 16" fill="#f9a8d4" />
      <path d="M32 46c3-4 4-10 2-18-3 4-4 10-4 16" fill="#f9a8d4" />
      <ellipse cx="32" cy="46" rx="14" ry="3" fill="#f5d0fe" />
    </>
  ), className);
}

/** Open book — for Srimad Bhagavatam */
export function BookIcon({ size = 44, className }: P) {
  return wrap(size, (
    <>
      <path d="M10 16c6-3 14-3 22 1v36c-8-4-16-4-22-1V16z" fill="#fef3c7" />
      <path d="M54 16c-6-3-14-3-22 1v36c8-4 16-4 22-1V16z" fill="#fde68a" />
      <path d="M16 24h12M16 30h12M16 36h10" stroke="#a16207" />
      <path d="M36 24h12M36 30h12M36 36h10" stroke="#a16207" />
    </>
  ), className);
}

/** Quill / scroll — for Caitanya Caritamrita */
export function QuillIcon({ size = 44, className }: P) {
  return wrap(size, (
    <>
      <path d="M14 50c4-10 14-22 28-32 4 4 4 10-2 16-10 10-22 16-26 16z" fill="#dbeafe" />
      <path d="M16 48l8-8" stroke="#1e40af" />
      <circle cx="44" cy="20" r="3" fill="#93c5fd" stroke="#1e40af" />
    </>
  ), className);
}

/** Crown — for Yudhisthira */
export function CrownIcon({ size = 44, className }: P) {
  return wrap(size, (
    <>
      <path d="M10 44l4-22 10 12L32 16l8 18 10-12 4 22z" fill="#fef3c7" />
      <path d="M10 44h44v6H10z" fill="#fde68a" />
      <circle cx="14" cy="22" r="2" fill="#f59e0b" stroke="none" />
      <circle cx="32" cy="16" r="2" fill="#f59e0b" stroke="none" />
      <circle cx="50" cy="22" r="2" fill="#f59e0b" stroke="none" />
    </>
  ), className);
}

/** Mace — for Bhima */
export function MaceIcon({ size = 44, className }: P) {
  return wrap(size, (
    <>
      <path d="M14 50l28-28" stroke="#92400e" />
      <circle cx="46" cy="18" r="10" fill="#fed7aa" />
      <path d="M46 8v20M36 18h20M40 12l12 12M52 12L40 24" stroke="#9a3412" />
    </>
  ), className);
}

/** Bow & arrow — for Arjuna */
export function BowIcon({ size = 44, className }: P) {
  return wrap(size, (
    <>
      <path d="M16 12c20 6 20 34 0 40" fill="#ede9fe" />
      <path d="M14 12L52 50" stroke="#6d28d9" />
      <path d="M44 42l8 8M50 36l2 14M36 44l14 8" stroke="#6d28d9" />
    </>
  ), className);
}

/** Horse — for Nakula */
export function HorseIcon({ size = 44, className }: P) {
  return wrap(size, (
    <>
      <path d="M14 50c0-10 6-18 14-22l4-10 6 4-2 6 10 4c4 4 6 10 6 18H14z" fill="#cffafe" />
      <circle cx="36" cy="22" r="1.5" fill="#0e7490" stroke="none" />
      <path d="M40 18l4-4M44 22l6-2" stroke="#0e7490" />
    </>
  ), className);
}

/** Search */
export function SearchIcon({ size = 22, className }: P) {
  return wrap(size, (
    <>
      <circle cx="27" cy="27" r="14" fill="none" />
      <path d="M38 38l14 14" />
    </>
  ), className);
}

/** Library / scriptures (stack of books) */
export function LibraryIcon({ size = 22, className }: P) {
  return wrap(size, (
    <>
      <rect x="10" y="10" width="14" height="44" rx="2" fill="#fde2e7" />
      <rect x="26" y="16" width="14" height="38" rx="2" fill="#dbeafe" />
      <rect x="42" y="22" width="12" height="32" rx="2" fill="#fef3c7" />
    </>
  ), className);
}

/** Lotus mini for tab */
export function LotusMini({ size = 22, className }: P) {
  return wrap(size, (
    <>
      <path d="M32 48c-10 0-16-6-16-14 5 1 11 5 13 10M32 48c10 0 16-6 16-14-5 1-11 5-13 10" fill="#fbcfe8" />
      <path d="M32 48c-4-4-6-12-3-22 4 4 6 12 4 18M32 48c4-4 6-12 3-22-4 4-6 12-4 18" fill="#f9a8d4" />
    </>
  ), className);
}

/** Group icon (people) */
export function GroupsIcon({ size = 22, className }: P) {
  return wrap(size, (
    <>
      <circle cx="22" cy="22" r="8" fill="#ede9fe" />
      <circle cx="44" cy="24" r="6" fill="#fde68a" />
      <path d="M10 50c2-8 8-12 14-12s12 4 14 12" fill="#ede9fe" />
      <path d="M36 50c1-6 5-10 10-10s9 4 10 10" fill="#fde68a" />
    </>
  ), className);
}

/** Settings / more */
export function MoreIcon({ size = 22, className }: P) {
  return wrap(size, (
    <>
      <circle cx="32" cy="32" r="6" fill="#cffafe" />
      <path d="M32 8v8M32 48v8M8 32h8M48 32h8M14 14l6 6M44 44l6 6M14 50l6-6M44 20l6-6" />
    </>
  ), className);
}

/** Plus */
export function PlusIcon({ size = 22, className }: P) {
  return wrap(size, (
    <>
      <circle cx="32" cy="32" r="22" fill="#fde2e7" />
      <path d="M32 20v24M20 32h24" />
    </>
  ), className);
}

/** Play */
export function PlayIcon({ size = 18, className }: P) {
  return wrap(size, (
    <>
      <circle cx="32" cy="32" r="22" fill="#fff" stroke="none" />
      <path d="M27 22l16 10-16 10z" fill="currentColor" stroke="none" />
    </>
  ), className);
}

/** Pause */
export function PauseIcon({ size = 18, className }: P) {
  return wrap(size, (
    <>
      <circle cx="32" cy="32" r="22" fill="#fff" stroke="none" />
      <rect x="24" y="22" width="6" height="20" rx="1.5" fill="currentColor" stroke="none" />
      <rect x="34" y="22" width="6" height="20" rx="1.5" fill="currentColor" stroke="none" />
    </>
  ), className);
}

/** Sparkle (decorative) */
export function SparkleIcon({ size = 18, className }: P) {
  return wrap(size, (
    <>
      <path d="M32 14l3 12 12 3-12 3-3 12-3-12-12-3 12-3z" fill="#fef9c3" />
    </>
  ), className);
}

/** Arrow right */
export function ArrowRightIcon({ size = 16, className }: P) {
  return wrap(size, (
    <>
      <path d="M14 32h36M36 18l14 14-14 14" />
    </>
  ), className);
}
