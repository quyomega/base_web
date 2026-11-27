import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { contentStatusLabel, type Content, type ContentInput, type ContentStatus } from '../domain/content';
import type { ContentUseCases } from '../application/content-use-cases';
import { Button } from '../../../shared/ui';

const emptyForm: ContentInput = {
  title: '',
  summary: '',
  category: 'Tin tức',
  author: 'Admin',
  status: 'draft',
};

export function ContentPage({ useCases }: { useCases: ContentUseCases }) {
  const [items, setItems] = useState<Content[]>([]);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [editing, setEditing] = useState<Content | null>(null);
  const [form, setForm] = useState<ContentInput>(emptyForm);
  const [modalOpen, setModalOpen] = useState(false);

  async function refresh() {
    setItems(await useCases.listContent());
  }

  useEffect(() => { void refresh(); }, []);

  const filteredItems = useMemo(() => items.filter((item) => {
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter;
    const text = `${item.title} ${item.summary} ${item.category} ${item.author}`.toLocaleLowerCase('vi');
    return matchesStatus && text.includes(query.trim().toLocaleLowerCase('vi'));
  }), [items, query, statusFilter]);

  const publishedCount = items.filter((item) => item.status === 'published').length;
  const draftCount = items.filter((item) => item.status === 'draft').length;

  function openCreate() {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  }

  function openEdit(item: Content) {
    setEditing(item);
    setForm({ title: item.title, summary: item.summary, category: item.category, author: item.author, status: item.status });
    setModalOpen(true);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await useCases.saveContent(form, editing?.id);
    setModalOpen(false);
    await refresh();
  }

  async function handleDelete(item: Content) {
    if (!window.confirm(`Xóa bài viết “${item.title}”?`)) return;
    await useCases.deleteContent(item.id);
    await refresh();
  }

  return (
    <section className="content-page">
      <div className="page-heading">
        <div><span className="eyebrow">QUẢN LÝ WEBSITE</span><h1>Nội dung</h1><p>Quản lý bài viết và nội dung website.</p></div>
        <Button className="create-button" onClick={openCreate} type="button" variant="primary"><i className="fa-solid fa-plus" aria-hidden="true" /> Tạo bài viết</Button>
      </div>

      <div className="stats-grid">
        <StatCard label="Tổng bài viết" value={items.length} icon="fa-file-lines" />
        <StatCard label="Đã xuất bản" value={publishedCount} icon="fa-circle-check" />
        <StatCard label="Bản nháp" value={draftCount} icon="fa-file-pen" />
        <StatCard label="Module" value="01" icon="fa-layer-group" />
      </div>

      <section className="panel">
        <div className="panel-heading">
          <div><h2>Danh sách bài viết</h2><p>Quản lý các nội dung trong module CMS</p></div>
          <div className="table-controls">
            <label className="search-field"><i className="fa-solid fa-magnifying-glass" aria-hidden="true" /><input aria-label="Tìm nội dung" onChange={(event) => setQuery(event.target.value)} placeholder="Tìm bài viết..." value={query} /></label>
            <select aria-label="Lọc theo trạng thái" className="select-field" onChange={(event) => setStatusFilter(event.target.value)} value={statusFilter}>
              <option value="all">Tất cả trạng thái</option>
              <option value="published">Đã xuất bản</option>
              <option value="draft">Bản nháp</option>
              <option value="archived">Đã lưu trữ</option>
            </select>
          </div>
        </div>
        <div className="table-scroll"><table><thead><tr><th>TIÊU ĐỀ</th><th>DANH MỤC</th><th>TÁC GIẢ</th><th>CẬP NHẬT</th><th>TRẠNG THÁI</th><th /></tr></thead>
          <tbody>{filteredItems.map((item) => <tr key={item.id}>
            <td><div className="content-title"><span className="document-icon"><i className="fa-solid fa-file-lines" aria-hidden="true" /></span><div><strong>{item.title}</strong><small>{item.summary || 'Chưa có mô tả'}</small></div></div></td>
            <td>{item.category}</td><td>{item.author}</td><td>{item.updatedAt}</td>
            <td><span className={`status status-${item.status}`}>{contentStatusLabel[item.status]}</span></td>
            <td><div className="row-actions"><button aria-label={`Sửa ${item.title}`} onClick={() => openEdit(item)} type="button"><i className="fa-solid fa-pen-to-square" aria-hidden="true" /></button><button aria-label={`Xóa ${item.title}`} onClick={() => void handleDelete(item)} type="button"><i className="fa-solid fa-trash-can" aria-hidden="true" /></button></div></td>
          </tr>)}</tbody>
        </table>{filteredItems.length === 0 && <div className="empty-state">Không tìm thấy nội dung phù hợp.</div>}</div>
        <div className="panel-footer">Hiển thị {filteredItems.length} / {items.length} bài viết <span>Lưu trên thiết bị này</span></div>
      </section>

      {modalOpen && <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setModalOpen(false); }}>
        <section aria-labelledby="content-modal-title" aria-modal="true" className="modal" role="dialog">
          <header className="modal-heading"><h2 id="content-modal-title">{editing ? 'Chỉnh sửa bài viết' : 'Tạo bài viết'}</h2><button aria-label="Đóng" className="modal-close" onClick={() => setModalOpen(false)} type="button"><i className="fa-solid fa-xmark" aria-hidden="true" /></button></header>
          <form className="content-form" onSubmit={(event) => void handleSubmit(event)}>
            <label>Tiêu đề<input maxLength={120} onChange={(event) => setForm({ ...form, title: event.target.value })} required value={form.title} /></label>
            <label>Mô tả ngắn<textarea maxLength={240} onChange={(event) => setForm({ ...form, summary: event.target.value })} rows={3} value={form.summary} /></label>
            <label>Danh mục<select onChange={(event) => setForm({ ...form, category: event.target.value })} value={form.category}><option>Tin tức</option><option>Năng lượng tái tạo</option><option>Thông báo</option><option>Kiến thức</option></select></label>
            <label>Trạng thái<select onChange={(event) => setForm({ ...form, status: event.target.value as ContentStatus })} value={form.status}><option value="draft">Bản nháp</option><option value="published">Đã xuất bản</option><option value="archived">Đã lưu trữ</option></select></label>
            <footer className="form-actions"><Button onClick={() => setModalOpen(false)} type="button">Hủy</Button><Button type="submit" variant="primary">Lưu bài viết</Button></footer>
          </form>
        </section>
      </div>}
    </section>
  );
}

function StatCard({ label, value, icon }: { label: string; value: number | string; icon: string }) {
  return <article className="stat-card"><div className="stat-label">{label}<span className="stat-icon"><i className={`fa-solid ${icon}`} aria-hidden="true" /></span></div><strong>{value}</strong><small>Trong module nội dung</small></article>;
}
