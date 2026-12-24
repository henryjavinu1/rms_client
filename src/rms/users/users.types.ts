export interface ApiEnvelope<T> {
  success: boolean;
  status: number;
  data: T | null;
  message?: string;
}

export type UserState = "ACTIVO" | "INACTIVO" | "BLOQUEADO";

export interface UserRow {
  id_user: string;
  nick_name: string;
  id_employee: string;
  employee_full_name: string;
  id_role: string;
  role_name: string;
  is_active: boolean;
  state: UserState;
  first_login: boolean;
  created_at: string;
  total_count: string;
}

export interface EmployeeWithoutUser {
  id_employee: string;
  full_name: string;
  dni: string;
}

export interface CreateUserPayload {
  idEmployee: string;
  idRole: string;
  nickName?: string;
  password?: string;
  isActive?: boolean;
}

export interface CreateUserResult {
  o_id_user: string;
  o_nick_name: string;
  o_temp_password: string;
}
