import type { ReactNode } from 'react';
import './PageContentLayout.css';

export function PageContentLayout({ children }: { children: ReactNode }) {
  return <section className="page-content-layout m-4">{children}</section>;
}
