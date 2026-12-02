import type { Permission, PermissionGroup, PermissionGroupDetail, PermissionGroupPage, SavePermissionGroupInput } from '../domain/group';

const configuredPortalApiBaseUrl = import.meta.env.PORTAL_BASE_URL?.replace(/\/$/, '');
const portalApiBaseUrl = import.meta.env.DEV ? '/portal-api' : configuredPortalApiBaseUrl;

export const portalGroupRepository = {
  async list({ limit, offset, q }: { limit: number; offset: number; q?: string }): Promise<PermissionGroupPage> {
    const params = new URLSearchParams({ limit: String(limit), offset: String(offset) });
    if (q) params.set('q', q);
    const payload = await request(`/api/v1/admin/groups?${params.toString()}`);
    return {
      items: Array.isArray(payload.items) ? payload.items.flatMap((item) => isRecord(item) && typeof item.id === 'string' && typeof item.name === 'string'
        ? [{ id: item.id, name: item.name, description: typeof item.description === 'string' ? item.description : null }]
        : []) : [],
      total: Number(payload.total ?? 0),
    };
  },

  async getById(id: string): Promise<PermissionGroupDetail> {
    const payload = await request(`/api/v1/admin/groups/${encodeURIComponent(id)}`);
    if (typeof payload.id !== 'string' || typeof payload.name !== 'string') throw new Error('Dữ liệu nhóm quyền không hợp lệ.');
    return {
      id: payload.id,
      name: payload.name,
      description: typeof payload.description === 'string' ? payload.description : null,
      permissionCodes: Array.isArray(payload.permissionCodes) ? payload.permissionCodes.filter((code): code is string => typeof code === 'string') : [],
    };
  },

  async listPermissions(): Promise<Permission[]> {
    const payload = await request('/api/v1/admin/permissions');
    return Array.isArray(payload.items) ? payload.items.flatMap((value) => {
      if (!isRecord(value) || typeof value.code !== 'string' || typeof value.name !== 'string') return [];
      return [{
        code: value.code,
        name: value.name,
        parentCode: typeof value.parentCode === 'string' ? value.parentCode : null,
        sortOrder: Number(value.sortOrder ?? 0),
        assignable: value.assignable === true,
      }];
    }) : [];
  },

  async create(input: SavePermissionGroupInput): Promise<void> {
    await request('/api/v1/admin/groups', { method: 'POST', body: JSON.stringify(input) });
  },

  async update(id: string, input: SavePermissionGroupInput): Promise<void> {
    await request(`/api/v1/admin/groups/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(input) });
  },

  async delete(id: string): Promise<void> {
    await request(`/api/v1/admin/groups/${encodeURIComponent(id)}`, { method: 'DELETE' });
  },
};

async function request(path: string, options: { method?: string; body?: string } = {}): Promise<Record<string, unknown>> {
  if (!portalApiBaseUrl) throw new Error('Thiếu PORTAL_BASE_URL trong file .env.');
  let response: Response;
  try {
    response = await fetch(`${portalApiBaseUrl}${path}`, {
      method: options.method ?? 'GET',
      credentials: 'include',
      headers: {
        Accept: 'application/json',
        'X-ICORP-Session': '1',
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      },
      body: options.body,
    });
  } catch {
    throw new Error('Không kết nối được Energy API. Hãy kiểm tra kết nối và cấu hình CORS của portal.');
  }

  let payload: Record<string, unknown> = {};
  try {
    const data: unknown = await response.json();
    if (isRecord(data)) payload = data;
  } catch {
    // Preserve the status-based message when the API has no JSON response.
  }
  if (!response.ok) {
    if (response.status === 401) throw new Error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
    if (response.status === 403) throw new Error('Tài khoản chưa được cấp quyền thực hiện thao tác này.');
    const message = [payload.message, payload.error, payload.detail, payload.code]
      .find((value): value is string => typeof value === 'string' && Boolean(value.trim()));
    throw new Error(message ?? 'Không thể thực hiện thao tác với nhóm quyền.');
  }
  return payload;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === 'object');
}
