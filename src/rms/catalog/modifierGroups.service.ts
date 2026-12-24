import { isAxiosError } from "axios";
import { apiClient } from "@/core/http/apiClient";
import type {
  ApiEnvelope,
  CreateModifierGroupPayload,
  CreateModifierPayload,
  ModifierGroupRow,
  ModifierOption,
  ProductModifierGroup,
} from "./modifierGroups.types";

function unwrap<T>(message = "No se pudo completar la operación."): (err: unknown) => never {
  return (err: unknown) => {
    if (isAxiosError<ApiEnvelope<T>>(err)) {
      throw new Error(err.response?.data?.message ?? message);
    }
    throw err;
  };
}

export async function fetchProductModifierGroups(
  idProduct: string,
): Promise<ProductModifierGroup[]> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<ProductModifierGroup[]>>(
      `/inventory/products/${idProduct}/modifier-groups`,
    );
    return data.data ?? [];
  } catch (err) {
    return unwrap<ProductModifierGroup[]>("No se pudieron cargar los modificadores.")(err);
  }
}

export async function fetchModifiersByGroup(idGroup: string): Promise<ModifierOption[]> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<ModifierOption[]>>(
      `/inventory/modifier-groups/${idGroup}/modifiers`,
    );
    return data.data ?? [];
  } catch (err) {
    return unwrap<ModifierOption[]>("No se pudieron cargar las opciones.")(err);
  }
}

export async function fetchModifierGroups(): Promise<ModifierGroupRow[]> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<ModifierGroupRow[]>>(
      "/inventory/modifier-groups",
    );
    return data.data ?? [];
  } catch (err) {
    return unwrap<ModifierGroupRow[]>("No se pudieron cargar los grupos de modificadores.")(err);
  }
}

export async function createModifierGroup(payload: CreateModifierGroupPayload): Promise<string> {
  try {
    const { data } = await apiClient.post<ApiEnvelope<string>>(
      "/inventory/modifier-groups",
      payload,
    );
    if (!data.data) {
      throw new Error(data.message ?? "No se pudo crear el grupo de modificadores.");
    }
    return data.data;
  } catch (err) {
    return unwrap<string>("No se pudo crear el grupo de modificadores.")(err);
  }
}

export async function createModifier(
  idGroup: string,
  payload: CreateModifierPayload,
): Promise<string> {
  try {
    const { data } = await apiClient.post<ApiEnvelope<string>>(
      `/inventory/modifier-groups/${idGroup}/modifiers`,
      payload,
    );
    if (!data.data) {
      throw new Error(data.message ?? "No se pudo crear la opción.");
    }
    return data.data;
  } catch (err) {
    return unwrap<string>("No se pudo crear la opción.")(err);
  }
}

export async function setProductModifierGroups(
  idProduct: string,
  idModifierGroups: string[],
): Promise<void> {
  try {
    await apiClient.put<ApiEnvelope<number>>(
      `/inventory/products/${idProduct}/modifier-groups`,
      { idModifierGroups },
    );
  } catch (err) {
    return unwrap<number>("No se pudieron asignar los grupos de modificadores.")(err);
  }
}
