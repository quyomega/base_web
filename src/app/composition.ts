import { createContentUseCases } from '../modules/content';
import { localStorageContentRepository } from '../modules/content/infrastructure/local-storage-content.repository';
import { createAuthUseCases } from '../modules/auth';
import { iamAuthRepository } from '../modules/auth/infrastructure/iam-auth.repository';

export const contentUseCases = createContentUseCases(localStorageContentRepository);
export const authUseCases = createAuthUseCases(iamAuthRepository);
