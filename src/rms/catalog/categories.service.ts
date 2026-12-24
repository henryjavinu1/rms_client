import { isAxiosError } from "axios";
import { apiClient } from "@/core/http/apiClient";
import type { ApiEnvelope, CategoryLeaf } from "./categories.types";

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
