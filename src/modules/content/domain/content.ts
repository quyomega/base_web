export type ContentStatus = 'published' | 'draft' | 'archived';

export interface Content {
  id: string;
  title: string;
  summary: string;
  category: string;
  author: string;
  updatedAt: string;
  status: ContentStatus;
}

export type ContentInput = Omit<Content, 'id' | 'updatedAt'>;

export interface ContentRepository {
  list(): Promise<Content[]>;
  save(input: ContentInput, id?: string): Promise<Content>;
  delete(id: string): Promise<void>;
}

export const contentStatusLabel: Record<ContentStatus, string> = {
  published: 'Đã xuất bản',
  draft: 'Bản nháp',
  archived: 'Đã lưu trữ',
};
