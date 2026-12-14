import type { ReactElement } from 'react';
/** Placeholder pictures until the illustrator delivers real ones (content-inventory §6). */
const PICS: Record<string, ReactElement> = {
  drop: <path d="M32 8C24 20 16 30 16 40a16 16 0 0 0 32 0C48 30 40 20 32 8z" fill="var(--ind)" opacity="0.85" />,
  house: <><path d="M10 30L32 12l22 18v24H10z" fill="var(--lat)" /><rect x="26" y="38" width="12" height="16" fill="var(--surf)" /></>,
  sun: <><circle cx="32" cy="32" r="13" fill="var(--gold)" /><path d="M32 6v7M32 51v7M6 32h7M51 32h7M13.6 13.6l5 5M45.4 45.4l5 5M13.6 50.4l5-5M45.4 18.6l5-5" stroke="var(--gold)" strokeWidth="4" strokeLinecap="round" /></>,
  tree: <><rect x="29" y="38" width="6" height="18" fill="#7A5A3A" /><circle cx="32" cy="28" r="16" fill="var(--grn)" /></>,
  'person-a': <><circle cx="32" cy="20" r="10" fill="var(--lat)" /><path d="M14 56c2-14 10-22 18-22s16 8 18 22z" fill="var(--lat)" /></>,
  'person-b': <><circle cx="32" cy="20" r="10" fill="var(--ind)" /><path d="M14 56c2-14 10-22 18-22s16 8 18 22z" fill="var(--ind)" /></>,
  'person-c': <><circle cx="32" cy="28" r="8" fill="var(--grn)" /><path d="M20 56c1-10 6-16 12-16s11 6 12 16z" fill="var(--grn)" /></>,
  'person-d': <><circle cx="32" cy="20" r="10" fill="var(--gold)" /><path d="M14 56c2-14 10-22 18-22s16 8 18 22z" fill="var(--gold)" /><path d="M24 16h16" stroke="var(--surf)" strokeWidth="3" /></>
};

export function Picture({ id, size = 64 }: { id?: string; size?: number }) {
  if (id && id.includes('/')) return <img src={id} alt="" width={size} height={size} style={{ objectFit: 'contain' }} />;
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 64 64">
      {(id && PICS[id]) || <rect x="8" y="8" width="48" height="48" rx="10" fill="var(--sunk)" />}
    </svg>
  );
}
