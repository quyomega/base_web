import { useState } from 'react';
import { ContentPage } from '../modules/content';
import { contentUseCases } from './composition';

const navigation = [
  { label: 'Tổng quan', icon: 'fa-gauge-high' },
  { label: 'Nội dung', icon: 'fa-file-lines' },
  { label: 'Danh mục', icon: 'fa-layer-group' },
  { label: 'Thư viện media', icon: 'fa-images' },
  { label: 'Người dùng', icon: 'fa-users' },
];

export function App() {
  const [activePage, setActivePage] = useState('Nội dung');

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#content" aria-label="Energy CMS">
          <span className="brand-mark"><i className="fa-solid fa-bolt" aria-hidden="true" /></span>
          <span>Energy CMS</span>
        </a>
        <div className="workspace-switcher">
          <span className="workspace-caption">KHÔNG GIAN</span>
          <strong>ICORP Energy</strong>
          <span className="workspace-chevron"><i className="fa-solid fa-chevron-down" aria-hidden="true" /></span>
        </div>
        <span className="nav-caption">QUẢN TRỊ</span>
        <nav className="navigation" aria-label="Điều hướng chính">
          {navigation.map((item) => (
            <button
              className={`nav-item ${activePage === item.label ? 'is-active' : ''}`}
              key={item.label}
              onClick={() => setActivePage(item.label)}
              type="button"
            >
              <i className={`nav-icon fa-solid ${item.icon}`} aria-hidden="true" />
              <span>{item.label}</span>
            </button>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="avatar">AD</div>
          <div><strong>Admin</strong><small>Quản trị viên</small></div>
          <button className="more-button" type="button" aria-label="Tùy chọn tài khoản"><i className="fa-solid fa-ellipsis" aria-hidden="true" /></button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumb"><span>CMS</span><span className="breadcrumb-separator">/</span><strong>{activePage}</strong></div>
          <button className="notification-button" type="button" aria-label="Thông báo"><i className="fa-solid fa-bell" aria-hidden="true" /></button>
        </header>
        {activePage === 'Nội dung' ? (
          <ContentPage useCases={contentUseCases} />
        ) : (
          <section className="placeholder-page">
            <span className="eyebrow">KHÔNG GIAN QUẢN TRỊ</span>
            <h1>{activePage}</h1>
            <p>Module này có thể được thêm độc lập trong <code>src/modules</code>.</p>
          </section>
        )}
      </main>
    </div>
  );
}
