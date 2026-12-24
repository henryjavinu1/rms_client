import { isAxiosError } from "axios";
import { apiClient } from "@/core/http/apiClient";
import type {
  ApiEnvelope,
  PaymentMethod,
  RegisterSalePayload,
  RegisterSaleResult,
} from "./facturacion.types";

function unwrap<T>(message = "No se pudo completar la operación."): (err: unknown) => never {
  return (err: unknown) => {
    if (isAxiosError<ApiEnvelope<T>>(err)) {
      throw new Error(err.response?.data?.message ?? message);
    }
    throw err;
  };
}

export async function fetchPaymentMethods(): Promise<PaymentMethod[]> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<PaymentMethod[]>>(
      "/security/payment-methods",
    );
    return data.data ?? [];
  } catch (err) {
    return unwrap<PaymentMethod[]>("No se pudieron cargar los métodos de pago.")(err);
  }
}

export async function registerSale(payload: RegisterSalePayload): Promise<RegisterSaleResult> {
  try {
    const { data } = await apiClient.post<ApiEnvelope<RegisterSaleResult>>("/sales", payload);
    if (!data.data) {
      throw new Error(data.message ?? "No se pudo registrar la venta.");
    }
    return data.data;
  } catch (err) {
    return unwrap<RegisterSaleResult>("No se pudo registrar la venta.")(err);
  }
}
