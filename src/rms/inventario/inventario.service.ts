import { isAxiosError } from "axios";
import { apiClient } from "@/core/http/apiClient";
import { ACTIVE_BRANCH_ID } from "@/rms/tables/constants";
import type {
  ApiEnvelope,
  ClosePhysicalTakeResult,
  CreateInternalLocationPayload,
  CreateManualMovementPayload,
  CreateManualMovementResult,
  CreatePhysicalTakePayload,
  CreateUnitPayload,
  CreateWarehousePayload,
  InternalLocation,
  KardexEntry,
  PhysicalCountDetailInput,
  PhysicalTakeProductRow,
  ProductStockDetail,
  RegisterPhysicalCountResult,
  StockSummaryCounters,
  Unit,
  Warehouse,
  WarehouseType,
} from "./inventario.types";

function unwrap<T>(message = "No se pudo completar la operación."): (err: unknown) => never {
  return (err: unknown) => {
    if (isAxiosError<ApiEnvelope<T>>(err)) {
      throw new Error(err.response?.data?.message ?? message);
    }
    throw err;
  };
}

export async function fetchSummaryCounters(): Promise<StockSummaryCounters | null> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<StockSummaryCounters>>(
      "/inventory/stock/summary-counters",
    );
    return data.data;
  } catch (err) {
    return unwrap<StockSummaryCounters>("No se pudo cargar el resumen de inventario.")(err);
  }
}

export async function fetchProductStockDetail(idProduct: string): Promise<ProductStockDetail> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<ProductStockDetail>>(
      `/inventory/stock/${idProduct}/detail`,
    );
    if (!data.data) {
      throw new Error(data.message ?? "No se pudo cargar el detalle.");
    }
    return data.data;
  } catch (err) {
    return unwrap<ProductStockDetail>("No se pudo cargar el detalle de stock.")(err);
  }
}

export async function fetchKardex(idProduct: string): Promise<KardexEntry[]> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<KardexEntry[]>>(
      `/inventory/stock/${idProduct}/kardex`,
    );
    return data.data ?? [];
  } catch (err) {
    return unwrap<KardexEntry[]>("No se pudo cargar el kardex.")(err);
  }
}

export async function createManualMovement(
  payload: CreateManualMovementPayload,
): Promise<CreateManualMovementResult> {
  try {
    const { data } = await apiClient.post<ApiEnvelope<CreateManualMovementResult>>(
      "/inventory/stock/movements/manual",
      payload,
    );
    if (!data.data) {
      throw new Error(data.message ?? "No se pudo registrar el movimiento.");
    }
    return data.data;
  } catch (err) {
    return unwrap<CreateManualMovementResult>("No se pudo registrar el movimiento.")(err);
  }
}

export async function fetchWarehouses(): Promise<Warehouse[]> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<Warehouse[]>>("/inventory/warehouses", {
      params: { idBranch: ACTIVE_BRANCH_ID },
    });
    return data.data ?? [];
  } catch (err) {
    return unwrap<Warehouse[]>("No se pudieron cargar los almacenes.")(err);
  }
}

export async function createWarehouse(payload: CreateWarehousePayload): Promise<string> {
  try {
    const { data } = await apiClient.post<ApiEnvelope<string>>("/inventory/warehouses", payload);
    if (!data.data) throw new Error(data.message ?? "No se pudo crear el almacén.");
    return data.data;
  } catch (err) {
    return unwrap<string>("No se pudo crear el almacén.")(err);
  }
}

export async function fetchWarehouseTypes(): Promise<WarehouseType[]> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<WarehouseType[]>>(
      "/inventory/warehouse-types",
    );
    return data.data ?? [];
  } catch (err) {
    return unwrap<WarehouseType[]>("No se pudieron cargar los tipos de almacén.")(err);
  }
}

