import { isAxiosError } from "axios";
import { apiClient } from "@/core/http/apiClient";
import type { AreaRow, ApiEnvelope, CreateAreaPayload } from "./areas.types";

function unwrap<T>(message = "No se pudo completar la operación."): (err: unknown) => never {
  return (err: unknown) => {
    if (isAxiosError<ApiEnvelope<T>>(err)) {
      throw new Error(err.response?.data?.message ?? message);
    }
    throw err;
  };
}

export async function fetchAreas(idBranch: string): Promise<AreaRow[]> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<AreaRow[]>>("/operation/areas", {
      params: { idBranch },
    });
    return data.data ?? [];
  } catch (err) {
    return unwrap<AreaRow[]>("No se pudieron cargar las áreas.")(err);
  }
}

export async function createArea(payload: CreateAreaPayload): Promise<string> {
  try {
    const { data } = await apiClient.post<ApiEnvelope<{ id_area: string }>>(
      "/operation/areas",
      payload,
    );
    if (!data.data) {
      throw new Error(data.message ?? "No se pudo crear el área.");
    }
    return data.data.id_area;
  } catch (err) {
    return unwrap<{ id_area: string }>("No se pudo crear el área.")(err);
  }
}
