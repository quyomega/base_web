import { useState } from 'react';
import { iconAssets } from '../ui/icons';
import { imageAssets } from '../ui/image';
import './AppHeader.css';

type AppHeaderProps = {
  user: { displayName: string; role: string; roleGroup?: string };
  onLogout: () => void;
};

export function AppHeader({ user, onLogout }: AppHeaderProps) {
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  return (
    <header className="topbar d-flex align-items-center">
      <div className="topbar-brand" aria-label="Vina Green">
        <img src={imageAssets.logo} alt="Vina Green" />
      </div>
      <div className="topbar-actions d-flex align-items-center">
        <button className="header-icon-button" type="button" aria-label="Ứng dụng">
          <i className="fa-solid fa-grid-3" aria-hidden="true" />
        </button>
        <button className="header-icon-button notification-button" type="button" aria-label="Thông báo, 3 thông báo mới">
          <i className="fa-solid fa-bell" aria-hidden="true" />
          <span className="notification-count" aria-hidden="true">3</span>
        </button>
        <div className="profile-menu-container">
          <button
            className="profile-summary"
            type="button"
            aria-label={`Tài khoản ${user.displayName}`}
            aria-expanded={isProfileMenuOpen}
            onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
          >
            <span className="profile-avatar">
              <img src={iconAssets.adminAvatar} alt="" />
            </span>
            <span className="profile-details">
              <strong className="text14_700">{user.displayName}</strong>
              <span className="profile-role-line text14_400">
                <span>{user.role}</span>
                <span className="profile-role-group">
                  <img src={iconAssets.notificationDot} alt="" />
                  <span>{user.roleGroup ?? 'Tên nhóm quyền'}</span>
                </span>
              </span>
            </span>
          </button>
          {isProfileMenuOpen && (
            <div className="profile-menu">
              <button type="button" onClick={onLogout}>
                <i className="fa-solid fa-arrow-right-from-bracket" aria-hidden="true" />
                Đăng xuất
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
