import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Button, ColumnSettingsPopover, ConfirmDialog, DataTable, DownloadButton, DropdownField, FilterSelect, ListPageHeading, Modal, Pagination, SearchInput, StatusChip, TableFilterPopover, TableRowActions, useToast } from '../../../shared/components';
import type { TableColumnOption } from '../../../shared/components/TableControls';
import type { DataTableColumn } from '../../../shared/components/DataTable';
import { iconAssets } from '../../../shared/ui/icons';
import type { Employee, EmployeeDetail } from '../domain/employee';
import { portalEmployeeRepository } from '../infrastructure/portal-employee.repository';
import './employee-list.css';

const roleOptions = [
  { value: 'all', label: 'Tất cả' },
  { value: 'ADMIN', label: 'Quản trị viên' },
  { value: 'STAFF', label: 'Nhân viên' },
];

const statusOptions = [
  { value: 'all', label: 'Tất cả' },
  { value: 'active', label: 'Đang hoạt động' },
  { value: 'suspended', label: 'Ngừng hoạt động' },
];

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const phonePattern = /^(\+?84|0)(3|5|7|8|9)[0-9]{8}$/;
const passwordPattern = /^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).{8,128}$/;
const defaultEmployeeColumnKeys = ['avatar', 'code', 'name', 'email', 'phone', 'role', 'status', 'createdAt', 'actions'];

function TruncatedCell({ value }: { value: string }) {
  return <span className="employee-cell-truncate" title={value}>{value}</span>;
}
function createEmployeeColumns(
  onViewEmployee: (employee: Employee) => void,
  onToggleEmployeeStatus: (employee: Employee) => void,
  onEditEmployee: (employee: Employee) => void,
  onResetEmployeePassword: (employee: Employee) => void,
  onDeleteEmployee: (employee: Employee) => void,
  isStatusUpdating: (employee: Employee) => boolean,
): DataTableColumn<Employee>[] {
  return [
  {
    key: 'avatar',
    header: 'Ảnh',
    className: 'employee-col-avatar',
    render: (employee) => <img className="employee-avatar" src={employee.avatarUrl || iconAssets.adminAvatar} alt={`Ảnh ${employee.name}`} />,
  },
  { key: 'code', header: 'Mã nhân viên', className: 'employee-col-code', render: (employee) => <TruncatedCell value={employee.code} /> },
  { key: 'name', header: 'Tên nhân viên', className: 'employee-col-name', render: (employee) => <TruncatedCell value={employee.name} /> },
  { key: 'email', header: 'Email', className: 'employee-col-email', render: (employee) => <TruncatedCell value={employee.email} /> },
  { key: 'phone', header: 'Số điện thoại', className: 'employee-col-phone', render: (employee) => <TruncatedCell value={employee.phone} /> },
  { key: 'role', header: 'Vai trò / nhóm quyền', className: 'employee-col-role', render: (employee) => <TruncatedCell value={employee.groupName || (employee.role === 'ADMIN' ? 'Quản trị viên' : 'Nhân viên')} /> },
  {
    key: 'status',
    header: 'Trạng thái',
    className: 'employee-col-status',
    render: (employee) => (
      <StatusChip tone={employee.status === 'active' ? 'success' : 'neutral'} title={employee.status === 'active' ? 'Đang hoạt động' : 'Ngừng hoạt động'}>
        {employee.status === 'active' ? 'Đang hoạt động' : 'Ngừng hoạt động'}
      </StatusChip>
    ),
  },
  { key: 'createdAt', header: 'Ngày tạo', className: 'employee-col-date', render: (employee) => <TruncatedCell value={employee.createdAt} /> },
  {
    key: 'actions',
    header: 'Thao tác',
    className: 'employee-col-actions',
    render: (employee) => (
      <TableRowActions actions={[
        {
          key: 'view',
          label: 'Xem chi tiết',
          icon: <i className="fa-regular fa-eye" aria-hidden="true" />,
          onSelect: () => onViewEmployee(employee),
        },
        {
          key: 'status',
          label: employee.status === 'active' ? 'Ngừng hoạt động' : 'Khôi phục hoạt động',
          icon: <i className={`fa-regular ${employee.status === 'active' ? 'fa-square' : 'fa-play'}`} aria-hidden="true" />,
          onSelect: () => onToggleEmployeeStatus(employee),
          disabled: isStatusUpdating(employee),
        },
        {
          key: 'edit',
          label: 'Chỉnh sửa',
          icon: <i className="fa-regular fa-pen-to-square" aria-hidden="true" />,
          onSelect: () => onEditEmployee(employee),
        },
        {
          key: 'reset-password',
          label: 'Đặt lại mật khẩu',
          icon: <i className="fa-regular fa-key" aria-hidden="true" />,
          onSelect: () => onResetEmployeePassword(employee),
        },
        {
          key: 'delete',
          label: 'Xóa nhân viên',
          icon: <i className="fa-regular fa-trash-can" aria-hidden="true" />,
          onSelect: () => onDeleteEmployee(employee),
        },
      ]} />
    ),
  },
  ];
}

