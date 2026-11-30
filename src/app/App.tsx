import { useState } from 'react';
import { LoginPage } from '../modules/auth';
import type { AuthSession } from '../modules/auth';
import { authUseCases } from './composition';
import { AppBreadcrumbs, AppHeader, AppSidebar } from '../shared/components';

export function App() {
  const [session, setSession] = useState<AuthSession | null>(null);

  if (!session) {
    return <LoginPage onLogin={async (credentials) => {
      setSession(await authUseCases.login(credentials));
    }} />;
  }

  return <AdminShell session={session} onLogout={() => setSession(null)} />;
}

export function AdminShell({ session, onLogout }: { session: AuthSession; onLogout: () => void }) {
  const [activePage, setActivePage] = useState('Tổng quan');
  const breadcrumbItems = activePage === 'Chi tiết khách hàng'
    ? [{ label: 'Danh sách khách hàng' }, { label: activePage }]
    : null;

  return (
    <div className="app-shell d-flex min-vh-100">
      <AppSidebar activePage={activePage} onNavigate={setActivePage} />

      <main className="main-area flex-grow-1">
        <AppHeader user={session.user} onLogout={onLogout} />
        {breadcrumbItems && <AppBreadcrumbs items={breadcrumbItems} />}
        {activePage !== 'Tổng quan' && activePage !== 'Nội dung' && (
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
