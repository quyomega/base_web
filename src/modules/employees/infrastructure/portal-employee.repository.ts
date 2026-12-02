import type { CreateEmployeeInput, EmployeeDetail, EmployeeGroup, EmployeePage, EmployeeRepository, UpdateEmployeeInput } from '../domain/employee';
import { mapEmployee, mapEmployeeDetail } from '../domain/employee';

const configuredPortalApiBaseUrl = import.meta.env.PORTAL_BASE_URL?.replace(/\/$/, '');
const portalApiBaseUrl = import.meta.env.DEV ? '/portal-api' : configuredPortalApiBaseUrl;

export const portalEmployeeRepository: EmployeeRepository = {
  async list(query): Promise<EmployeePage> {
    if (!portalApiBaseUrl) throw new Error('Thiếu PORTAL_BASE_URL trong file .env.');

    const params = new URLSearchParams({ limit: String(query.limit), offset: String(query.offset) });
    if (query.q) params.set('q', query.q);
    if (query.role) params.set('role', query.role);
    if (query.status) params.set('status', query.status);

    let response: Response;
    try {
      response = await fetch(`${portalApiBaseUrl}/api/v1/admin/employees?${params.toString()}`, {
        credentials: 'include',
        headers: { Accept: 'application/json', 'X-ICORP-Session': '1' },
      });
    } catch {
      throw new Error('Không kết nối được Energy API. Hãy kiểm tra kết nối và cấu hình CORS của portal.');
    }

    let payload: Record<string, unknown> = {};
    try {
      const parsed: unknown = await response.json();
      if (parsed && typeof parsed === 'object') payload = parsed as Record<string, unknown>;
    } catch {
      // The status-specific message below remains useful when the API returns no JSON body.
    }

    if (!response.ok) {
      if (response.status === 401) throw new Error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
      if (response.status === 403) throw new Error('Tài khoản chưa được cấp quyền xem danh sách nhân viên.');
      throw new Error(typeof payload.message === 'string' ? payload.message : 'Không thể tải danh sách nhân viên.');
    }

    const items = Array.isArray(payload.items) ? payload.items : [];
    return {
      items: items.map(mapEmployee),
      total: Number(payload.total ?? 0),
      limit: Number(payload.limit ?? query.limit),
      offset: Number(payload.offset ?? query.offset),
    };
  },

  async getById(id: string): Promise<EmployeeDetail> {
    if (!portalApiBaseUrl) throw new Error('Thiếu PORTAL_BASE_URL trong file .env.');

    let response: Response;
    try {
      response = await fetch(`${portalApiBaseUrl}/api/v1/admin/employees/${encodeURIComponent(id)}`, {
        credentials: 'include',
        headers: { Accept: 'application/json', 'X-ICORP-Session': '1' },
      });
    } catch {
      throw new Error('Không kết nối được Energy API. Hãy kiểm tra kết nối và cấu hình CORS của portal.');
    }

    const payload = await readPayload(response);
    if (!response.ok) throw apiError(response.status, payload, 'Không thể tải chi tiết nhân viên.');
    return mapEmployeeDetail(payload);
  },

  async listAssignableGroups(): Promise<EmployeeGroup[]> {
    if (!portalApiBaseUrl) throw new Error('Thiếu PORTAL_BASE_URL trong file .env.');

    let response: Response;
    try {
      response = await fetch(`${portalApiBaseUrl}/api/v1/admin/groups?limit=100&offset=0&assignable=true`, {
        credentials: 'include',
        headers: { Accept: 'application/json', 'X-ICORP-Session': '1' },
      });
    } catch {
      throw new Error('Không kết nối được Energy API để tải nhóm quyền.');
    }

    const payload = await readPayload(response);
    if (!response.ok) throw apiError(response.status, payload, 'Không thể tải danh sách nhóm quyền.');

    return Array.isArray(payload.items)
      ? payload.items.flatMap((value) => {
        if (!value || typeof value !== 'object') return [];
        const group = value as Record<string, unknown>;
        return typeof group.id === 'string' && typeof group.name === 'string'
          ? [{ id: group.id, name: group.name }]
          : [];
      })
      : [];
  },

  async create(input: CreateEmployeeInput) {
    if (!portalApiBaseUrl) throw new Error('Thiếu PORTAL_BASE_URL trong file .env.');

    let response: Response;
    try {
      response = await fetch(`${portalApiBaseUrl}/api/v1/admin/employees`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          'X-ICORP-Session': '1',
        },
        body: JSON.stringify({ ...input, avatarUrl: input.avatarUrl?.trim() || null, mode: 'create' }),
      });
    } catch {
      throw new Error('Không kết nối được Energy API. Hãy kiểm tra kết nối và cấu hình CORS của portal.');
    }

    const payload = await readPayload(response);
    if (!response.ok) throw apiError(response.status, payload, 'Không thể tạo nhân viên.');
    return mapEmployee(payload);
  },

  async update(id: string, input: UpdateEmployeeInput): Promise<EmployeeDetail> {
    if (!portalApiBaseUrl) throw new Error('Thiếu PORTAL_BASE_URL trong file .env.');

    let response: Response;
    try {
      response = await fetch(`${portalApiBaseUrl}/api/v1/admin/employees/${encodeURIComponent(id)}`, {
        method: 'PUT',
        credentials: 'include',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          'X-ICORP-Session': '1',
        },
        body: JSON.stringify(input),
      });
    } catch {
      throw new Error('Không kết nối được Energy API. Hãy kiểm tra kết nối và cấu hình CORS của portal.');
    }

    const payload = await readPayload(response);
    if (!response.ok) throw apiError(response.status, payload, 'Không thể cập nhật nhân viên.');
    return mapEmployeeDetail(payload);
  },

  async updateStatus(id: string, status: 'active' | 'suspended'): Promise<EmployeeDetail> {
    if (!portalApiBaseUrl) throw new Error('Thiếu PORTAL_BASE_URL trong file .env.');

    let response: Response;
    try {
      response = await fetch(`${portalApiBaseUrl}/api/v1/admin/employees/${encodeURIComponent(id)}/status`, {
        method: 'PATCH',
        credentials: 'include',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          'X-ICORP-Session': '1',
        },
        body: JSON.stringify({ status }),
      });
    } catch {
      throw new Error('Không kết nối được Energy API. Hãy kiểm tra kết nối và cấu hình CORS của portal.');
    }

    const payload = await readPayload(response);
    if (!response.ok) throw apiError(response.status, payload, 'Không thể cập nhật trạng thái nhân viên.');
    return mapEmployeeDetail(payload);
  },

  async resetPassword(id: string, password: string): Promise<void> {
    if (!portalApiBaseUrl) throw new Error('Thiếu PORTAL_BASE_URL trong file .env.');

    let response: Response;
    try {
      response = await fetch(`${portalApiBaseUrl}/api/v1/admin/employees/${encodeURIComponent(id)}/password`, {
        method: 'PUT',
        credentials: 'include',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          'X-ICORP-Session': '1',
        },
        body: JSON.stringify({ password }),
      });
    } catch {
      throw new Error('Không kết nối được Energy API. Hãy kiểm tra kết nối và cấu hình CORS của portal.');
    }

    const payload = await readPayload(response);
    if (!response.ok) throw apiError(response.status, payload, 'Không thể đặt lại mật khẩu nhân viên.');
  },

  async delete(id: string): Promise<void> {
    if (!portalApiBaseUrl) throw new Error('Thiếu PORTAL_BASE_URL trong file .env.');

    let response: Response;
    try {
      response = await fetch(`${portalApiBaseUrl}/api/v1/admin/employees/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: { Accept: 'application/json', 'X-ICORP-Session': '1' },
      });
    } catch {
      throw new Error('Không kết nối được Energy API. Hãy kiểm tra kết nối và cấu hình CORS của portal.');
    }

    const payload = await readPayload(response);
    if (!response.ok) throw apiError(response.status, payload, 'Không thể xóa nhân viên.');
  },
};

async function readPayload(response: Response): Promise<Record<string, unknown>> {
  try {
    const payload: unknown = await response.json();
    return payload && typeof payload === 'object' ? payload as Record<string, unknown> : {};
  } catch {
    return {};
  }
}

function apiError(status: number, payload: Record<string, unknown>, fallback: string): Error {
  if (status === 401) return new Error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
  if (status === 403) return new Error('Tài khoản chưa được cấp quyền thực hiện thao tác này.');
  const message = [payload.message, payload.error, payload.detail, payload.code]
    .find((value): value is string => typeof value === 'string' && Boolean(value.trim()));
  return new Error(message ?? fallback);
}
