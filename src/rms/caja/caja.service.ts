import { isAxiosError } from "axios";
import { apiClient } from "@/core/http/apiClient";
import type {
  ApiEnvelope,
  CashMovement,
  CloseSessionPayload,
  CreateClosurePayload,
  CreateMovementPayload,
  ExpenseCategory,
  ForceCloseSessionPayload,
  PendingOrder,
  SalesByPaymentMethod,
} from "./caja.types";

function unwrap<T>(message = "No se pudo completar la operación."): (err: unknown) => never {
  return (err: unknown) => {
    if (isAxiosError<ApiEnvelope<T>>(err)) {
      throw new Error(err.response?.data?.message ?? message);
    }
    throw err;
  };
}

export async function fetchExpenseCategories(): Promise<ExpenseCategory[]> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<ExpenseCategory[]>>(
      "/cash-registers/expense-categories",
    );
    return data.data ?? [];
  } catch (err) {
    return unwrap<ExpenseCategory[]>("No se pudieron cargar las categorías de gasto.")(err);
  }
}

export async function createExpenseCategory(name: string): Promise<string> {
  try {
    const { data } = await apiClient.post<ApiEnvelope<{ id_expense_category: string }>>(
      "/cash-registers/expense-categories",
      { name },
    );
    if (!data.data) {
      throw new Error(data.message ?? "No se pudo crear la categoría.");
    }
    return data.data.id_expense_category;
  } catch (err) {
    return unwrap<{ id_expense_category: string }>("No se pudo crear la categoría.")(err);
  }
}

export async function createMovement(payload: CreateMovementPayload): Promise<string> {
  try {
    const { data } = await apiClient.post<ApiEnvelope<{ id_cash_movements: string }>>(
      "/cash-registers/movements",
      payload,
    );
    if (!data.data) {
      throw new Error(data.message ?? "No se pudo registrar el movimiento.");
    }
    return data.data.id_cash_movements;
  } catch (err) {
    return unwrap<{ id_cash_movements: string }>("No se pudo registrar el movimiento.")(err);
  }
}

export async function fetchMovements(idCashRegisterSession: string): Promise<CashMovement[]> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<CashMovement[]>>(
      "/cash-registers/movements",
      { params: { idCashRegisterSession } },
    );
    return data.data ?? [];
  } catch (err) {
    return unwrap<CashMovement[]>("No se pudieron cargar los movimientos.")(err);
  }
}

export async function fetchExpectedAmount(idCashRegisterSession: string): Promise<number> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<{ expected_amount: number }>>(
      `/cash-registers/sessions/${idCashRegisterSession}/expected-amount`,
    );
    return Number(data.data?.expected_amount ?? 0);
  } catch (err) {
    return unwrap<{ expected_amount: number }>("No se pudo calcular el monto esperado.")(err);
  }
}

export async function fetchPendingBeforeClose(
  idCashRegisterSession: string,
): Promise<PendingOrder[]> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<PendingOrder[]>>(
      `/cash-registers/sessions/${idCashRegisterSession}/pending-before-close`,
    );
    return data.data ?? [];
  } catch (err) {
    return unwrap<PendingOrder[]>("No se pudo revisar pendientes.")(err);
  }
}

export async function fetchSalesByPaymentMethod(
  idCashRegisterSession: string,
): Promise<SalesByPaymentMethod[]> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<SalesByPaymentMethod[]>>(
      `/cash-registers/sessions/${idCashRegisterSession}/sales-by-payment-method`,
    );
    return data.data ?? [];
  } catch (err) {
    return unwrap<SalesByPaymentMethod[]>("No se pudo cargar el desglose por método de pago.")(
      err,
    );
  }
}

export async function createClosure(payload: CreateClosurePayload): Promise<void> {
  try {
    await apiClient.post<ApiEnvelope<{ id_cash_closure: string }>>(
      "/cash-registers/closures",
      payload,
    );
  } catch (err) {
    return unwrap<{ id_cash_closure: string }>("No se pudo registrar el arqueo.")(err);
  }
}

export async function closeSession(
  idCashRegisterSession: string,
  payload: CloseSessionPayload,
): Promise<string> {
  try {
    const { data } = await apiClient.post<ApiEnvelope<{ message: string }>>(
      `/cash-registers/sessions/${idCashRegisterSession}/close`,
      payload,
    );
    return data.data?.message ?? "Sesión cerrada.";
  } catch (err) {
    return unwrap<{ message: string }>("No se pudo cerrar la sesión.")(err);
  }
}

export async function forceCloseSession(
  idCashRegisterSession: string,
  payload: ForceCloseSessionPayload,
): Promise<string> {
  try {
    const { data } = await apiClient.post<ApiEnvelope<{ message: string }>>(
      `/cash-registers/sessions/${idCashRegisterSession}/force-close`,
      payload,
    );
    return data.data?.message ?? "Sesión cerrada de forma forzada.";
  } catch (err) {
    return unwrap<{ message: string }>("No se pudo forzar el cierre.")(err);
  }
}
