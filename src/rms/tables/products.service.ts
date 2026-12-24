import { isAxiosError } from "axios";
import { apiClient } from "@/core/http/apiClient";
import type { ApiEnvelope, ProductRow } from "./products.types";

export async function fetchActiveProducts(filters?: {
  name?: string;
  idCategory?: string;
}): Promise<ProductRow[]> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<ProductRow[]>>("/inventory/products", {
      params: { isActive: "true", name: filters?.name || undefined, idCategory: filters?.idCategory },
    });
    return data.data ?? [];
  } catch (err) {
    if (isAxiosError<ApiEnvelope<ProductRow[]>>(err)) {
      throw new Error(err.response?.data?.message ?? "No se pudieron cargar los productos.");
    }
    throw err;
  }
}
