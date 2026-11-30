import type { AuthRepository, LoginCredentials } from '../domain/login';

export function createAuthUseCases(repository: AuthRepository) {
  return {
    login: (credentials: LoginCredentials) => repository.login(credentials),
    restoreSession: () => repository.restoreSession(),
    refreshSession: () => repository.refreshSession(),
  };
}

export type AuthUseCases = ReturnType<typeof createAuthUseCases>;
