import { createAuthUseCases } from '../modules/auth';
import { iamAuthRepository } from '../modules/auth/infrastructure/iam-auth.repository';

export const authUseCases = createAuthUseCases(iamAuthRepository);
