export type EmployeeStatus = 'active' | 'suspended';

export type Employee = {
  id: string;
  code: string;
  name: string;
  email: string;
  phone: string;
  avatarUrl: string;
  role: 'ADMIN' | 'STAFF' | string;
  groupId: string;
  groupName: string;
  status: EmployeeStatus;
  createdAt: string;
};

export type EmployeeDetail = Employee & {
  iamUserId: string;
};

export type EmployeePage = {
  items: Employee[];
  total: number;
  limit: number;
  offset: number;
};

export type EmployeeGroup = { id: string; name: string };

export type CreateEmployeeInput = {
  fullName: string;
  email: string;
  phone: string;
  groupId: string;
  password: string;
  requestId: string;
  avatarUrl?: string;
};

export type UpdateEmployeeInput = {
  fullName: string;
  phone: string;
  groupId?: string;
};

export type EmployeeListQuery = {
  limit: number;
  offset: number;
  q?: string;
  role?: string;
  status?: EmployeeStatus;
};

export interface EmployeeRepository {
  list(query: EmployeeListQuery): Promise<EmployeePage>;
  getById(id: string): Promise<EmployeeDetail>;
  listAssignableGroups(): Promise<EmployeeGroup[]>;
  create(input: CreateEmployeeInput): Promise<Employee>;
  update(id: string, input: UpdateEmployeeInput): Promise<EmployeeDetail>;
  updateStatus(id: string, status: EmployeeStatus): Promise<EmployeeDetail>;
  resetPassword(id: string, password: string): Promise<void>;
  delete(id: string): Promise<void>;
}

export function mapEmployee(value: unknown): Employee {
  const item = value && typeof value === 'object' ? value as Record<string, unknown> : {};
  const group = item.group && typeof item.group === 'object' ? item.group as Record<string, unknown> : {};
  const date = item.createdAt ?? item.created_at;

  return {
    id: String(item.id ?? ''),
    code: String(item.code ?? ''),
    name: String(item.fullName ?? item.name ?? ''),
    email: String(item.email ?? ''),
    phone: String(item.phone ?? ''),
    avatarUrl: String(item.avatarUrl ?? ''),
    role: String(item.role ?? ''),
    groupId: String(item.groupId ?? item.group_id ?? group.id ?? ''),
    groupName: String(item.groupName ?? group.name ?? ''),
    status: item.status === 'active' ? 'active' : 'suspended',
    createdAt: typeof date === 'string' && date ? new Intl.DateTimeFormat('vi-VN').format(new Date(date)) : '—',
  };
}

export function mapEmployeeDetail(value: unknown): EmployeeDetail {
  const item = value && typeof value === 'object' ? value as Record<string, unknown> : {};

  return {
    ...mapEmployee(value),
    iamUserId: String(item.iamUserId ?? item.iam_user_id ?? ''),
  };
}
