import type { Content, ContentInput, ContentRepository } from '../domain/content';

const storageKey = 'energy-cms:content:v1';

const initialContent: Content[] = [
  {
    id: 'content-1',
    title: 'Giải pháp năng lượng mặt trời cho doanh nghiệp',
    summary: 'Tối ưu chi phí vận hành với hệ thống điện mặt trời áp mái.',
    category: 'Năng lượng tái tạo',
    author: 'Nguyễn Minh',
    updatedAt: '27/11/2026',
    status: 'published',
  },
  {
    id: 'content-2',
    title: 'ICORP Energy ra mắt nền tảng quản lý năng lượng',
    summary: 'Theo dõi mức tiêu thụ điện theo thời gian thực.',
    category: 'Tin tức',
    author: 'Trần Anh',
    updatedAt: '25/11/2026',
    status: 'published',
  },
  {
    id: 'content-3',
    title: '5 xu hướng chuyển dịch năng lượng năm 2027',
    summary: 'Các xu hướng đang định hình thị trường năng lượng.',
    category: 'Kiến thức',
    author: 'Lê Hoàng',
    updatedAt: '23/11/2026',
    status: 'draft',
  },
];

function readContent(): Content[] {
  try {
    const stored = localStorage.getItem(storageKey);
    return stored ? JSON.parse(stored) as Content[] : initialContent;
  } catch {
    return initialContent;
  }
}

function writeContent(content: Content[]) {
  localStorage.setItem(storageKey, JSON.stringify(content));
}

export const localStorageContentRepository: ContentRepository = {
  async list() {
    return readContent();
  },
  async save(input: ContentInput, id?: string) {
    const content = readContent();
    const existing = id ? content.find((item) => item.id === id) : undefined;
    const saved: Content = {
      ...input,
      id: existing?.id ?? globalThis.crypto.randomUUID(),
      updatedAt: new Intl.DateTimeFormat('vi-VN').format(new Date()),
    };
    writeContent(existing
      ? content.map((item) => item.id === existing.id ? saved : item)
      : [saved, ...content]);
    return saved;
  },
  async delete(id: string) {
    writeContent(readContent().filter((item) => item.id !== id));
  },
};
