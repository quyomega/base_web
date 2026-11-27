import { InvalidCredentialsError, type AuthRepository } from '../domain/login';

/** Local UI adapter only. Replace this implementation with an API adapter when auth endpoints are available. */
export const demoAuthRepository: AuthRepository = {
  async login(credentials) {
    if (credentials.username !== 'admin' || credentials.password !== 'admin') {
      throw new InvalidCredentialsError();
    }

    return {
      user: {
        id: 'demo-admin',
        username: 'admin',
        displayName: 'Admin',
        role: 'Quản trị viên',
      },
    };
  },
};
