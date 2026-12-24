import { isAxiosError } from "axios";
import { apiClient } from "@/core/http/apiClient";
import type { ApiEnvelope, ModifierOption, ProductModifierGroup } from "./modifierGroups.types";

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
