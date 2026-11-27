import { useEffect, useState } from 'react';
import type { ContentUseCases } from '../../content/application/content-use-cases';
import { contentStatusLabel, type Content } from '../../content/domain/content';
import './dashboard.css';

export function DashboardPage({ useCases, onOpenContent }: { useCases: ContentUseCases; onOpenContent: () => void }) {
  const [content, setContent] = useState<Content[]>([]);

  useEffect(() => {
    void useCases.listContent().then(setContent);
  }, [useCases]);

  const published = content.filter((item) => item.status === 'published').length;
  const drafts = content.filter((item) => item.status === 'draft').length;
  const archived = content.filter((item) => item.status === 'archived').length;

  return (
    <section className="content-page dashboard-page">
      <div className="page-heading">
        <div><span className="eyebrow">KHÔNG GIAN QUẢN TRỊ</span><h1>Tổng quan</h1><p>Chào mừng trở lại. Đây là tình hình nội dung website của bạn.</p></div>
        <button className="button button-primary" onClick={onOpenContent} type="button"><i className="fa-solid fa-file-lines" aria-hidden="true" /> Quản lý nội dung</button>
      </div>

      <div className="stats-grid">
        <DashboardStat title="Tổng bài viết" value={content.length} icon="fa-file-lines" />
        <DashboardStat title="Đã xuất bản" value={published} icon="fa-circle-check" />
        <DashboardStat title="Bản nháp" value={drafts} icon="fa-file-pen" />
        <DashboardStat title="Đã lưu trữ" value={archived} icon="fa-box-archive" />
      </div>

      <section className="panel dashboard-recent">
        <div className="panel-heading"><div><h2>Nội dung gần đây</h2><p>Các bài viết được cập nhật gần nhất</p></div><button className="text-button" onClick={onOpenContent} type="button">Xem tất cả <i className="fa-solid fa-arrow-right" aria-hidden="true" /></button></div>
        <div className="dashboard-content-list">
          {content.slice(0, 4).map((item) => <article className="dashboard-content-row" key={item.id}>
            <span className="document-icon"><i className="fa-solid fa-file-lines" aria-hidden="true" /></span>
            <div className="dashboard-content-copy"><strong>{item.title}</strong><small>{item.category} · {item.updatedAt}</small></div>
            <span className={`status status-${item.status}`}>{contentStatusLabel[item.status]}</span>
          </article>)}
          {content.length === 0 && <div className="empty-state">Chưa có bài viết nào.</div>}
        </div>
      </section>
      <div className="dashboard-welcome"><span className="welcome-icon"><i className="fa-solid fa-sparkles" aria-hidden="true" /></span><div><strong>Không gian CMS của bạn đã sẵn sàng</strong><p>Bắt đầu tạo và quản lý nội dung cho website.</p></div><button onClick={onOpenContent} type="button">Tạo bài viết <i className="fa-solid fa-arrow-right" aria-hidden="true" /></button></div>
    </section>
  );
}

function DashboardStat({ title, value, icon }: { title: string; value: number; icon: string }) {
  return <article className="stat-card"><div className="stat-label">{title}<span className="stat-icon"><i className={`fa-solid ${icon}`} aria-hidden="true" /></span></div><strong>{value}</strong><small>Trong hệ thống CMS</small></article>;
}
