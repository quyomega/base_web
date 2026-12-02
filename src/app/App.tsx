import { useEffect, useState } from 'react';
import { LoginPage } from '../modules/auth';
import type { AuthSession } from '../modules/auth';
import { EmployeeListPage } from '../modules/employees';
import { PermissionGroupListPage } from '../modules/groups';
import { authUseCases } from './composition';
import { AppBreadcrumbs, AppFooter, AppHeader, AppSidebar, PageContentLayout, useToast } from '../shared/components';

export function App() {
  const { showSuccess } = useToast();
  const [session, setSession] = useState<AuthSession | null>(null);
  const [isRestoringSession, setIsRestoringSession] = useState(true);

  useEffect(() => {
    let isMounted = true;

    void authUseCases.restoreSession()
      .then((restoredSession) => {
        if (isMounted) setSession(restoredSession);
      })
      .catch(() => {
        if (isMounted) setSession(null);
      })
      .finally(() => {
        if (isMounted) setIsRestoringSession(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!session) return undefined;

    const refreshIntervalMs = 5 * 60 * 1000;
    let lastRefreshAt = Date.now();
    let isRefreshing = false;

    const refresh = async () => {
      if (isRefreshing) return;
      isRefreshing = true;
      lastRefreshAt = Date.now();

      try {
        const hasActiveSession = await authUseCases.refreshSession();
        if (!hasActiveSession) setSession(null);
      } catch {
        // Network errors are retried on the next interval or when the tab becomes active.
      } finally {
        isRefreshing = false;
      }
    };

    const intervalId = window.setInterval(() => void refresh(), refreshIntervalMs);
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && Date.now() - lastRefreshAt >= refreshIntervalMs) {
        void refresh();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [session]);

  if (isRestoringSession) {
    return (
      <div className="d-flex min-vh-100 align-items-center justify-content-center text-muted" role="status">
        Đang kiểm tra phiên đăng nhập...
      </div>
    );
  }

  if (!session) {
    return <LoginPage onLogin={async (credentials) => {
      setSession(await authUseCases.login(credentials));
      showSuccess('Đăng nhập thành công.');
    }} />;
  }

  return <AdminShell session={session} onLogout={() => {
    setSession(null);
    showSuccess('Đã đăng xuất thành công.');
  }} />;
}

export function AdminShell({ session, onLogout }: { session: AuthSession; onLogout: () => void }) {
  const [activePage, setActivePage] = useState('Tổng quan');
  const breadcrumbItems = activePage === 'Chi tiết khách hàng'
    ? [{ label: 'Danh sách khách hàng' }, { label: activePage }]
    : null;
  const pageContent = activePage === 'Danh sách nhân viên'
    ? <EmployeeListPage />
    : activePage === 'Quản lý nhóm quyền'
      ? <PermissionGroupListPage />
    : activePage !== 'Tổng quan'
      ? (
        <section className="placeholder-page">
          <span className="eyebrow">KHÔNG GIAN QUẢN TRỊ</span>
          <h1>{activePage}</h1>
          <p>Module này có thể được thêm độc lập trong <code>src/modules</code>.</p>
        </section>
      )
      : null;

  return (
    <div className="app-shell d-flex min-vh-100">
      <AppSidebar activePage={activePage} onNavigate={setActivePage} />

      <main className="main-area flex-grow-1">
        <AppHeader user={session.user} onLogout={onLogout} />
        {breadcrumbItems && <AppBreadcrumbs items={breadcrumbItems} />}
        {pageContent && <PageContentLayout>{pageContent}</PageContentLayout>}
        <AppFooter />
      </main>
    </div>
  );
}
