import { isAxiosError } from "axios";
import { apiClient } from "@/core/http/apiClient";
import type { ApiEnvelope, CreateTablePayload, TableFloorRow } from "./tables.types";

function unwrap<T>(message = "No se pudo completar la operación."): (err: unknown) => never {
  return (err: unknown) => {
    if (isAxiosError<ApiEnvelope<T>>(err)) {
      throw new Error(err.response?.data?.message ?? message);
    }
    throw err;
  };
}

export async function fetchTablesFloor(idBranch: string): Promise<TableFloorRow[]> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<TableFloorRow[]>>("/operation/tables", {
      params: { idBranch },
    });
    return data.data ?? [];
  } catch (err) {
    return unwrap<TableFloorRow[]>("No se pudieron cargar las mesas.")(err);
  }
}

export async function createTable(payload: CreateTablePayload): Promise<string> {
  try {
    const { data } = await apiClient.post<ApiEnvelope<{ id_table: string }>>(
      "/operation/tables",
      payload,
    );
    if (!data.data) {
      throw new Error(data.message ?? "No se pudo crear la mesa.");
    }
    return data.data.id_table;
  } catch (err) {
    return unwrap<{ id_table: string }>("No se pudo crear la mesa.")(err);
  }
}
