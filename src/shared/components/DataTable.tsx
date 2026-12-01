import { useEffect, useId, useRef, type ReactNode } from 'react';
import './DataList.css';

export type DataTableColumn<T> = {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  className?: string;
  stickyEnd?: boolean;
};

export type DataTableHeaderGroup = {
  key: string;
  header: string;
  columnKeys: string[];
};

export function DataTable<T>({
  columns,
  rows,
  rowKey,
  emptyMessage = 'Không có dữ liệu.',
  headerGroups = [],
}: {
  columns: DataTableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  emptyMessage?: string;
  headerGroups?: DataTableHeaderGroup[];
}) {
  const tableId = useId();
  const tableScrollRef = useRef<HTMLDivElement>(null);
  const horizontalScrollRef = useRef<HTMLDivElement>(null);
  const horizontalContentRef = useRef<HTMLDivElement>(null);
  const isSyncingScroll = useRef(false);

  useEffect(() => {
    const tableScroll = tableScrollRef.current;
    const table = tableScroll?.querySelector('table');
    const horizontalScroll = horizontalScrollRef.current;
    const horizontalContent = horizontalContentRef.current;
    if (!tableScroll || !table || !horizontalScroll || !horizontalContent) return undefined;

    const updateScrollbar = () => {
      horizontalContent.style.width = `${table.scrollWidth}px`;
      horizontalScroll.hidden = tableScroll.scrollWidth <= tableScroll.clientWidth;
      horizontalScroll.scrollLeft = tableScroll.scrollLeft;
    };

    const syncScroll = (source: HTMLElement, target: HTMLElement) => {
      if (isSyncingScroll.current || source.scrollLeft === target.scrollLeft) return;
      isSyncingScroll.current = true;
      target.scrollLeft = source.scrollLeft;
      requestAnimationFrame(() => { isSyncingScroll.current = false; });
    };

    const handleTableScroll = () => syncScroll(tableScroll, horizontalScroll);
    const handleScrollbarScroll = () => syncScroll(horizontalScroll, tableScroll);
    const resizeObserver = new ResizeObserver(updateScrollbar);

    resizeObserver.observe(tableScroll);
    resizeObserver.observe(table);
    tableScroll.addEventListener('scroll', handleTableScroll, { passive: true });
    horizontalScroll.addEventListener('scroll', handleScrollbarScroll, { passive: true });
    updateScrollbar();

    return () => {
      resizeObserver.disconnect();
      tableScroll.removeEventListener('scroll', handleTableScroll);
      horizontalScroll.removeEventListener('scroll', handleScrollbarScroll);
    };
  }, []);

  const validHeaderGroups = headerGroups.filter((group) => {
    const indices = group.columnKeys.map((key) => columns.findIndex((column) => column.key === key));
    return indices.length > 1
      && indices.every((index) => index >= 0)
      && indices.every((index, position) => position === 0 || index === indices[position - 1] + 1);
  });
  const groupedColumnKeys = new Set(validHeaderGroups.flatMap((group) => group.columnKeys));
  const headerGroupStarts = new Map(validHeaderGroups.map((group) => [group.columnKeys[0], group]));
  const groupByColumnKey = new Map(validHeaderGroups.flatMap((group) => group.columnKeys.map((key) => [key, group] as const)));

  function getCellClass(column: DataTableColumn<T>, baseClass = '') {
    const isStickyEnd = column.stickyEnd ?? column.key === columns.at(-1)?.key;
    return [baseClass, column.className, isStickyEnd && 'data-table__sticky-end'].filter(Boolean).join(' ');
  }

  return (
    <div className="list-page-data">
    <div className="data-table-frame">
      <div className="data-table-scroll" id={tableId} ref={tableScrollRef}>
        <table className="data-table">
        <thead>
          {validHeaderGroups.length > 0 ? (
            <>
              <tr>
                {columns.map((column) => {
                  const group = headerGroupStarts.get(column.key);
                  if (group) {
                    return <th className="data-table__group-header text12_600" colSpan={group.columnKeys.length} key={group.key}>{group.header}</th>;
                  }
                  if (groupByColumnKey.has(column.key)) return null;
                  return <th className={`text12_600 ${getCellClass(column)}`} key={column.key} rowSpan={2}>{column.header}</th>;
                })}
              </tr>
              <tr>
                {columns.filter((column) => groupedColumnKeys.has(column.key)).map((column) => (
                  <th className={`text12_600 ${getCellClass(column)}`} key={column.key}>{column.header}</th>
                ))}
              </tr>
            </>
          ) : (
            <tr>{columns.map((column) => <th className={`text12_600 ${getCellClass(column)}`} key={column.key}>{column.header}</th>)}</tr>
          )}
        </thead>
        <tbody>
          {rows.length > 0 ? rows.map((row) => (
            <tr key={rowKey(row)}>
              {columns.map((column) => <td className={`text13_500 ${getCellClass(column)}`} key={column.key}>{column.render(row)}</td>)}
            </tr>
          )) : (
            <tr><td className="data-table__empty" colSpan={columns.length}>{emptyMessage}</td></tr>
          )}
        </tbody>
        </table>
      </div>
      <div
        aria-controls={tableId}
        aria-label="Thanh cuộn ngang của bảng"
        className="data-table-horizontal-scroll"
        ref={horizontalScrollRef}
        role="region"
        tabIndex={0}
      >
        <div className="data-table-horizontal-scroll__content" ref={horizontalContentRef} />
      </div>
    </div>
    </div>
  );
}
