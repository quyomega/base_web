export type Permission = {
  code: string;
  name: string;
  parentCode: string | null;
  sortOrder: number;
  assignable: boolean;
};

export type PermissionGroup = {
  id: string;
  name: string;
  description: string | null;
};

export type PermissionGroupDetail = PermissionGroup & { permissionCodes: string[] };

export type PermissionGroupPage = {
  items: PermissionGroup[];
  total: number;
};

export type SavePermissionGroupInput = {
  name: string;
  description: string;
  permissionCodes: string[];
};
