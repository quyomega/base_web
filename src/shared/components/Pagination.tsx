import './DataList.css';
import angleLeft from '../../assets/icons/ic_pagination_angle_left.svg';
import angleRight from '../../assets/icons/ic_pagination_angle_right.svg';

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
        <label className="data-list-pagination__page-size text14_400">
          <select
            aria-label="Số dòng mỗi trang"
            onChange={(event) => onPageSizeChange(Number(event.target.value))}
            value={pageSize}
          >
            {[10, 20, 50].map((size) => <option key={size} value={size}>{size}</option>)}
          </select>
          <i className="fa-regular fa-chevron-down" aria-hidden="true" />
        </label>
        <span className="data-list-pagination__summary-text text14_400">
          <span>Hiển thị từ {firstItem} đến {lastItem} của</span>
          <strong className="text14_600">{totalItems} {itemLabel}</strong>
        </span>
      </div>
    </div>
  );
}
