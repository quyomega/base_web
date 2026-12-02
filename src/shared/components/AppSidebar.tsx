import { useState } from 'react';
import { iconAssets } from '../ui/icons';
import './AppSidebar.css';

type SidebarItem = { label: string; icon: string };
type SidebarSection = { label?: string; items: SidebarItem[] };

const sections: SidebarSection[] = [
  { items: [{ label: 'Tổng quan', icon: 'fa-grid-2' }] },
  {
    label: 'QUẢN LÝ KHÁCH HÀNG',
    items: [
      { label: 'Danh sách khách hàng', icon: 'fa-users' },
      { label: 'Giao dịch khách hàng nạp tiền', icon: 'fa-wallet' },
    ],
  },
  {
    label: 'QUẢN LÝ PHƯƠNG TIỆN',
    items: [
      { label: 'Danh sách xe khách hàng', icon: 'fa-car' },
      { label: 'Danh sách xe nhà điều hành', icon: 'fa-cars' },
      { label: 'Quản lý hãng xe', icon: 'fa-car-wrench' },
    ],
  },
  { items: [{ label: 'Danh sách đại lý & đối tác', icon: 'fa-handshake' }] },
  {
    label: 'QUẢN LÝ NHÀ ĐIỀU HÀNH',
    items: [
      { label: 'Danh sách nhà điều hành', icon: 'fa-user-tie' },
      { label: 'Báo cáo đối soát nhà điều hành', icon: 'fa-chart-user' },
    ],
  },
  {
    label: 'THIẾT LẬP HỆ THỐNG',
    items: [
      { label: 'Danh sách nhân viên', icon: 'fa-users' },
      { label: 'Quản lý nhóm quyền', icon: 'fa-users-gear' },
    ],
  },
];

type AppSidebarProps = {
  activePage: string;
  onNavigate: (page: string) => void;
};

export function AppSidebar({ activePage, onNavigate }: AppSidebarProps) {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const isPreviewExpanded = isCollapsed && isHovered;
  const isVisuallyCollapsed = isCollapsed && !isPreviewExpanded;

  return (
    <aside
      className={`sidebar${isVisuallyCollapsed ? ' is-collapsed' : ''}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="sidebar-heading">
        <a
          className="brand"
          href="#content"
          aria-label={isVisuallyCollapsed ? 'Mở rộng thanh điều hướng' : 'Energy Admin Portal'}
          title={isVisuallyCollapsed ? 'Mở rộng thanh điều hướng' : undefined}
          onClick={(event) => {
            if (isCollapsed) {
              event.preventDefault();
              setIsCollapsed(false);
            }
          }}
        >
          <img src={iconAssets.energyAdminLogo} alt="" />
          <span>Energy Admin Portal</span>
        </a>
        <button
          className="sidebar-toggle"
          type="button"
          aria-label={isCollapsed ? 'Mở rộng thanh điều hướng' : 'Thu gọn thanh điều hướng'}
          aria-expanded={!isVisuallyCollapsed}
          onClick={() => setIsCollapsed(!isCollapsed)}
        >
          <img
            className={isCollapsed ? 'sidebar-expand-icon' : undefined}
            src={isCollapsed ? iconAssets.sidebarExpand : iconAssets.sidebarCollapse}
            alt=""
          />
        </button>
      </div>

      <nav className="sidebar-navigation" aria-label="Điều hướng chính">
        {sections.map((section) => (
          <section className="sidebar-section" key={section.label ?? section.items[0].label}>
            {section.label &&
              (isVisuallyCollapsed ? (
                <div className="sidebar-section-spacer" aria-hidden="true" />
              ) : (
                <h2 className="sidebar-section-title">{section.label}</h2>
              ))}
            <div className="sidebar-section-items">
              {section.items.map((item) => (
                <button
                  className={`sidebar-item${activePage === item.label ? ' is-active' : ''}`}
                  key={item.label}
                  type="button"
                  title={isVisuallyCollapsed ? item.label : undefined}
                  aria-current={activePage === item.label ? 'page' : undefined}
                  onClick={() => onNavigate(item.label)}
                >
                  <i className={`sidebar-item-icon fa-regular ${item.icon}`} aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              ))}
            </div>
          </section>
        ))}
      </nav>
    </aside>
  );
}
