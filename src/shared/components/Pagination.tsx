import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import './DataList.css';
import angleLeft from '../../assets/icons/ic_pagination_angle_left.svg';
import angleRight from '../../assets/icons/ic_pagination_angle_right.svg';

const pageSizeOptions = [5, 10, 20, 30, 50, 100];

export function Pagination({
  page,
  pageCount,
  pageSize,
  totalItems,
  onPageChange,
  onPageSizeChange,
  itemLabel,
}: {
  page: number;
  pageCount: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  itemLabel: string;
}) {
  const firstItem = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
  const lastItem = Math.min(page * pageSize, totalItems);
  const pageSizeTriggerRef = useRef<HTMLButtonElement>(null);
  const pageSizeMenuRef = useRef<HTMLDivElement>(null);
  const [pageSizeMenuOpen, setPageSizeMenuOpen] = useState(false);
  const [pageSizeMenuPosition, setPageSizeMenuPosition] = useState<{ left: number; top: number } | null>(null);

  useEffect(() => {
    if (!pageSizeMenuOpen) return undefined;
    const closeOutside = (event: PointerEvent) => {
      const target = event.target as Node;
      if (pageSizeTriggerRef.current?.contains(target) || pageSizeMenuRef.current?.contains(target)) return;
      setPageSizeMenuOpen(false);
      setPageSizeMenuPosition(null);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setPageSizeMenuOpen(false);
      setPageSizeMenuPosition(null);
      pageSizeTriggerRef.current?.focus();
    };
    const closeOnViewportChange = () => {
      setPageSizeMenuOpen(false);
      setPageSizeMenuPosition(null);
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('keydown', closeOnEscape);
    window.addEventListener('resize', closeOnViewportChange);
    window.addEventListener('scroll', closeOnViewportChange, true);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('keydown', closeOnEscape);
      window.removeEventListener('resize', closeOnViewportChange);
      window.removeEventListener('scroll', closeOnViewportChange, true);
    };
  }, [pageSizeMenuOpen]);

  function togglePageSizeMenu() {
    if (pageSizeMenuOpen) {
      setPageSizeMenuOpen(false);
      setPageSizeMenuPosition(null);
      return;
    }
    const trigger = pageSizeTriggerRef.current;
    if (!trigger) return;
    const bounds = trigger.getBoundingClientRect();
    const menuHeight = pageSizeOptions.length * 34 + 10;
    const top = bounds.top - menuHeight - 6 >= 8 ? bounds.top - menuHeight - 6 : Math.min(bounds.bottom + 6, window.innerHeight - menuHeight - 8);
    const left = Math.max(8, Math.min(bounds.left, window.innerWidth - 138));
    setPageSizeMenuPosition({ left, top });
    setPageSizeMenuOpen(true);
  }

  return (
    <div className="data-list-pagination">
      <div className="data-list-pagination__pages" aria-label="Phân trang">
        <button className="data-list-pagination__nav" aria-label="Trang trước" disabled={page <= 1} onClick={() => onPageChange(page - 1)} type="button">
          <img alt="" height="16" src={angleLeft} width="16" />
        </button>
        {Array.from({ length: pageCount }, (_, index) => index + 1).map((pageNumber) => (
          <button
            aria-current={page === pageNumber ? 'page' : undefined}
            className={`data-list-pagination__page text14_500${page === pageNumber ? ' is-active' : ''}`}
            key={pageNumber}
            onClick={() => onPageChange(pageNumber)}
            type="button"
          >{pageNumber}</button>
        ))}
        <button className="data-list-pagination__nav" aria-label="Trang sau" disabled={page >= pageCount} onClick={() => onPageChange(page + 1)} type="button">
          <img alt="" height="16" src={angleRight} width="16" />
        </button>
      </div>
      <div className="data-list-pagination__summary">
        <div className="data-list-pagination__page-size">
          <button
            aria-label="Số dòng mỗi trang"
            aria-expanded={pageSizeMenuOpen}
            aria-haspopup="listbox"
            className="data-list-pagination__page-size-trigger text14_400"
            onClick={togglePageSizeMenu}
            ref={pageSizeTriggerRef}
            type="button"
          >
            <span>{pageSize}</span>
            <i className="fa-regular fa-chevron-down" aria-hidden="true" />
          </button>
          {pageSizeMenuOpen && pageSizeMenuPosition && createPortal(
            <div className="data-list-pagination__page-size-menu" ref={pageSizeMenuRef} role="listbox" aria-label="Số dòng mỗi trang" style={{ left: pageSizeMenuPosition.left, top: pageSizeMenuPosition.top }}>
              {pageSizeOptions.map((size) => (
                <button
                  aria-selected={pageSize === size}
                  className={`data-list-pagination__page-size-option${pageSize === size ? ' is-selected' : ''}`}
                  key={size}
                  onClick={() => {
                    onPageSizeChange(size);
                    setPageSizeMenuOpen(false);
                    setPageSizeMenuPosition(null);
                  }}
                  role="option"
                  type="button"
                >
                  <span>{size}</span>
                  {pageSize === size && <i className="fa-solid fa-check" aria-hidden="true" />}
                </button>
              ))}
            </div>,
            document.body,
          )}
        </div>
        <span className="data-list-pagination__summary-text text14_400">
          <span>Hiển thị từ {firstItem} đến {lastItem} của</span>
          <strong className="text14_600">{totalItems} {itemLabel}</strong>
        </span>
      </div>
    </div>
  );
}