export function EmployeeListPage() {
  const { showSuccess, showError } = useToast();
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'suspended'>('all');
  const [employeeColumnOrder, setEmployeeColumnOrder] = useState(defaultEmployeeColumnKeys);
  const [visibleEmployeeColumnKeys, setVisibleEmployeeColumnKeys] = useState(defaultEmployeeColumnKeys);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [total, setTotal] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({ fullName: '', email: '', phone: '', groupId: '', password: '' });
  const [showCreateFieldErrors, setShowCreateFieldErrors] = useState(false);
  const [avatarPreviewUrl, setAvatarPreviewUrl] = useState('');
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const [groups, setGroups] = useState<{ id: string; name: string }[]>([]);
  const [groupsLoading, setGroupsLoading] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [createRequestId, setCreateRequestId] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState<EmployeeDetail | null>(null);
  const employeeDetailRequestId = useRef(0);
  const [editOpen, setEditOpen] = useState(false);
  const [editLoading, setEditLoading] = useState(false);
  const [editSaving, setEditSaving] = useState(false);
  const [editError, setEditError] = useState('');
  const [editingEmployee, setEditingEmployee] = useState<EmployeeDetail | null>(null);
  const [editForm, setEditForm] = useState({ fullName: '', phone: '', groupId: '' });
  const [showEditFieldErrors, setShowEditFieldErrors] = useState(false);
  const employeeEditRequestId = useRef(0);
  const [deleteTarget, setDeleteTarget] = useState<Employee | null>(null);
  const [deleteSaving, setDeleteSaving] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [statusUpdatingId, setStatusUpdatingId] = useState<string | null>(null);
  const [resetTarget, setResetTarget] = useState<Employee | null>(null);
  const [resetForm, setResetForm] = useState({ password: '', confirmPassword: '' });
  const [resetSaving, setResetSaving] = useState(false);
  const [resetError, setResetError] = useState('');
  const [showResetFieldErrors, setShowResetFieldErrors] = useState(false);

  useEffect(() => {
    let isCurrentRequest = true;
    setIsLoading(true);
    setError('');
    void portalEmployeeRepository.list({
      limit: pageSize,
      offset: (page - 1) * pageSize,
      q: query.trim() || undefined,
      role: roleFilter === 'all' ? undefined : roleFilter,
      status: statusFilter === 'all' ? undefined : statusFilter,
    }).then((result) => {
      if (!isCurrentRequest) return;
      setEmployees(result.items);
      setTotal(result.total);
    }).catch((reason: unknown) => {
      if (!isCurrentRequest) return;
      setEmployees([]);
      setTotal(0);
      setError(reason instanceof Error ? reason.message : 'Không thể tải danh sách nhân viên.');
    }).finally(() => {
      if (isCurrentRequest) setIsLoading(false);
    });

    return () => { isCurrentRequest = false; };
  }, [page, pageSize, query, roleFilter, statusFilter, refreshKey]);

  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visibleEmployees = employees;
  const allEmployeeColumns = createEmployeeColumns(
    (employee) => { void openEmployeeDetails(employee); },
    (employee) => { void toggleEmployeeStatus(employee); },
    (employee) => { void openEditEmployee(employee); },
    (employee) => { openResetPassword(employee); },
    (employee) => { setDeleteTarget(employee); setDeleteError(''); },
    (employee) => statusUpdatingId === employee.id,
  );
  const columnOptions: TableColumnOption[] = allEmployeeColumns.map(({ key, header }) => ({ key, label: header }));
  const visibleColumnSet = new Set(visibleEmployeeColumnKeys);
  const employeeColumns = employeeColumnOrder.flatMap((key) => {
    const column = allEmployeeColumns.find((item) => item.key === key);
    return column && visibleColumnSet.has(key) ? [column] : [];
  });

  async function openEmployeeDetails(employee: Employee) {
    const requestId = ++employeeDetailRequestId.current;
    setSelectedEmployee(null);
    setDetailError('');
    setDetailLoading(true);
    setDetailOpen(true);
    try {
      const assignableGroups = await portalEmployeeRepository.listAssignableGroups();
      const employeeDetails = await portalEmployeeRepository.getById(employee.id);
      const group = assignableGroups.find((item) => item.id === employeeDetails.groupId);
      const result = {
        ...employeeDetails,
        groupName: employeeDetails.groupName || group?.name || employee.groupName,
      };
      if (employeeDetailRequestId.current === requestId) setSelectedEmployee(result);
    } catch (reason) {
      if (employeeDetailRequestId.current !== requestId) return;
      setDetailError(reason instanceof Error ? reason.message : 'Không thể tải chi tiết nhân viên.');
    } finally {
      if (employeeDetailRequestId.current === requestId) setDetailLoading(false);
    }
  }

  function closeEmployeeDetails() {
    employeeDetailRequestId.current += 1;
    setDetailOpen(false);
  }

  async function openEditEmployee(employee: Employee) {
    const requestId = ++employeeEditRequestId.current;
    setEditingEmployee(null);
    setEditError('');
    setShowEditFieldErrors(false);
    setEditLoading(true);
    setGroupsLoading(true);
    setEditOpen(true);
    try {
      const assignableGroups = await portalEmployeeRepository.listAssignableGroups();
      const employeeDetails = await portalEmployeeRepository.getById(employee.id);
      if (employeeEditRequestId.current !== requestId) return;

      const matchedGroup = assignableGroups.find((group) => group.id === employeeDetails.groupId);
      const groupName = employeeDetails.groupName || matchedGroup?.name || employee.groupName;
      const groupsForEdit = employeeDetails.groupId && !matchedGroup
        ? [...assignableGroups, { id: employeeDetails.groupId, name: groupName || employeeDetails.groupId }]
        : assignableGroups;
      setGroups(groupsForEdit);
      const result = { ...employeeDetails, groupName };
      setEditingEmployee(result);
      setEditForm({ fullName: result.name, phone: result.phone, groupId: result.groupId });
    } catch (reason) {
      if (employeeEditRequestId.current !== requestId) return;
      setEditError(reason instanceof Error ? reason.message : 'Không thể tải thông tin nhân viên để chỉnh sửa.');
    } finally {
      if (employeeEditRequestId.current === requestId) {
        setEditLoading(false);
        setGroupsLoading(false);
      }
    }
  }

  function closeEditModal() {
    employeeEditRequestId.current += 1;
    setEditOpen(false);
    setEditLoading(false);
    setGroupsLoading(false);
  }

  async function submitEditEmployee(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingEmployee) return;
    if (!editForm.fullName.trim() || !phonePattern.test(editForm.phone.trim())) {
      setShowEditFieldErrors(true);
      showError('Vui lòng kiểm tra họ tên và số điện thoại.');
      return;
    }

    setEditSaving(true);
    try {
      const input = {
        fullName: editForm.fullName.trim(),
        phone: editForm.phone.trim(),
        ...(editForm.groupId && editForm.groupId !== editingEmployee.groupId ? { groupId: editForm.groupId } : {}),
      };
      await portalEmployeeRepository.update(editingEmployee.id, input);
      setEditOpen(false);
      setPage(1);
      setRefreshKey((current) => current + 1);
      showSuccess('Đã cập nhật nhân viên thành công.');
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : 'Không thể cập nhật nhân viên.';
      setEditError(message);
      showError(message);
    } finally {
      setEditSaving(false);
    }
  }

  async function confirmDeleteEmployee() {
    if (!deleteTarget) return;
    setDeleteSaving(true);
    setDeleteError('');
    try {
      await portalEmployeeRepository.delete(deleteTarget.id);
      setDeleteTarget(null);
      showSuccess('Đã xóa nhân viên thành công.');
      if (employees.length === 1 && page > 1) setPage((current) => Math.max(1, current - 1));
      else setRefreshKey((current) => current + 1);
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : 'Không thể xóa nhân viên.';
      setDeleteError(message);
      showError(message);
    } finally {
      setDeleteSaving(false);
    }
  }

  async function toggleEmployeeStatus(employee: Employee) {
    const nextStatus = employee.status === 'active' ? 'suspended' : 'active';
    setStatusUpdatingId(employee.id);
    try {
      await portalEmployeeRepository.updateStatus(employee.id, nextStatus);
      showSuccess(nextStatus === 'suspended' ? 'Đã ngừng hoạt động nhân viên.' : 'Đã khôi phục hoạt động nhân viên.');
      setRefreshKey((current) => current + 1);
    } catch (reason) {
      showError(reason instanceof Error ? reason.message : 'Không thể cập nhật trạng thái nhân viên.');
    } finally {
      setStatusUpdatingId(null);
    }
  }

  function openResetPassword(employee: Employee) {
    setResetTarget(employee);
    setResetForm({ password: '', confirmPassword: '' });
    setResetError('');
    setShowResetFieldErrors(false);
  }

  function closeResetPassword() {
    if (resetSaving) return;
    setResetTarget(null);
    setResetForm({ password: '', confirmPassword: '' });
    setResetError('');
  }

  async function submitResetPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!resetTarget) return;
    if (!passwordPattern.test(resetForm.password) || resetForm.password !== resetForm.confirmPassword) {
      setShowResetFieldErrors(true);
      setResetError(resetForm.password !== resetForm.confirmPassword
        ? 'Mật khẩu xác nhận không khớp.'
        : 'Mật khẩu cần có ít nhất 8 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt.');
      return;
    }

    setResetSaving(true);
    setResetError('');
    try {
      await portalEmployeeRepository.resetPassword(resetTarget.id, resetForm.password);
      setResetTarget(null);
      setResetForm({ password: '', confirmPassword: '' });
      showSuccess('Đã đặt lại mật khẩu nhân viên.');
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : 'Không thể đặt lại mật khẩu nhân viên.';
      setResetError(message);
      showError(message);
    } finally {
      setResetSaving(false);
    }
  }

  function downloadCsv() {
    const rows = [
      ['Mã nhân viên', 'Tên nhân viên', 'Email', 'Số điện thoại', 'Nhóm quyền', 'Trạng thái', 'Ngày tạo'],
      ...visibleEmployees.map((employee) => [
        employee.code,
        employee.name,
        employee.email,
        employee.phone,
        employee.groupName,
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
    showSuccess('Đã tải xuống danh sách nhân viên.');
  }

  function updatePageSize(nextPageSize: number) {
    setPageSize(nextPageSize);
    setPage(1);
  }

  async function openCreateModal() {
    setCreateForm({ fullName: '', email: '', phone: '', groupId: '', password: '' });
    setShowCreateFieldErrors(false);
    if (avatarPreviewUrl) URL.revokeObjectURL(avatarPreviewUrl);
    setAvatarPreviewUrl('');
    setCreateRequestId(null);
    setGroups([]);
    setCreateOpen(true);
    setGroupsLoading(true);
    try {
      const assignableGroups = await portalEmployeeRepository.listAssignableGroups();
      setGroups(assignableGroups);
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : 'Không thể tải danh sách nhóm quyền.';
      showError(message);
    } finally {
      setGroupsLoading(false);
    }
  }

  function updateCreateForm(field: keyof typeof createForm, value: string) {
    setCreateForm((current) => ({ ...current, [field]: value }));
    setCreateRequestId(null);
  }

  async function submitCreateEmployee(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!event.currentTarget.checkValidity() || !createForm.fullName.trim() || !createForm.groupId) {
      setShowCreateFieldErrors(true);
      showError('Vui lòng nhập đầy đủ thông tin');
      return;
    }
    setCreateLoading(true);
    const requestId = createRequestId ?? globalThis.crypto.randomUUID();
    setCreateRequestId(requestId);
    try {
      await portalEmployeeRepository.create({ ...createForm, requestId });
      setCreateOpen(false);
      setPage(1);
      setRefreshKey((current) => current + 1);
      showSuccess('Đã thêm nhân viên thành công.');
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : 'Không thể tạo nhân viên.';
      showError(message);
    } finally {
      setCreateLoading(false);
    }
  }

  return (
    <div className="employee-list-content">
      <ListPageHeading
        actions={(
          <>
            <DownloadButton onClick={downloadCsv} type="button" />
            <Button onClick={() => void openCreateModal()} size="medium" type="button" variant="success">
              <i className="fa-solid fa-user-plus" aria-hidden="true" />
              Thêm nhân viên
            </Button>
          </>
        )}
        itemLabel="nhân viên"
        title="Danh sách nhân viên"
        total={total}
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
          <FilterSelect className="employee-quick-filter" label="Vai trò" onChange={(value) => { setRoleFilter(value); setPage(1); }} options={roleOptions} value={roleFilter} />
          <FilterSelect className="employee-quick-filter" label="Trạng thái" onChange={(value) => { setStatusFilter(value as 'all' | 'active' | 'suspended'); setPage(1); }} options={statusOptions} value={statusFilter} />
          <div className="employee-list-filter-actions">
            <TableFilterPopover>
              <div className="employee-filter-popover-fields">
                <div className="employee-filter-popover-search">
                  <SearchInput
                    label="Tìm trong bộ lọc nhân viên"
                    onChange={(value) => { setQuery(value); setPage(1); }}
                    placeholder="Theo mã nhân viên, tên, email, số điện thoại..."
                    value={query}
                  />
                </div>
                <FilterSelect label="Vai trò" onChange={(value) => { setRoleFilter(value); setPage(1); }} options={roleOptions} value={roleFilter} />
                <FilterSelect label="Trạng thái" onChange={(value) => { setStatusFilter(value as 'all' | 'active' | 'suspended'); setPage(1); }} options={statusOptions} value={statusFilter} />
              </div>
            </TableFilterPopover>
            <ColumnSettingsPopover
              columns={columnOptions}
              onSave={({ order, visibleKeys }) => {
                setEmployeeColumnOrder(order);
                setVisibleEmployeeColumnKeys(visibleKeys);
              }}
              order={employeeColumnOrder}
              visibleKeys={visibleEmployeeColumnKeys}
            />
          </div>
        </div>

        <DataTable
          columns={employeeColumns}
          emptyMessage="Không tìm thấy nhân viên phù hợp."
          rowKey={(employee) => employee.id}
          rows={visibleEmployees}
        />

        {error && <div className="employee-list-error" role="alert">{error}</div>}
        {isLoading && <div className="employee-list-loading" role="status">Đang tải danh sách nhân viên...</div>}

        <Pagination
          itemLabel="nhân viên"
          onPageChange={setPage}
          onPageSizeChange={updatePageSize}
          page={currentPage}
          pageCount={pageCount}
          pageSize={pageSize}
          totalItems={total}
        />
      </section>

      <ConfirmDialog
        cancelLabel="Bỏ qua"
        confirmLabel="Xóa"
        confirmVariant="danger"
        loading={deleteSaving}
        open={Boolean(deleteTarget)}
        onClose={() => {
          setDeleteTarget(null);
          setDeleteError('');
        }}
        title="Xóa nhân viên"
        message={(
          <>
            <p>
              Bạn có chắc muốn xóa nhân viên <strong>{deleteTarget?.name}</strong> không?
            </p>
            {deleteError && <div className="employee-create-error" role="alert">{deleteError}</div>}
          </>
        )}
        onConfirm={confirmDeleteEmployee}
      />

      <Modal className="employee-create-modal" open={Boolean(resetTarget)} onClose={closeResetPassword} title="Đặt lại mật khẩu">
        <form className="content-form employee-create-form employee-reset-password-form" noValidate onSubmit={(event) => void submitResetPassword(event)}>
          <p className="employee-reset-password-note">
            Đặt mật khẩu mới cho <strong>{resetTarget?.name}</strong>. Thao tác này sẽ ảnh hưởng các phiên đăng nhập hiện tại.
          </p>
          <label>
            <span>Mật khẩu mới <i className="employee-required">*</i></span>
            <input
              aria-invalid={showResetFieldErrors && !passwordPattern.test(resetForm.password)}
              autoComplete="new-password"
              className={showResetFieldErrors && !passwordPattern.test(resetForm.password) ? 'employee-input-invalid' : ''}
              maxLength={128}
              onChange={(event) => { setResetForm((current) => ({ ...current, password: event.target.value })); setResetError(''); }}
              pattern="^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).{8,128}$"
              placeholder="Nhập mật khẩu mới"
              required
              type="password"
              value={resetForm.password}
            />
          </label>
          <label>
            <span>Xác nhận mật khẩu mới <i className="employee-required">*</i></span>
            <input
              aria-invalid={showResetFieldErrors && resetForm.password !== resetForm.confirmPassword}
              autoComplete="new-password"
              className={showResetFieldErrors && resetForm.password !== resetForm.confirmPassword ? 'employee-input-invalid' : ''}
              maxLength={128}
              onChange={(event) => { setResetForm((current) => ({ ...current, confirmPassword: event.target.value })); setResetError(''); }}
              placeholder="Nhập lại mật khẩu mới"
              required
              type="password"
              value={resetForm.confirmPassword}
            />
          </label>
          {resetError && <div className="employee-create-error" role="alert">{resetError}</div>}
          <footer className="form-actions">
            <Button disabled={resetSaving} onClick={closeResetPassword} size="small" type="button">Hủy bỏ</Button>
            <Button disabled={resetSaving} size="small" type="submit" variant="success">
              {resetSaving ? 'Đang đặt lại...' : 'Đặt lại mật khẩu'}
            </Button>
          </footer>
        </form>
      </Modal>

      <Modal className="employee-create-modal" open={createOpen} onClose={() => setCreateOpen(false)} title="Thêm mới nhân viên">
        <form className="content-form employee-create-form" noValidate onSubmit={(event) => void submitCreateEmployee(event)}>
          <div className="employee-create-avatar">
            <span className="employee-create-field-label">Ảnh đại diện</span>
            <button className="employee-create-avatar-preview" onClick={() => avatarInputRef.current?.click()} title="Chọn ảnh JPG hoặc PNG" type="button">
              <span className="employee-create-avatar-crop">
                <img src={avatarPreviewUrl || iconAssets.adminAvatar} alt="Ảnh đại diện nhân viên" />
              </span>
              <span className="employee-create-avatar-edit" aria-hidden="true">
                <i className="fa-solid fa-pen" aria-hidden="true" />
              </span>
            </button>
            <input
              ref={avatarInputRef}
              accept="image/jpeg,image/png"
              aria-label="Chọn ảnh đại diện JPG hoặc PNG"
              className="employee-create-avatar-file"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                if (avatarPreviewUrl) URL.revokeObjectURL(avatarPreviewUrl);
                setAvatarPreviewUrl(URL.createObjectURL(file));
              }}
              type="file"
            />
            <span className="employee-create-avatar-hint">Định dạng: JPG, PNG</span>
          </div>
          <label><span>Họ và tên <i className="employee-required">*</i></span><input aria-invalid={showCreateFieldErrors && !createForm.fullName.trim()} className={showCreateFieldErrors && !createForm.fullName.trim() ? 'employee-input-invalid' : ''} autoComplete="name" maxLength={120} onChange={(event) => updateCreateForm('fullName', event.target.value)} placeholder="Nhập họ và tên" required value={createForm.fullName} /></label>
          <label><span>Mã nhân viên</span><input disabled placeholder="Tự động tạo sau khi thêm" readOnly /></label>
          <label><span>Email <i className="employee-required">*</i></span><input aria-invalid={showCreateFieldErrors && !emailPattern.test(createForm.email.trim())} className={showCreateFieldErrors && !emailPattern.test(createForm.email.trim()) ? 'employee-input-invalid' : ''} autoComplete="email" onChange={(event) => updateCreateForm('email', event.target.value)} placeholder="Nhập email" required type="email" value={createForm.email} /></label>
          <label><span>Số điện thoại <i className="employee-required">*</i></span><input aria-invalid={showCreateFieldErrors && !phonePattern.test(createForm.phone.trim())} className={showCreateFieldErrors && !phonePattern.test(createForm.phone.trim()) ? 'employee-input-invalid' : ''} autoComplete="tel" inputMode="tel" onChange={(event) => updateCreateForm('phone', event.target.value)} pattern="^(\\+?84|0)(3|5|7|8|9)[0-9]{8}$" placeholder="Nhập số điện thoại" required value={createForm.phone} /></label>
          <DropdownField
            className="employee-create-group-dropdown"
            disabled={groupsLoading || groups.length === 0}
            invalid={showCreateFieldErrors && !createForm.groupId}
            label="Nhóm quyền"
            onChange={(value) => updateCreateForm('groupId', value)}
            options={groups.map((group) => ({ value: group.id, label: group.name }))}
            placeholder="Chọn nhóm quyền"
            value={createForm.groupId}
          />
          <label><span>Mật khẩu <i className="employee-required">*</i></span><input aria-invalid={showCreateFieldErrors && !passwordPattern.test(createForm.password)} className={showCreateFieldErrors && !passwordPattern.test(createForm.password) ? 'employee-input-invalid' : ''} autoComplete="new-password" maxLength={128} minLength={8} onChange={(event) => updateCreateForm('password', event.target.value)} pattern="^(?=.*[a-z])(?=.*[A-Z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).{8,128}$" placeholder="Nhập mật khẩu" required type="password" value={createForm.password} /></label>
          {groups.length === 0 && !groupsLoading && <div className="employee-create-error" role="alert">Chưa có nhóm quyền khả dụng để gán.</div>}
          <footer className="form-actions">
            <Button onClick={() => setCreateOpen(false)} size="small" type="button">Hủy</Button>
            <Button disabled={createLoading || groupsLoading || groups.length === 0} size="small" type="submit" variant="success">{createLoading ? 'Đang lưu...' : 'Thêm nhân viên'}</Button>
          </footer>
        </form>
      </Modal>

      <Modal className="employee-create-modal" open={editOpen} onClose={closeEditModal} title="Chỉnh sửa nhân viên">
        <div className="employee-detail-body">
          {editLoading && <p className="employee-detail-loading" role="status">Đang tải thông tin nhân viên...</p>}
          {editError && !editingEmployee && <p className="employee-detail-error" role="alert">{editError}</p>}
          {editingEmployee && (
            <form className="content-form employee-create-form employee-edit-form" noValidate onSubmit={(event) => void submitEditEmployee(event)}>
              <div className="employee-create-avatar">
                <span className="employee-create-field-label">Ảnh đại diện</span>
                <div className="employee-create-avatar-preview employee-detail-avatar-preview">
                  <span className="employee-create-avatar-crop">
                    <img src={editingEmployee.avatarUrl || iconAssets.adminAvatar} alt={`Ảnh ${editingEmployee.name}`} />
                  </span>
                </div>
                <span className="employee-create-avatar-hint">Định dạng: JPG, PNG</span>
              </div>
              <label><span>Họ và tên <i className="employee-required">*</i></span><input aria-invalid={showEditFieldErrors && !editForm.fullName.trim()} className={showEditFieldErrors && !editForm.fullName.trim() ? 'employee-input-invalid' : ''} autoComplete="name" maxLength={120} onChange={(event) => setEditForm((current) => ({ ...current, fullName: event.target.value }))} placeholder="Nhập họ và tên" required value={editForm.fullName} /></label>
              <label><span>Mã nhân viên</span><input disabled readOnly value={editingEmployee.code || '—'} /></label>
              <label><span>Email</span><input disabled readOnly value={editingEmployee.email || '—'} /></label>
              <label><span>Số điện thoại <i className="employee-required">*</i></span><input aria-invalid={showEditFieldErrors && !phonePattern.test(editForm.phone.trim())} className={showEditFieldErrors && !phonePattern.test(editForm.phone.trim()) ? 'employee-input-invalid' : ''} autoComplete="tel" inputMode="tel" onChange={(event) => setEditForm((current) => ({ ...current, phone: event.target.value }))} pattern="^(\\+?84|0)(3|5|7|8|9)[0-9]{8}$" placeholder="Nhập số điện thoại" required value={editForm.phone} /></label>
              <DropdownField
                className="employee-edit-group-dropdown"
                disabled={groupsLoading || groups.length === 0}
                label="Nhóm quyền"
                onChange={(value) => setEditForm((current) => ({ ...current, groupId: value }))}
                options={groups.map((group) => ({ value: group.id, label: group.name }))}
                placeholder="Chọn nhóm quyền"
                value={editForm.groupId}
              />
              <label><span>Chức vụ</span><input disabled readOnly value={editingEmployee.role === 'ADMIN' ? 'Quản trị viên' : editingEmployee.role === 'STAFF' ? 'Nhân viên' : editingEmployee.role || '—'} /></label>
              <label><span>Trạng thái</span><input disabled readOnly value={editingEmployee.status === 'active' ? 'Đang hoạt động' : 'Ngừng hoạt động'} /></label>
              {editError && <div className="employee-create-error" role="alert">{editError}</div>}
              <footer className="form-actions">
                <Button disabled={editSaving} onClick={closeEditModal} size="small" type="button">Hủy bỏ</Button>
                <Button disabled={editSaving || editLoading} size="small" type="submit" variant="success">{editSaving ? 'Đang lưu...' : 'Lưu thay đổi'}</Button>
              </footer>
            </form>
          )}
        </div>
      </Modal>

      <Modal className="employee-detail-modal" open={detailOpen} onClose={closeEmployeeDetails} title="Chi tiết nhân viên">
        <div className="employee-detail-body">
          {detailLoading && <p className="employee-detail-loading" role="status">Đang tải thông tin nhân viên...</p>}
          {detailError && <p className="employee-detail-error" role="alert">{detailError}</p>}
          {selectedEmployee && (
            <div className="content-form employee-create-form employee-detail-form">
              <div className="employee-create-avatar">
                <span className="employee-create-field-label">Ảnh đại diện</span>
                <div className="employee-create-avatar-preview employee-detail-avatar-preview">
                  <span className="employee-create-avatar-crop">
                    <img src={selectedEmployee.avatarUrl || iconAssets.adminAvatar} alt={`Ảnh ${selectedEmployee.name}`} />
                  </span>
                </div>
                <span className="employee-create-avatar-hint">Định dạng: JPG, PNG</span>
              </div>
              <label><span>Họ và tên</span><input disabled readOnly value={selectedEmployee.name || '—'} /></label>
              <label><span>Mã nhân viên</span><input disabled readOnly value={selectedEmployee.code || '—'} /></label>
              <label><span>Email</span><input disabled readOnly value={selectedEmployee.email || '—'} /></label>
              <label><span>Số điện thoại</span><input disabled readOnly value={selectedEmployee.phone || '—'} /></label>
              <label><span>Nhóm quyền</span><input disabled readOnly value={selectedEmployee.groupName || (selectedEmployee.groupId ? 'Không tìm thấy tên nhóm quyền' : 'Chưa được gán nhóm quyền')} /></label>
              <label><span>Trạng thái</span><input disabled readOnly value={selectedEmployee.status === 'active' ? 'Đang hoạt động' : 'Ngừng hoạt động'} /></label>
              <label><span>Chức vụ</span><input disabled readOnly value={selectedEmployee.role === 'ADMIN' ? 'Quản trị viên' : selectedEmployee.role === 'STAFF' ? 'Nhân viên' : selectedEmployee.role || '—'} /></label>
              <label><span>Ngày tạo</span><input disabled readOnly value={selectedEmployee.createdAt || '—'} /></label>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
