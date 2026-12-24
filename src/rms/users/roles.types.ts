export interface ApiEnvelope<T> {
  success: boolean;
  status: number;
  data: T | null;
  message?: string;
}

export interface RoleRow {
  id_role: string;
  role_code: string;
  role_name: string;
  description: string | null;
  state: boolean;
  permission_count: string;
  user_count: string;
  created_at: string;
  total_count: string;
}

export interface PermissionCatalogItem {
  id_permission: string;
  permission_code: string;
  name_permission: string;
  descriptions: string | null;
  module: string;
}

export interface CreateRolePayload {
  roleCode: string;
  roleName: string;
  description?: string;
  permissionCodes?: string[];
}

export interface CreateRoleResult {
  o_id_role: string;
}
