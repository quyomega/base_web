export interface LoginCredentials {
  username: string;
  password: string;
}

export interface AuthSession {
  expiresAt?: string;
  user: {
    id: string;
    username: string;
    displayName: string;
    role: string;
    roleGroup?: string;
  };
}

export interface AuthRepository {
  login(credentials: LoginCredentials): Promise<AuthSession>;
  restoreSession(): Promise<AuthSession | null>;
  refreshSession(): Promise<boolean>;
}

export class InvalidCredentialsError extends Error {
  constructor() {
    super('Tên đăng nhập hoặc mật khẩu không đúng.');
    this.name = 'InvalidCredentialsError';
  }
}
