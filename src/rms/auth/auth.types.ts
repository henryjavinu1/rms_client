export interface ApiEnvelope<T> {
  success: boolean;
  status: number;
  data: T | null;
  message?: string;
}

export interface AuthUser {
  id_user: string;
  nick_name: string;
  id_employee: string;
  employee_full_name: string;
  id_role: string;
  role_name: string;
  first_login: boolean;
  permissions: string[];
  menu_codes: string[];
}

export interface LoginResult {
  token: string;
  user: AuthUser;
}
