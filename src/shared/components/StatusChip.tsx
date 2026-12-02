import type { ReactNode } from 'react';
import './StatusChip.css';

export type StatusChipTone = 'success' | 'neutral';

export function StatusChip({
  children,
  tone = 'neutral',
  title,
}: {
  children: ReactNode;
  tone?: StatusChipTone;
  title?: string;
}) {
  return (
    <span className={`status-chip status-chip--${tone}`} title={title}>
      {children}
    </span>
  );
}
