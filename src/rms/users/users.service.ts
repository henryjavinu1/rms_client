import { isAxiosError } from "axios";
import { apiClient } from "@/core/http/apiClient";
import type {
  ApiEnvelope,
  CreateUserPayload,
  CreateUserResult,
  EmployeeWithoutUser,
  UserRow,
} from "./users.types";

function unwrap<T>(message = "No se pudo completar la operación."): (err: unknown) => never {
  return (err: unknown) => {
    if (isAxiosError<ApiEnvelope<T>>(err)) {
      throw new Error(err.response?.data?.message ?? message);
    }
    throw err;
  };
}

export async function fetchUsers(): Promise<UserRow[]> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<UserRow[]>>("/security/users");
    return data.data ?? [];
  } catch (err) {
    return unwrap<UserRow[]>("No se pudieron cargar los usuarios.")(err);
  }
}

export async function fetchEmployeesWithoutUser(): Promise<EmployeeWithoutUser[]> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<EmployeeWithoutUser[]>>(
      "/security/employees/without-user",
    );
    return data.data ?? [];
  } catch (err) {
    return unwrap<EmployeeWithoutUser[]>("No se pudieron cargar los empleados.")(err);
  }
}

export async function createUser(payload: CreateUserPayload): Promise<CreateUserResult> {
  try {
    const { data } = await apiClient.post<ApiEnvelope<CreateUserResult>>(
      "/security/users",
      payload,
    );
    if (!data.data) {
      throw new Error(data.message ?? "No se pudo crear el usuario.");
    }
    return data.data;
  } catch (err) {
    return unwrap<CreateUserResult>("No se pudo crear el usuario.")(err);
  }
}
