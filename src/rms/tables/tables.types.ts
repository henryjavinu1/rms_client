export interface ApiEnvelope<T> {
  success: boolean;
  status: number;
  data: T | null;
  message?: string;
}

export type TableStatus =
  | "DISPONIBLE"
  | "OCUPADA"
  | "RESERVADA"
  | "LIMPIEZA"
  | "FUERA_DE_SERVICIO";

export interface TableFloorRow {
  id_table: string;
  id_area: string;
  area_name: string;
  number: number;
  name: string | null;
  capacity: number;
  pos_x: number | null;
  pos_y: number | null;
  shape: string | null;
  status: TableStatus;
  id_waiter: string | null;
  waiter_nick: string | null;
  id_order: string | null;
  guests: number | null;
  /** `numeric` column — the `pg` driver returns it as a string, not a number. */
  total: string | null;
  opened_at: string | null;
}

export interface CreateTablePayload {
  idBranch: string;
  idArea: string;
  number: number;
  capacity: number;
  name?: string;
  posX?: number;
  posY?: number;
  shape?: string;
}
