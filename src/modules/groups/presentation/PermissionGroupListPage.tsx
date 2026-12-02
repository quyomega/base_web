import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { Button, ConfirmDialog, DataTable, ListPageHeading, Modal, Pagination, SearchInput, TableRowActions, useToast } from '../../../shared/components';
import type { DataTableColumn } from '../../../shared/components/DataTable';
import type { Permission, PermissionGroup, PermissionGroupDetail } from '../domain/group';
import { portalGroupRepository } from '../infrastructure/portal-group.repository';
import './permission-group-list.css';

const emptyForm = { name: '', description: '', permissionCodes: [] as string[] };

function PermissionGroupCodeCell({ value }: { value: string }) {
  const [position, setPosition] = useState<{ left: number; top: number } | null>(null);
  function showTooltip(target: HTMLElement) {
    const bounds = target.getBoundingClientRect();
    const estimatedWidth = Math.min(value.length * 7.5 + 28, window.innerWidth - 16);
    const left = Math.min(Math.max(bounds.left + bounds.width / 2, estimatedWidth / 2 + 8), window.innerWidth - estimatedWidth / 2 - 8);
    setPosition({ left, top: bounds.top - 8 });
  }
  return <>
    <span
      aria-label={`Mã nhóm quyền: ${value}`}
      className="permission-group-truncate permission-group-code-cell"
      onBlur={() => setPosition(null)}
      onFocus={(event) => showTooltip(event.currentTarget)}
      onMouseEnter={(event) => showTooltip(event.currentTarget)}
      onMouseLeave={() => setPosition(null)}
      tabIndex={0}
    >{value}</span>
    {position && createPortal(<span className="table-row-actions__tooltip permission-group-code-tooltip" role="tooltip" style={{ left: position.left, top: position.top }}>{value}</span>, document.body)}
  </>;
}

