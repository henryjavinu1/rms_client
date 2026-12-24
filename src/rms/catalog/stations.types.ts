export interface ApiEnvelope<T> {
  success: boolean;
  status: number;
  data: T | null;
  message?: string;
}

export interface StationRow {
  id_station: string;
  name: string;
  printer_name: string | null;
  has_screen: boolean;
  is_active: boolean;
  total_count: string;
}
