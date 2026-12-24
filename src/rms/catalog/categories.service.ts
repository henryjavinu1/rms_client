import { isAxiosError } from "axios";
import { apiClient } from "@/core/http/apiClient";
import type { ApiEnvelope, CategoryLeaf, CategoryRow, CreateCategoryPayload } from "./categories.types";

function unwrap<T>(message = "No se pudo completar la operación."): (err: unknown) => never {
  return (err: unknown) => {
    if (isAxiosError<ApiEnvelope<T>>(err)) {
      throw new Error(err.response?.data?.message ?? message);
    }
    throw err;
  };
}

export async function fetchCategoryLeaves(): Promise<CategoryLeaf[]> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<CategoryLeaf[]>>(
      "/inventory/categories/leaves",
    );
    return data.data ?? [];
  } catch (err) {
    if (isAxiosError<ApiEnvelope<CategoryLeaf[]>>(err)) {
      throw new Error(err.response?.data?.message ?? "No se pudieron cargar las categorías.");
    }
    throw err;
  }
}

export async function fetchCategories(): Promise<CategoryRow[]> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<CategoryRow[]>>("/inventory/categories");
    return data.data ?? [];
  } catch (err) {
    return unwrap<CategoryRow[]>("No se pudieron cargar las categorías.")(err);
  }
}

/**
 * `isActive` is always sent explicitly — `inventory.ps_create_category`
 * does not COALESCE a NULL `p_is_active` to its SQL default, so omitting
 * it raises a NOT NULL violation (confirmed live).
 */
export async function createCategory(payload: CreateCategoryPayload): Promise<string> {
  try {
    const { data } = await apiClient.post<ApiEnvelope<string>>("/inventory/categories", payload);
    if (!data.data) {
      throw new Error(data.message ?? "No se pudo crear la categoría.");
    }
    return data.data;
  } catch (err) {
    return unwrap<string>("No se pudo crear la categoría.")(err);
  }
}

export async function toggleCategoryActive(idCategory: string, isActive: boolean): Promise<void> {
  try {
    await apiClient.patch<ApiEnvelope<string>>(`/inventory/categories/${idCategory}`, {
      isActive,
    });
  } catch (err) {
    return unwrap<string>("No se pudo actualizar la categoría.")(err);
  }
}
