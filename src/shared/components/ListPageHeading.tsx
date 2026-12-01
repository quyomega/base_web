import type { ReactNode } from 'react';

export function ListPageHeading({
  title,
  total,
  itemLabel,
  actions,
}: {
  title: string;
  total: number;
  itemLabel: string;
  actions?: ReactNode;
}) {
  return (
    <div className="list-page-heading pt-4 px-4">
      <div>
        <h1>{title}</h1>
        <p>Tổng: <strong>{total} {itemLabel}</strong></p>
      </div>
      {actions && <div className="list-page-heading__actions">{actions}</div>}
    </div>
  );
}