export function PermissionGroupListPage() {
  const { showSuccess, showError } = useToast();
  const [groups, setGroups] = useState<PermissionGroup[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);
  const [permissionsLoaded, setPermissionsLoaded] = useState(false);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editingGroup, setEditingGroup] = useState<PermissionGroupDetail | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState('');
  const [formLoading, setFormLoading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<PermissionGroup | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [viewOpen, setViewOpen] = useState(false);
  const [viewLoading, setViewLoading] = useState(false);
  const [viewError, setViewError] = useState('');
  const [viewGroup, setViewGroup] = useState<PermissionGroupDetail | null>(null);
  const [viewPermissions, setViewPermissions] = useState<Permission[]>([]);
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const currentPage = Math.min(page, pageCount);

  useEffect(() => {
    let current = true;
    setLoading(true);
    setError('');
    void portalGroupRepository.list({ limit: pageSize, offset: (page - 1) * pageSize, q: query.trim() || undefined })
      .then((result) => {
        if (!current) return;
        setGroups(result.items);
        setTotal(result.total);
      })
      .catch((reason: unknown) => {
        if (!current) return;
        setGroups([]);
        setTotal(0);
        setError(reason instanceof Error ? reason.message : 'Không thể tải danh sách nhóm quyền.');
      })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [page, pageSize, query, refreshKey]);

  async function openForm(group?: PermissionGroup) {
    setFormOpen(true);
    setFormError('');
    setFormLoading(true);
    setPermissionsLoaded(false);
    setEditingGroup(null);
    setForm(emptyForm);
    try {
      const [availablePermissions, detail] = await Promise.all([
        portalGroupRepository.listPermissions(),
        group ? portalGroupRepository.getById(group.id) : Promise.resolve(null),
      ]);
      setPermissions(availablePermissions);
      setPermissionsLoaded(true);
      setEditingGroup(detail);
      setForm(detail
        ? { name: detail.name, description: detail.description ?? '', permissionCodes: detail.permissionCodes }
        : emptyForm);
    } catch (reason) {
      setFormError(reason instanceof Error ? reason.message : 'Không thể tải dữ liệu nhóm quyền.');
    } finally {
      setFormLoading(false);
    }
  }

  async function openView(group: PermissionGroup) {
    setViewOpen(true);
    setViewLoading(true);
    setViewError('');
    setViewGroup(null);
    try {
      const [detail, availablePermissions] = await Promise.all([
        portalGroupRepository.getById(group.id),
        portalGroupRepository.listPermissions(),
      ]);
      setViewGroup(detail);
      setViewPermissions(availablePermissions);
    } catch (reason) {
      setViewError(reason instanceof Error ? reason.message : 'Không thể tải thông tin nhóm quyền.');
    } finally {
      setViewLoading(false);
    }
  }

  function closeForm() {
    if (formLoading) return;
    setFormOpen(false);
    setEditingGroup(null);
    setFormError('');
  }

  async function saveGroup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = form.name.trim();
    if (!name) {
      setFormError('Vui lòng nhập tên nhóm quyền.');
      return;
    }
    setFormLoading(true);
    setFormError('');
    try {
      const input = { name, description: form.description.trim(), permissionCodes: form.permissionCodes };
      if (editingGroup) await portalGroupRepository.update(editingGroup.id, input);
      else await portalGroupRepository.create(input);
      setFormOpen(false);
      setRefreshKey((value) => value + 1);
      showSuccess(editingGroup ? 'Đã cập nhật nhóm quyền.' : 'Đã tạo nhóm quyền.');
    } catch (reason) {
      setFormError(reason instanceof Error ? reason.message : 'Không thể lưu nhóm quyền.');
    } finally {
      setFormLoading(false);
    }
  }

  async function deleteGroup() {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    try {
      await portalGroupRepository.delete(deleteTarget.id);
      setDeleteTarget(null);
      setRefreshKey((value) => value + 1);
      showSuccess('Đã xóa nhóm quyền.');
    } catch (reason) {
      const message = reason instanceof Error ? reason.message : 'Không thể xóa nhóm quyền.';
      showError(message);
    } finally {
      setDeleteLoading(false);
    }
  }

  function togglePermission(code: string) {
    setForm((current) => ({
      ...current,
      permissionCodes: current.permissionCodes.includes(code)
        ? current.permissionCodes.filter((item) => item !== code)
        : [...current.permissionCodes, code],
    }));
  }

  const columns = useMemo<DataTableColumn<PermissionGroup>[]>(() => [
    { key: 'id', header: 'Mã nhóm quyền', className: 'permission-group-col-id', render: (group) => <PermissionGroupCodeCell value={group.id} /> },
    { key: 'name', header: 'Tên nhóm quyền', className: 'permission-group-col-name', render: (group) => <span className="permission-group-truncate" title={group.name}>{group.name}</span> },
    { key: 'description', header: 'Mô tả', className: 'permission-group-col-description', render: (group) => <span className="permission-group-truncate" title={group.description ?? ''}>{group.description || '—'}</span> },
    {
      key: 'actions',
      header: 'Thao tác',
      className: 'permission-group-col-actions',
      render: (group) => <TableRowActions actions={[
        { key: 'view', label: 'Xem nhóm quyền', icon: <i className="fa-regular fa-eye" aria-hidden="true" />, onSelect: () => { void openView(group); } },
        { key: 'edit', label: 'Chỉnh sửa', icon: <i className="fa-regular fa-pen-to-square" aria-hidden="true" />, onSelect: () => { void openForm(group); } },
        { key: 'delete', label: 'Xóa nhóm quyền', icon: <i className="fa-regular fa-trash-can" aria-hidden="true" />, onSelect: () => setDeleteTarget(group) },
      ]} />,
    },
  ], [openForm]);

  return (
    <div className="permission-group-page">
      <ListPageHeading
        title="Quản lý nhóm quyền"
        total={total}
        itemLabel="nhóm quyền"
        actions={<Button onClick={() => { void openForm(); }} variant="success"><i className="fa-regular fa-plus" aria-hidden="true" /><span className="text14_600">Thêm nhóm quyền</span></Button>}
      />
      <section className="permission-group-card">
        <div className="permission-group-toolbar">
          <SearchInput label="Tìm nhóm quyền" onChange={(value) => { setQuery(value); setPage(1); }} placeholder="Tìm theo tên nhóm quyền" value={query} />
        </div>
        {error && <div className="permission-group-message permission-group-message--error" role="alert">{error} <button onClick={() => setRefreshKey((value) => value + 1)} type="button">Thử lại</button></div>}
        {loading && <div className="permission-group-message" role="status">Đang tải danh sách nhóm quyền...</div>}
        <DataTable columns={columns} emptyMessage={loading ? ' ' : 'Không tìm thấy nhóm quyền.'} rowKey={(group) => group.id} rows={groups} />
        <Pagination
          itemLabel="nhóm quyền"
          onPageChange={setPage}
          onPageSizeChange={(size) => { setPageSize(size); setPage(1); }}
          page={currentPage}
          pageCount={pageCount}
          pageSize={pageSize}
          totalItems={total}
        />
      </section>

      <Modal className="permission-group-modal" onClose={closeForm} open={formOpen} title={editingGroup ? 'Chỉnh sửa nhóm quyền' : 'Thêm nhóm quyền'}>
        <form className="permission-group-form" onSubmit={(event) => void saveGroup(event)}>
          {formLoading && !permissions.length ? <div className="permission-group-message" role="status">Đang tải thông tin...</div> : <>
            <label>
              <span>Tên nhóm quyền <b>*</b></span>
              <input autoFocus maxLength={120} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} placeholder="Nhập tên nhóm quyền" required value={form.name} />
            </label>
            <label>
              <span>Mô tả</span>
              <textarea maxLength={500} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} placeholder="Nhập mô tả nhóm quyền" rows={3} value={form.description} />
            </label>
            <fieldset className="permission-group-permissions">
              <legend>Danh sách quyền</legend>
              {permissions.length ? permissions.map((permission) => {
                const checked = form.permissionCodes.includes(permission.code);
                if (!permission.assignable && !checked) return null;
                return <label className="permission-group-permission" key={permission.code}>
                  <input checked={checked} disabled={!permission.assignable} onChange={() => togglePermission(permission.code)} type="checkbox" />
                  <span>{permission.name}</span>
                </label>;
              }) : <p className="permission-group-message">Không có quyền nào khả dụng để gán.</p>}
            </fieldset>
          </>}
          {formError && <p className="permission-group-message permission-group-message--error" role="alert">{formError}</p>}
          <footer className="permission-group-form-actions">
            <Button disabled={formLoading} onClick={closeForm} type="button">Hủy</Button>
            <Button disabled={formLoading || !permissionsLoaded} type="submit" variant="primary">{formLoading ? 'Đang lưu...' : 'Lưu'}</Button>
          </footer>
        </form>
      </Modal>

      <Modal className="permission-group-modal permission-group-view-modal" onClose={() => setViewOpen(false)} open={viewOpen} title="Xem nhóm quyền">
        <div className="permission-group-form permission-group-view">
          {viewLoading && <p className="permission-group-message" role="status">Đang tải thông tin nhóm quyền...</p>}
          {viewError && <p className="permission-group-message permission-group-message--error" role="alert">{viewError}</p>}
          {viewGroup && <>
            <label>
              <span>Tên nhóm quyền</span>
              <input readOnly value={viewGroup.name} />
            </label>
            <label>
              <span>Mô tả</span>
              <textarea readOnly rows={3} value={viewGroup.description ?? ''} />
            </label>
            <fieldset className="permission-group-permissions">
              <legend>Danh sách quyền</legend>
              {viewGroup.permissionCodes.length > 0 ? viewGroup.permissionCodes.map((code) => (
                <label className="permission-group-permission" key={code}>
                  <input checked disabled type="checkbox" />
                  <span>{viewPermissions.find((permission) => permission.code === code)?.name ?? 'Không xác định'}</span>
                </label>
              )) : <p className="permission-group-message">Nhóm này chưa được gán quyền.</p>}
            </fieldset>
          </>}
        </div>
      </Modal>

      <ConfirmDialog
        confirmLabel="Xóa nhóm quyền"
        confirmVariant="danger"
        loading={deleteLoading}
        message={<>Bạn có chắc muốn xóa nhóm quyền <strong>{deleteTarget?.name}</strong>? Thao tác này không thể hoàn tác.</>}
        onClose={() => { if (!deleteLoading) setDeleteTarget(null); }}
        onConfirm={() => void deleteGroup()}
        open={Boolean(deleteTarget)}
        title="Xác nhận xóa nhóm quyền"
      />
    </div>
  );
}
