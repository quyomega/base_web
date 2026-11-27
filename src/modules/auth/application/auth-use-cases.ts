import type { AuthRepository, LoginCredentials } from '../domain/login';

export function createAuthUseCases(repository: AuthRepository) {
  return {
    login: (credentials: LoginCredentials) => repository.login(credentials),
  };
}

export type AuthUseCases = ReturnType<typeof createAuthUseCases>;
