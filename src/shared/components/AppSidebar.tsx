import './AppSidebar.css';

const navigation = [
  { label: 'Tổng quan', icon: 'fa-gauge-high' },
  { label: 'Nội dung', icon: 'fa-file-lines' },
  { label: 'Danh mục', icon: 'fa-layer-group' },
  { label: 'Thư viện media', icon: 'fa-images' },
  { label: 'Người dùng', icon: 'fa-users' },
];

type AppSidebarProps = {
  activePage: string;
  user: { displayName: string; role: string };
  onNavigate: (page: string) => void;
  onLogout: () => void;
};

export function AppSidebar({ activePage, user, onNavigate, onLogout }: AppSidebarProps) {
  return (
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
            onClick={() => onNavigate(item.label)}
            type="button"
          >
            <i className={`nav-icon fa-solid ${item.icon}`} aria-hidden="true" />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div className="avatar">{user.displayName.slice(0, 2).toUpperCase()}</div>
        <div><strong>{user.displayName}</strong><small>{user.role}</small></div>
        <button className="more-button" onClick={onLogout} type="button" aria-label="Đăng xuất" title="Đăng xuất"><i className="fa-solid fa-arrow-right-from-bracket" aria-hidden="true" /></button>
      </div>
    </aside>
  );
}
