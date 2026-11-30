import type { AuthRepository, AuthSession, LoginCredentials } from '../domain/login';

type ApiObject = Record<string, unknown>;

const configuredIamBaseUrl = import.meta.env.IAM_BASE_URL?.replace(/\/$/, '');
const iamBaseUrl = import.meta.env.DEV ? '/iam-api' : configuredIamBaseUrl;

function getPortalApiBaseUrl(baseUrl: string | undefined): string | undefined {
  if (!baseUrl) return undefined;

  try {
    const url = new URL(baseUrl);
    if (!url.hostname.includes('api-iam.')) return undefined;
    url.hostname = url.hostname.replace('api-iam.', 'api-energy.');
    return url.origin;
  } catch {
    return undefined;
  }
}

const portalApiBaseUrl = import.meta.env.DEV ? '/portal-api' : getPortalApiBaseUrl(configuredIamBaseUrl);

async function readJson(response: Response): Promise<ApiObject> {
  try {
    const payload: unknown = await response.json();
    return payload && typeof payload === 'object' ? payload as ApiObject : {};
  } catch {
    return {};
  }
}

function getString(source: ApiObject, ...keys: string[]): string | undefined {
  for (const key of keys) {
    const value = source[key];
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return undefined;
}

function getDisplayName(source: ApiObject): string | undefined {
  const fullName = getString(source, 'displayName', 'fullName', 'name');
  if (fullName) return fullName;

  const firstName = getString(source, 'first_name', 'firstName', 'given_name');
  const lastName = getString(source, 'last_name', 'lastName', 'family_name');
  const name = [firstName, lastName].filter(Boolean).join(' ');
  return name || undefined;
}

function getErrorMessage(status: number, payload: ApiObject, request: 'login' | 'profile'): string {
  if (status === 401 && request === 'login') return 'Tên đăng nhập hoặc mật khẩu không đúng.';
  if (status === 401) return 'IAM chưa cấp cookie phiên cho Energy API. Vui lòng đăng nhập lại.';
  if (status === 403) return 'Tài khoản chưa được cấp quyền truy cập Energy Portal.';

  return getString(payload, 'message', 'error', 'detail') || 'Không thể đăng nhập. Vui lòng thử lại.';
}

function displayRole(role: string): string {
  if (role === 'ADMIN') return 'Quản trị viên';
  if (role === 'STAFF') return 'Nhân viên';
  return role;
}

export const iamAuthRepository: AuthRepository = {
  async login(credentials: LoginCredentials): Promise<AuthSession> {
    if (!iamBaseUrl || !portalApiBaseUrl) {
      throw new Error('Thiếu hoặc sai IAM_BASE_URL trong file .env.');
    }

    let loginResponse: Response;

    try {
      loginResponse = await fetch(`${iamBaseUrl}/v1/auth/login`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          'X-ICORP-Session': '1',
        },
        body: JSON.stringify(credentials),
      });
    } catch {
      throw new Error('Không kết nối được IAM UAT. Hãy kiểm tra kết nối và cấu hình CORS của portal.');
    }

    const loginPayload = await readJson(loginResponse);
    if (!loginResponse.ok) {
      throw new Error(getErrorMessage(loginResponse.status, loginPayload, 'login'));
    }

    let profileResponse: Response;
    try {
      profileResponse = await fetch(`${portalApiBaseUrl}/api/v1/admin/me`, {
        credentials: 'include',
        headers: {
          Accept: 'application/json',
          'X-ICORP-Session': '1',
        },
      });
    } catch {
      throw new Error('Đăng nhập IAM thành công nhưng không kết nối được Energy API. Hãy kiểm tra CORS và cookie phiên UAT.');
    }

    const profilePayload = await readJson(profileResponse);
    if (!profileResponse.ok) {
      throw new Error(getErrorMessage(profileResponse.status, profilePayload, 'profile'));
    }

    const iamUser = loginPayload.user && typeof loginPayload.user === 'object'
      ? loginPayload.user as ApiObject
      : {};
    const id = getString(profilePayload, 'id') || getString(iamUser, 'id');
    const role = getString(profilePayload, 'role');

    if (!id || !role) {
      throw new Error('Phản hồi phiên đăng nhập UAT thiếu thông tin người dùng hoặc vai trò.');
    }

    return {
      user: {
        id,
        username: getString(iamUser, 'username', 'email')
          || getString(profilePayload, 'username', 'email')
          || credentials.username,
        displayName: getDisplayName(profilePayload)
          || getDisplayName(iamUser)
          || getString(iamUser, 'username', 'email')
          || credentials.username,
        role: displayRole(role),
        roleGroup: getString(profilePayload, 'roleGroup', 'groupName'),
      },
    };
  },
};
