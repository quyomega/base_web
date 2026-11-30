import { useState, type FormEvent } from 'react';
import type { LoginCredentials } from '../domain/login';
import './login.css';

export function LoginPage({ onLogin }: { onLogin: (credentials: LoginCredentials) => Promise<void> }) {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const credentials = {
      username: String(formData.get('username') ?? ''),
      password: String(formData.get('password') ?? ''),
    };
    setError('');
    setIsSubmitting(true);
    void onLogin(credentials)
      .catch((reason: unknown) => {
        setError(reason instanceof Error ? reason.message : 'Không thể đăng nhập. Vui lòng thử lại.');
      })
      .finally(() => setIsSubmitting(false));
  }

  return (
    <main className="login-page">
      <section className="login-card">
        <div className="login-showcase">
          <div className="login-brand"><span className="login-brand-mark"><i className="fa-solid fa-bolt" aria-hidden="true" /></span><span>Energy CMS</span></div>
          <div className="showcase-copy">
            <span className="showcase-kicker">ICORP ENERGY · ADMIN PORTAL</span>
            <h1>Quản trị nội dung<br />trên một nền tảng.</h1>
            <p>Đăng nhập để quản lý bài viết và nội dung website của bạn.</p>
          </div>
          <div className="showcase-decoration" aria-hidden="true"><span /><span /><span /></div>
          <div className="showcase-footer">Quản trị nội dung ICORP Energy</div>
        </div>

        <div className="login-form-panel">
          <div className="login-form-heading">
            <span className="login-mobile-brand"><span className="login-brand-mark"><i className="fa-solid fa-bolt" aria-hidden="true" /></span>Energy CMS</span>
            <span className="login-eyebrow">CHÀO MỪNG TRỞ LẠI</span>
            <h2>Đăng nhập</h2>
            <p>Nhập thông tin tài khoản quản trị để tiếp tục.</p>
          </div>

          <form className="login-form" onSubmit={handleSubmit}>
            <label htmlFor="login-username">Tên đăng nhập</label>
            <div className="login-input-wrap"><i className="fa-regular fa-user" aria-hidden="true" /><input autoComplete="username" id="login-username" name="username" placeholder="Nhập tên đăng nhập" required type="text" /></div>

            <div className="password-label-row"><label htmlFor="login-password">Mật khẩu</label><a href="#forgot-password" onClick={(event) => event.preventDefault()}>Quên mật khẩu?</a></div>
            <div className="login-input-wrap"><i className="fa-regular fa-lock" aria-hidden="true" /><input autoComplete="current-password" id="login-password" name="password" placeholder="Nhập mật khẩu" required type={showPassword ? 'text' : 'password'} /><button aria-label={showPassword ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'} className="password-toggle" onClick={() => setShowPassword(!showPassword)} type="button"><i className={`fa-regular ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`} aria-hidden="true" /></button></div>

            <label className="remember-row"><input type="checkbox" name="remember" /><span>Ghi nhớ đăng nhập</span></label>
            {error && <p className="login-error" role="alert">{error}</p>}
            <button aria-busy={isSubmitting} className="login-submit" disabled={isSubmitting} type="submit">
              {isSubmitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
              {!isSubmitting && <i className="fa-solid fa-arrow-right" aria-hidden="true" />}
            </button>
          </form>

          <p className="login-help">Cần hỗ trợ? <a href="mailto:support@icorpenergy.com">Liên hệ quản trị viên</a></p>
          <div className="login-legal">© 2026 ICORP Energy <span>·</span> Quản trị nội bộ</div>
        </div>
      </section>
    </main>
  );
}
