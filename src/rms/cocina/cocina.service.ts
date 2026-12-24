import { isAxiosError } from "axios";
import { apiClient } from "@/core/http/apiClient";
import type { ApiEnvelope, KitchenMonitor, KitchenTicketItem } from "./cocina.types";

function unwrap<T>(message = "No se pudo completar la operación."): (err: unknown) => never {
  return (err: unknown) => {
    if (isAxiosError<ApiEnvelope<T>>(err)) {
      throw new Error(err.response?.data?.message ?? message);
    }
    throw err;
  };
}

export async function fetchKitchenMonitor(idBranch: string): Promise<KitchenMonitor | null> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<KitchenMonitor>>(
      `/operation/kitchen/monitor/${idBranch}`,
    );
    return data.data;
  } catch (err) {
    return unwrap<KitchenMonitor>("No se pudo cargar el monitor de cocina.")(err);
  }
}

export async function fetchTicketsByStation(idStation: string): Promise<KitchenTicketItem[]> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<KitchenTicketItem[]>>(
      `/operation/kitchen/tickets/${idStation}`,
    );
    return data.data ?? [];
  } catch (err) {
    return unwrap<KitchenTicketItem[]>("No se pudo cargar la comanda de la estación.")(err);
  }
}

export async function advanceItemStatus(
  idOrderItem: string,
  newStatus: "PREPARANDO" | "LISTO",
): Promise<void> {
  try {
    await apiClient.patch<ApiEnvelope<{ id_order_item: string }>>(
      `/operation/kitchen/items/${idOrderItem}/status`,
      { newStatus },
    );
  } catch (err) {
    return unwrap<{ id_order_item: string }>("No se pudo actualizar el estado del ítem.")(err);
  }
}

export async function recoverItem(idOrderItem: string): Promise<void> {
  try {
    await apiClient.post<ApiEnvelope<{ id_order_item: string }>>(
      `/operation/kitchen/items/${idOrderItem}/recover`,
    );
  } catch (err) {
    return unwrap<{ id_order_item: string }>("No se pudo recuperar el ítem.")(err);
  }
}
