import { createContentUseCases } from '../modules/content';
import { localStorageContentRepository } from '../modules/content/infrastructure/local-storage-content.repository';

// Replace this adapter here when wiring the module to a real CMS API.
export const contentUseCases = createContentUseCases(localStorageContentRepository);
