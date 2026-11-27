import type { ContentInput, ContentRepository } from '../domain/content';

export function createContentUseCases(repository: ContentRepository) {
  return {
    listContent: () => repository.list(),
    saveContent: (input: ContentInput, id?: string) => repository.save(input, id),
    deleteContent: (id: string) => repository.delete(id),
  };
}

export type ContentUseCases = ReturnType<typeof createContentUseCases>;
