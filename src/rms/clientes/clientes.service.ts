import { isAxiosError } from "axios";
import { apiClient } from "@/core/http/apiClient";
import type {
  ApiEnvelope,
  CreateCustomerPayload,
  CreateCustomerResult,
  CustomerFull,
  CustomerRow,
} from "./clientes.types";

function unwrap<T>(message = "No se pudo completar la operación."): (err: unknown) => never {
  return (err: unknown) => {
    if (isAxiosError<ApiEnvelope<T>>(err)) {
      throw new Error(err.response?.data?.message ?? message);
    }
    throw err;
  };
}

export async function searchCustomers(query: string): Promise<CustomerRow[]> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<CustomerRow[]>>("/customers", {
      params: { name: query },
    });
    return data.data ?? [];
  } catch (err) {
    return unwrap<CustomerRow[]>("No se pudo buscar clientes.")(err);
  }
}

export async function fetchCustomerByPhone(phone: string): Promise<CustomerFull | null> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<CustomerFull | null>>(
      `/customers/by-phone/${phone}`,
    );
    return data.data ?? null;
  } catch (err) {
    return unwrap<CustomerFull | null>("No se pudo buscar el cliente.")(err);
  }
}

export async function fetchDefaultCustomer(): Promise<string | null> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<{ id_customer: string }>>(
      "/customers/default",
    );
    return data.data?.id_customer ?? null;
  } catch (err) {
    return unwrap<{ id_customer: string }>("No se pudo cargar el cliente por defecto.")(err);
  }
}

export async function createCustomer(
  payload: CreateCustomerPayload,
): Promise<CreateCustomerResult> {
  try {
    const { data } = await apiClient.post<ApiEnvelope<CreateCustomerResult>>(
      "/customers",
      payload,
    );
    if (!data.data) {
      throw new Error(data.message ?? "No se pudo crear el cliente.");
    }
    return data.data;
  } catch (err) {
    return unwrap<CreateCustomerResult>("No se pudo crear el cliente.")(err);
  }
}
