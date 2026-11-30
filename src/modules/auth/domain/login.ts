export interface LoginCredentials {
  username: string;
  password: string;
}

export interface AuthSession {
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
}

export class InvalidCredentialsError extends Error {
  constructor() {
    super('Tên đăng nhập hoặc mật khẩu không đúng.');
    this.name = 'InvalidCredentialsError';
  }
}
