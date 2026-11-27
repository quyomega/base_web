import './AppHeader.css';

type AppHeaderProps = {
  title: string;
};

export function AppHeader({ title }: AppHeaderProps) {
  return (
    <header className="topbar p-4">
      <div className="breadcrumb"><span>CMS</span><span className="breadcrumb-separator">/</span><strong>{title}</strong></div>
      <button className="notification-button" type="button" aria-label="Thông báo"><i className="fa-solid fa-bell" aria-hidden="true" /></button>
    </header>
  );
}
