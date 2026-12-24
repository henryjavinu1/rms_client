import { isAxiosError } from "axios";
import { apiClient } from "@/core/http/apiClient";
import type { ApiEnvelope, CashRegisterRow, OpenSessionPayload } from "./cashRegisters.types";

function unwrap<T>(message = "No se pudo completar la operación."): (err: unknown) => never {
  return (err: unknown) => {
    if (isAxiosError<ApiEnvelope<T>>(err)) {
      throw new Error(err.response?.data?.message ?? message);
    }
    throw err;
  };
}

export async function fetchCashRegisters(idBranch: string): Promise<CashRegisterRow[]> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<CashRegisterRow[]>>("/cash-registers", {
      params: { idBranch },
    });
    return data.data ?? [];
  } catch (err) {
    return unwrap<CashRegisterRow[]>("No se pudieron cargar las cajas.")(err);
  }
}

export async function openCashRegisterSession(payload: OpenSessionPayload): Promise<string> {
  try {
    const { data } = await apiClient.post<ApiEnvelope<{ id_cash_register_session: string }>>(
      "/cash-registers/sessions",
      payload,
    );
    if (!data.data) {
      throw new Error(data.message ?? "No se pudo abrir la caja.");
    }
    return data.data.id_cash_register_session;
  } catch (err) {
    return unwrap<{ id_cash_register_session: string }>("No se pudo abrir la caja.")(err);
  }
}
