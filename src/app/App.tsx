import { useState } from 'react';
import { ContentPage } from '../modules/content';
import { LoginPage } from '../modules/auth';
import type { AuthSession } from '../modules/auth';
import { authUseCases, contentUseCases } from './composition';
import { DashboardPage } from '../modules/dashboard';
import { AppHeader, AppSidebar } from '../shared/components';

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

  return (
    <div className="app-shell">
      <AppSidebar activePage={activePage} onLogout={onLogout} onNavigate={setActivePage} user={session.user} />

      <main className="main-area">
        <AppHeader title={activePage} />
        {activePage === 'Tổng quan' ? (
          <DashboardPage useCases={contentUseCases} onOpenContent={() => setActivePage('Nội dung')} />
        ) : activePage === 'Nội dung' ? (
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
