import { isAxiosError } from "axios";
import { apiClient } from "@/core/http/apiClient";
import type { ApiEnvelope, ProductRow } from "./products.types";

export async function fetchActiveProducts(): Promise<ProductRow[]> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<ProductRow[]>>("/inventory/products", {
      params: { isActive: "true" },
    });
    return data.data ?? [];
  } catch (err) {
    if (isAxiosError<ApiEnvelope<ProductRow[]>>(err)) {
      throw new Error(err.response?.data?.message ?? "No se pudieron cargar los productos.");
    }
    throw err;
  }
}
