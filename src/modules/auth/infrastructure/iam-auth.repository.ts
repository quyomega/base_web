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

async function fetchIamSession(): Promise<Response> {
  return fetch(`${iamBaseUrl}/v1/auth/session`, {
    method: 'GET',
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      'X-ICORP-Session': '1',
    },
  });
}

async function fetchPortalProfile(): Promise<Response> {
  return fetch(`${portalApiBaseUrl}/api/v1/admin/me`, {
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      'X-ICORP-Session': '1',
    },
  });
}

function createAuthSession(authPayload: ApiObject, profilePayload: ApiObject, fallbackUsername?: string): AuthSession {
  const iamUser = authPayload.user && typeof authPayload.user === 'object'
    ? authPayload.user as ApiObject
    : authPayload;
  const id = getString(profilePayload, 'id') || getString(iamUser, 'id');
  const role = getString(profilePayload, 'role');

  if (!id || !role) {
    throw new Error('Phản hồi phiên đăng nhập UAT thiếu thông tin người dùng hoặc vai trò.');
  }

  const username = getString(iamUser, 'username', 'email')
    || getString(profilePayload, 'username', 'email')
    || fallbackUsername
    || '';

  return {
    expiresAt: getString(authPayload, 'expiresAt'),
    user: {
      id,
      username,
      displayName: getDisplayName(profilePayload)
        || getDisplayName(iamUser)
        || username,
      role: displayRole(role),
      roleGroup: getString(profilePayload, 'roleGroup', 'groupName'),
    },
  };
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

    return createAuthSession(loginPayload, profilePayload, credentials.username);
  },

  async restoreSession(): Promise<AuthSession | null> {
    if (!iamBaseUrl || !portalApiBaseUrl) return null;

    let sessionResponse: Response;
    try {
      sessionResponse = await fetchIamSession();
    } catch {
      return null;
    }
    if (sessionResponse.status === 401) return null;
    if (!sessionResponse.ok) {
      throw new Error('Không thể khôi phục phiên đăng nhập IAM.');
    }

    let profileResponse: Response;
    try {
      profileResponse = await fetchPortalProfile();
    } catch {
      return null;
    }
    if (profileResponse.status === 401 || profileResponse.status === 403) return null;
    if (!profileResponse.ok) {
      throw new Error('Không thể xác nhận phiên đăng nhập trên Energy Portal.');
    }

    return createAuthSession(
      await readJson(sessionResponse),
      await readJson(profileResponse),
    );
  },

  async refreshSession(): Promise<boolean> {
    if (!iamBaseUrl || !portalApiBaseUrl) return false;

    let sessionResponse: Response;
    try {
      sessionResponse = await fetchIamSession();
    } catch {
      throw new Error('Không kết nối được IAM để làm mới phiên.');
    }
    if (sessionResponse.status === 401) return false;
    if (!sessionResponse.ok) {
      throw new Error(getErrorMessage(sessionResponse.status, await readJson(sessionResponse), 'profile'));
    }

    let profileResponse: Response;
    try {
      profileResponse = await fetchPortalProfile();
    } catch {
      throw new Error('Không kết nối được Energy API để xác nhận phiên.');
    }
    if (profileResponse.status === 401) return false;
    if (!profileResponse.ok) {
      throw new Error(getErrorMessage(profileResponse.status, await readJson(profileResponse), 'profile'));
    }

    return true;
  },
};
