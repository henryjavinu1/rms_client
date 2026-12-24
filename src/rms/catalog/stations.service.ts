import { isAxiosError } from "axios";
import { apiClient } from "@/core/http/apiClient";
import { ACTIVE_BRANCH_ID } from "@/rms/tables/constants";
import type { ApiEnvelope, StationRow } from "./stations.types";

export async function fetchStations(): Promise<StationRow[]> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<StationRow[]>>("/config/stations", {
      params: { idBranch: ACTIVE_BRANCH_ID },
    });
    return data.data ?? [];
  } catch (err) {
    if (isAxiosError<ApiEnvelope<StationRow[]>>(err)) {
      throw new Error(err.response?.data?.message ?? "No se pudieron cargar las estaciones.");
    }
    throw err;
  }
}
