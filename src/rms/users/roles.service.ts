import { isAxiosError } from "axios";
import { apiClient } from "@/core/http/apiClient";
import type {
  ApiEnvelope,
  CreateRolePayload,
  CreateRoleResult,
  PermissionCatalogItem,
  RoleRow,
} from "./roles.types";

function unwrap<T>(message = "No se pudo completar la operación."): (err: unknown) => never {
  return (err: unknown) => {
    if (isAxiosError<ApiEnvelope<T>>(err)) {
      throw new Error(err.response?.data?.message ?? message);
    }
    throw err;
  };
}

export async function fetchRoles(): Promise<RoleRow[]> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<RoleRow[]>>("/security/roles");
    return data.data ?? [];
  } catch (err) {
    return unwrap<RoleRow[]>("No se pudieron cargar los roles.")(err);
  }
}

export async function fetchPermissionsCatalog(): Promise<PermissionCatalogItem[]> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<PermissionCatalogItem[]>>(
      "/security/roles/permissions-catalog",
    );
    return data.data ?? [];
  } catch (err) {
    return unwrap<PermissionCatalogItem[]>("No se pudo cargar el catálogo de permisos.")(err);
  }
}

export async function createRole(payload: CreateRolePayload): Promise<CreateRoleResult> {
  try {
    const { data } = await apiClient.post<ApiEnvelope<CreateRoleResult>>(
      "/security/roles",
      payload,
    );
    if (!data.data) {
      throw new Error(data.message ?? "No se pudo crear el rol.");
    }
    return data.data;
  } catch (err) {
    return unwrap<CreateRoleResult>("No se pudo crear el rol.")(err);
  }
}
