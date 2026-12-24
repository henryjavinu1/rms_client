import { isAxiosError } from "axios";
import { apiClient } from "@/core/http/apiClient";
import type {
  AddOrderItemPayload,
  ApiEnvelope,
  CreateOrderPayload,
  MergeTablesPayload,
  MoveTablePayload,
  OrderFull,
  SendToKitchenResult,
} from "./orders.types";

function unwrap<T>(message = "No se pudo completar la operación."): (err: unknown) => never {
  return (err: unknown) => {
    if (isAxiosError<ApiEnvelope<T>>(err)) {
      throw new Error(err.response?.data?.message ?? message);
    }
    throw err;
  };
}

export async function fetchOrder(idOrder: string): Promise<OrderFull> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<OrderFull>>(
      `/operation/orders/${idOrder}`,
    );
    if (!data.data) {
      throw new Error(data.message ?? "No se pudo cargar la orden.");
    }
    return data.data;
  } catch (err) {
    return unwrap<OrderFull>("No se pudo cargar la orden.")(err);
  }
}

export async function createOrder(payload: CreateOrderPayload): Promise<string> {
  try {
    const { data } = await apiClient.post<ApiEnvelope<{ id_order: string }>>(
      "/operation/orders",
      payload,
    );
    if (!data.data) {
      throw new Error(data.message ?? "No se pudo abrir la mesa.");
    }
    return data.data.id_order;
  } catch (err) {
    return unwrap<{ id_order: string }>("No se pudo abrir la mesa.")(err);
  }
}

export async function addOrderItem(
  idOrder: string,
  payload: AddOrderItemPayload,
): Promise<string> {
  try {
    const { data } = await apiClient.post<ApiEnvelope<{ id_order_item: string }>>(
      `/operation/orders/${idOrder}/items`,
      payload,
    );
    if (!data.data) {
      throw new Error(data.message ?? "No se pudo agregar el ítem.");
    }
    return data.data.id_order_item;
  } catch (err) {
    return unwrap<{ id_order_item: string }>("No se pudo agregar el ítem.")(err);
  }
}

export async function sendOrderToKitchen(idOrder: string): Promise<SendToKitchenResult> {
  try {
    const { data } = await apiClient.post<ApiEnvelope<SendToKitchenResult>>(
      `/operation/orders/${idOrder}/send-to-kitchen`,
      {},
    );
    if (!data.data) {
      throw new Error(data.message ?? "No se pudo enviar a cocina.");
    }
    return data.data;
  } catch (err) {
    return unwrap<SendToKitchenResult>("No se pudo enviar a cocina.")(err);
  }
}

export async function requestAccount(idOrder: string): Promise<void> {
  try {
    await apiClient.post<ApiEnvelope<string>>(`/operation/orders/${idOrder}/request-account`, {});
  } catch (err) {
    return unwrap<string>("No se pudo pedir la cuenta.")(err);
  }
}

export async function moveTable(idOrder: string, payload: MoveTablePayload): Promise<void> {
  try {
    await apiClient.post<ApiEnvelope<{ id_order: string }>>(
      `/operation/orders/${idOrder}/move-table`,
      payload,
    );
  } catch (err) {
    return unwrap<{ id_order: string }>("No se pudo mover la mesa.")(err);
  }
}

export async function mergeTables(payload: MergeTablesPayload): Promise<void> {
  try {
    await apiClient.post<ApiEnvelope<{ id_order: string }>>(
      "/operation/orders/merge-tables",
      payload,
    );
  } catch (err) {
    return unwrap<{ id_order: string }>("No se pudieron unir las mesas.")(err);
  }
}
