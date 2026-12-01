import { useMemo, useState } from 'react';
import { DataTable, DownloadButton, FilterSelect, ListPageHeading, Pagination, SearchInput } from '../../../shared/components';
import type { DataTableColumn } from '../../../shared/components/DataTable';
import { iconAssets } from '../../../shared/ui/icons';
import { mockEmployees, type Employee } from '../data/mockEmployees';
import './employee-list.css';

const roleOptions = [
  { value: 'all', label: 'Tất cả' },
  { value: 'Quản trị hệ thống', label: 'Quản trị hệ thống' },
  { value: 'Vận hành', label: 'Vận hành' },
  { value: 'Kế toán', label: 'Kế toán' },
  { value: 'Chăm sóc khách hàng', label: 'Chăm sóc khách hàng' },
];

const statusOptions = [
  { value: 'all', label: 'Tất cả' },
  { value: 'active', label: 'Đang hoạt động' },
  { value: 'inactive', label: 'Ngừng hoạt động' },
  { value: 'deleted', label: 'Đã xóa' },
];

const employeeColumns: DataTableColumn<Employee>[] = [
  {
    key: 'avatar',
    header: 'Ảnh',
    className: 'employee-col-avatar',
    render: (employee) => <img className="employee-avatar" src={iconAssets.adminAvatar} alt={`Ảnh ${employee.name}`} />,
  },
  { key: 'code', header: 'Mã nhân viên', className: 'employee-col-code', render: (employee) => employee.code },
  { key: 'name', header: 'Tên nhân viên', className: 'employee-col-name', render: (employee) => employee.name },
  { key: 'email', header: 'Email', className: 'employee-col-email', render: (employee) => employee.email },
  { key: 'phone', header: 'Số điện thoại', className: 'employee-col-phone', render: (employee) => employee.phone },
  { key: 'roleGroup', header: 'Nhóm quyền', className: 'employee-col-role', render: (employee) => employee.roleGroup },
  {
    key: 'status',
    header: 'Trạng thái',
    className: 'employee-col-status',
    render: (employee) => (
      <span className={`employee-status employee-status--${employee.status}`}>
        {employee.status === 'active' ? 'Đang hoạt động' : 'Ngừng hoạt động'}
      </span>
    ),
  },
  { key: 'createdAt', header: 'Ngày tạo', className: 'employee-col-date', render: (employee) => employee.createdAt },
  {
    key: 'actions',
    header: 'Thao tác',
    className: 'employee-col-actions',
    render: () => (
      <span className="employee-row-actions" aria-hidden="true">
        <i className="fa-regular fa-eye" />
        <i className="fa-regular fa-pen-to-square" />
        <i className="fa-regular fa-ellipsis" />
      </span>
    ),
  },
];

export function EmployeeListPage() {
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const filteredEmployees = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase('vi');
    return mockEmployees.filter((employee) => {
      const matchesQuery = !normalizedQuery || [employee.code, employee.name, employee.email, employee.phone]
        .some((value) => value.toLocaleLowerCase('vi').includes(normalizedQuery));
      const matchesRole = roleFilter === 'all' || employee.roleGroup === roleFilter;
      const matchesStatus = statusFilter === 'all' || employee.status === statusFilter;
      return matchesQuery && matchesRole && matchesStatus;
    });
  }, [query, roleFilter, statusFilter]);

  const pageCount = Math.max(1, Math.ceil(filteredEmployees.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visibleEmployees = filteredEmployees.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  function downloadCsv() {
    const rows = [
      ['Mã nhân viên', 'Tên nhân viên', 'Email', 'Số điện thoại', 'Nhóm quyền', 'Trạng thái', 'Ngày tạo'],
      ...filteredEmployees.map((employee) => [
        employee.code,
        employee.name,
        employee.email,
        employee.phone,
        employee.roleGroup,
        employee.status === 'active' ? 'Đang hoạt động' : 'Ngừng hoạt động',
        employee.createdAt,
      ]),
    ];
    const csv = `\uFEFF${rows.map((row) => row.map((cell) => `"${cell.replaceAll('"', '""')}"`).join(',')).join('\n')}`;
    const fileUrl = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const downloadLink = document.createElement('a');
    downloadLink.href = fileUrl;
    downloadLink.download = 'danh-sach-nhan-vien.csv';
    downloadLink.click();
    URL.revokeObjectURL(fileUrl);
  }

  function updatePageSize(nextPageSize: number) {
    setPageSize(nextPageSize);
    setPage(1);
  }

  return (
    <div className="employee-list-content">
      <ListPageHeading
        actions={<DownloadButton onClick={downloadCsv} type="button" />}
        itemLabel="nhân viên"
        title="Danh sách nhân viên"
        total={mockEmployees.length}
      />

      <section className="employee-list-card" aria-label="Danh sách nhân viên">
        <div className="employee-list-filters">
          <div className="employee-search-filter">
            <span>Tìm kiếm</span>
            <SearchInput
              label="Tìm nhân viên"
              onChange={(value) => { setQuery(value); setPage(1); }}
              placeholder="Theo mã nhân viên, tên, email, số điện thoại..."
              value={query}
            />
          </div>
          <FilterSelect label="Nhóm quyền" onChange={(value) => { setRoleFilter(value); setPage(1); }} options={roleOptions} value={roleFilter} />
          <FilterSelect label="Trạng thái" onChange={(value) => { setStatusFilter(value); setPage(1); }} options={statusOptions} value={statusFilter} />
        </div>

        <DataTable
          columns={employeeColumns}
          emptyMessage="Không tìm thấy nhân viên phù hợp."
          rowKey={(employee) => employee.id}
          rows={visibleEmployees}
        />

        <Pagination
          itemLabel="nhân viên"
          onPageChange={setPage}
          onPageSizeChange={updatePageSize}
          page={currentPage}
          pageCount={pageCount}
          pageSize={pageSize}
          totalItems={filteredEmployees.length}
        />
      </section>
    </div>
  );
}