export async function createWarehouseType(name: string, description?: string): Promise<string> {
  try {
    const { data } = await apiClient.post<ApiEnvelope<string>>("/inventory/warehouse-types", {
      name,
      description,
    });
    if (!data.data) throw new Error(data.message ?? "No se pudo crear el tipo de almacén.");
    return data.data;
  } catch (err) {
    return unwrap<string>("No se pudo crear el tipo de almacén.")(err);
  }
}

export async function fetchInternalLocations(idWarehouse?: string): Promise<InternalLocation[]> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<InternalLocation[]>>(
      "/inventory/internal-locations",
      { params: { idWarehouse } },
    );
    return data.data ?? [];
  } catch (err) {
    return unwrap<InternalLocation[]>("No se pudieron cargar las ubicaciones.")(err);
  }
}

export async function createInternalLocation(
  payload: CreateInternalLocationPayload,
): Promise<string> {
  try {
    const { data } = await apiClient.post<ApiEnvelope<string>>(
      "/inventory/internal-locations",
      payload,
    );
    if (!data.data) throw new Error(data.message ?? "No se pudo crear la ubicación.");
    return data.data;
  } catch (err) {
    return unwrap<string>("No se pudo crear la ubicación.")(err);
  }
}

export async function fetchUnits(): Promise<Unit[]> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<Unit[]>>("/inventory/units");
    return data.data ?? [];
  } catch (err) {
    return unwrap<Unit[]>("No se pudieron cargar las unidades.")(err);
  }
}

export async function createUnit(payload: CreateUnitPayload): Promise<string> {
  try {
    const { data } = await apiClient.post<ApiEnvelope<string>>("/inventory/units", payload);
    if (!data.data) throw new Error(data.message ?? "No se pudo crear la unidad.");
    return data.data;
  } catch (err) {
    return unwrap<string>("No se pudo crear la unidad.")(err);
  }
}

export async function createPhysicalTake(payload: CreatePhysicalTakePayload): Promise<string> {
  try {
    const { data } = await apiClient.post<ApiEnvelope<{ idPhysicalTake: string }>>(
      "/inventory/physical-takes",
      payload,
    );
    if (!data.data) throw new Error(data.message ?? "No se pudo crear la toma física.");
    return data.data.idPhysicalTake;
  } catch (err) {
    return unwrap<{ idPhysicalTake: string }>("No se pudo crear la toma física.")(err);
  }
}

export async function fetchPhysicalTakeProducts(
  idPhysicalTake: string,
): Promise<PhysicalTakeProductRow[]> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<PhysicalTakeProductRow[]>>(
      `/inventory/physical-takes/${idPhysicalTake}/products`,
    );
    return data.data ?? [];
  } catch (err) {
    return unwrap<PhysicalTakeProductRow[]>("No se pudieron cargar los productos.")(err);
  }
}

export async function registerPhysicalCount(
  idPhysicalTake: string,
  details: PhysicalCountDetailInput[],
): Promise<RegisterPhysicalCountResult> {
  try {
    const { data } = await apiClient.post<ApiEnvelope<RegisterPhysicalCountResult>>(
      `/inventory/physical-takes/${idPhysicalTake}/count`,
      { details },
    );
    if (!data.data) throw new Error(data.message ?? "No se pudo registrar el conteo.");
    return data.data;
  } catch (err) {
    return unwrap<RegisterPhysicalCountResult>("No se pudo registrar el conteo.")(err);
  }
}

export async function closePhysicalTake(
  idPhysicalTake: string,
  closingObservations?: string,
): Promise<ClosePhysicalTakeResult> {
  try {
    const { data } = await apiClient.post<ApiEnvelope<ClosePhysicalTakeResult>>(
      `/inventory/physical-takes/${idPhysicalTake}/close`,
      { closingObservations },
    );
    if (!data.data) throw new Error(data.message ?? "No se pudo cerrar la toma física.");
    return data.data;
  } catch (err) {
    return unwrap<ClosePhysicalTakeResult>("No se pudo cerrar la toma física.")(err);
  }
}
