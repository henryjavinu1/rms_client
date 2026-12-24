export interface ApiEnvelope<T> {
  success: boolean;
  status: number;
  data: T | null;
  message?: string;
}

export interface AreaRow {
  id_area: string;
  name: string;
  display_order: number;
  is_active: boolean;
}

export interface CreateAreaPayload {
  idBranch: string;
  name: string;
  displayOrder?: number;
}
