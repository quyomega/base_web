import { createContentUseCases } from '../modules/content';
import { localStorageContentRepository } from '../modules/content/infrastructure/local-storage-content.repository';
import { createAuthUseCases } from '../modules/auth';
import { demoAuthRepository } from '../modules/auth/infrastructure/demo-auth.repository';

// Replace this adapter here when wiring the module to a real CMS API.
export const contentUseCases = createContentUseCases(localStorageContentRepository);
export const authUseCases = createAuthUseCases(demoAuthRepository);
