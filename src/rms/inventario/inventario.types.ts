export interface ApiEnvelope<T> {
  success: boolean;
  status: number;
  data: T | null;
  message?: string;
}

export interface StockSummaryCounters {
  total_products: string;
  low_stock_count: string;
  out_of_stock_count: string;
}

export interface ProductStockByLocation {
  id_warehouse: string;
  id_internal_location: string;
  quantity: number;
  minimum_stock: number;
}

export interface ProductStockDetail {
  id_product: string;
  name: string;
  total_quantity: number;
  minimum_stock: number;
  indicator: "ROJO" | "AMARILLO" | "VERDE";
  by_location: ProductStockByLocation[];
}

/**
 * `inventory.fn_get_kardex_filters` RETURNS TABLE. Verified per-column against
 * the actual SQL declaration — `pg` only stringifies `numeric`/`bigint`
 * columns, not `integer`/`double precision`: `quantity` is `double precision`
 * (real number), `unit_cost`/`total_cost` are `numeric` (string),
 * `total_count` is `bigint` (string).
 */
export interface KardexEntry {
  id_inventory_movement: string;
  inventory_movements_code: string;
  type: string;
  direction: "IN" | "OUT";
  quantity: number;
  unit_cost: string | null;
  total_cost: string | null;
  references_inv: string | null;
  status: string;
  created_at: string;
  total_count: string;
}

export interface Warehouse {
  id_warehouse: string;
  name: string;
  branch_name: string;
  type_name: string;
  is_active: boolean;
  total_count: string;
}

export interface WarehouseType {
  id_warehouse_type: string;
  name: string;
  description: string | null;
  is_active: boolean;
}

export interface InternalLocation {
  id_internal_location: string;
  id_warehouse: string;
  name: string;
  code: string;
  capacity: number | null;
  is_active: boolean;
}

export interface Unit {
  id_unit: string;
  name: string;
  abbreviation: string;
  type: string | null;
}

export interface ManualMovementDetail {
  idProduct: string;
  quantity: number;
  unitCost?: number;
}

export interface CreateManualMovementPayload {
  direction: "IN" | "OUT";
  type: "AJUSTE" | "MERMA" | "CONSUMO_PERSONAL";
  idWarehouse: string;
  details?: ManualMovementDetail[];
  observations?: string;
}

/** `ps_create_manual_movement` RETURNS TABLE(o_document_number text, o_lines_count integer) — integer comes back as a real number. */
export interface CreateManualMovementResult {
  o_document_number: string;
  o_lines_count: number;
}

export interface CreateWarehousePayload {
  idBranch: string;
  idWarehouseType: string;
  name: string;
  capacity?: number;
  description?: string;
}

export interface CreateInternalLocationPayload {
  idWarehouse: string;
  name: string;
  code: string;
  capacity?: number;
}

export interface CreateUnitPayload {
  name: string;
  abbreviation: string;
  type?: "UNIDAD" | "PESO" | "VOLUMEN";
}

export interface PhysicalTakeProductRow {
  id_product: string;
  product_code: string;
  product_name: string;
  unit_abbr: string;
  system_quantity: number;
  counted_quantity: number | null;
  has_count: boolean;
  difference: number | null;
}

export interface PhysicalCountDetailInput {
  idProduct: string;
  idLocation?: string;
  countedQuantity: number;
  observations?: string;
}

export interface CreatePhysicalTakePayload {
  idBranch: string;
  idWarehouse: string;
  name: string;
  startDate: string;
  idLocation?: string;
  descriptions?: string;
}

/** `ps_register_physical_count` RETURNS TABLE(o_registered_count integer) — real number. */
export interface RegisterPhysicalCountResult {
  o_registered_count: number;
}

/** `ps_close_physical_take` RETURNS TABLE(..., o_adjustments_posted integer) — real number. */
export interface ClosePhysicalTakeResult {
  o_id_physical_take: string;
  o_status: string;
  o_adjustments_posted: number;
}
