import { isAxiosError } from "axios";
import { apiClient } from "@/core/http/apiClient";
import type {
  ApiEnvelope,
  CreateProductPayload,
  ProductRow,
  UpdateProductPayload,
} from "./products.types";

function unwrap<T>(message = "No se pudo completar la operación."): (err: unknown) => never {
  return (err: unknown) => {
    if (isAxiosError<ApiEnvelope<T>>(err)) {
      throw new Error(err.response?.data?.message ?? message);
    }
    throw err;
  };
}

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

export async function fetchProducts(filters?: {
  name?: string;
  idCategory?: string;
}): Promise<ProductRow[]> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<ProductRow[]>>("/inventory/products", {
      params: { name: filters?.name || undefined, idCategory: filters?.idCategory },
    });
    return data.data ?? [];
  } catch (err) {
    return unwrap<ProductRow[]>("No se pudieron cargar los productos.")(err);
  }
}

export async function createProduct(payload: CreateProductPayload): Promise<string> {
  try {
    const { data } = await apiClient.post<ApiEnvelope<string>>("/inventory/products", payload);
    if (!data.data) {
      throw new Error(data.message ?? "No se pudo crear el producto.");
    }
    return data.data;
  } catch (err) {
    return unwrap<string>("No se pudo crear el producto.")(err);
  }
}

export async function updateProduct(
  idProduct: string,
  payload: UpdateProductPayload,
): Promise<void> {
  try {
    await apiClient.patch<ApiEnvelope<string>>(`/inventory/products/${idProduct}`, payload);
  } catch (err) {
    return unwrap<string>("No se pudo actualizar el producto.")(err);
  }
}

export async function toggleProductStatus(idProduct: string, isActive: boolean): Promise<void> {
  try {
    await apiClient.patch<ApiEnvelope<{ o_id_product: string; o_is_active: boolean }>>(
      `/inventory/products/${idProduct}/status`,
      { isActive },
    );
  } catch (err) {
    return unwrap<{ o_id_product: string; o_is_active: boolean }>(
      "No se pudo cambiar el estado del producto.",
    )(err);
  }
}
