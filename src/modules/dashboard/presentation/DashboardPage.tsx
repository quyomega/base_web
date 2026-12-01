import './dashboard.css';

export function DashboardPage() {
  return (
    <section className="content-page dashboard-page">
      <div className="page-heading">
        <div><span className="eyebrow">KHÔNG GIAN QUẢN TRỊ</span><h1>Tổng quan</h1><p>Chào mừng trở lại. Chọn một mục trong thanh bên để bắt đầu.</p></div>
      </div>
      <div className="dashboard-welcome"><span className="welcome-icon"><i className="fa-solid fa-sparkles" aria-hidden="true" /></span><div><strong>Không gian quản trị đã sẵn sàng</strong><p>Các chức năng quản trị sẽ xuất hiện tại đây.</p></div></div>
    </section>
  );
}
